#!/usr/bin/env python3
"""attention_map.py: draw a transformer's attention weights as a heat map.

Runs one sentence through a small Hugging Face model, collects the attention
weights of every layer and head, and saves a heat map: one row per token that is
"looking" (the query), one column per token it can look at (the key), and the
colour of each cell = how much attention that row gives that column.

It also prints three checks you can read straight off the matrix:

  rows sum to 1   each row is a softmax, so a token's attention is a budget of 1.0
  causal          in a decoder (GPT, Llama, Qwen) every cell above the diagonal is 0:
                  a token can't look at tokens that come after it
  sink share      how much of the attention lands on the very first token, the
                  "attention sink" (Xiao et al., 2023)

Needs the lab venv (Python 3.12 + torch + transformers + matplotlib). The first
run downloads the model to ~/.cache/huggingface (Qwen3-0.6B ~1.5 GB, DistilBERT
~270 MB).

Examples
  python labs/tools/attention_map.py                                  # layer 0, head 0, default sentence
  python labs/tools/attention_map.py --layer 12 --head 7
  python labs/tools/attention_map.py --layer 12 --grid                # all 16 heads of layer 12
  python labs/tools/attention_map.py --find it animal                 # which head links "it" to "animal"?
  python labs/tools/attention_map.py --model distilbert-base-uncased  # an encoder: no triangle
  python labs/tools/attention_map.py --text "The river bank overflowed, so the bank closed."
"""
from __future__ import annotations

import argparse
import json
import os
import sys

DEFAULT_MODEL = "Qwen/Qwen3-0.6B"
DEFAULT_TEXT = "The animal didn't cross the street because it was too tired."
OUT_DIR = os.path.join("portfolio", "figures")


def load(model_name: str):
    import torch
    from transformers import AutoModel, AutoTokenizer

    tok = AutoTokenizer.from_pretrained(model_name)
    # "eager" = plain PyTorch attention that builds the full matrix. The fast kernels
    # (sdpa, FlashAttention) never store it, so they can't hand the weights back.
    model = AutoModel.from_pretrained(model_name, attn_implementation="eager", dtype=torch.float32)
    model.eval()
    return tok, model


def attentions(tok, model, text: str):
    """Returns (tokens, attn): attn is a tensor of shape (layers, heads, query, key)."""
    import torch

    enc = tok(text, return_tensors="pt")
    with torch.no_grad():
        out = model(**enc, output_attentions=True)
    if not out.attentions or out.attentions[0] is None:
        sys.exit("The model returned no attention weights. Load it with attn_implementation='eager'.")
    ids = enc["input_ids"][0].tolist()
    tokens = [tok.decode([i]).strip() or repr(tok.decode([i])) for i in ids]
    # one tensor per layer, shape (batch=1, heads, query, key)
    attn = torch.stack([a[0] for a in out.attentions])  # (layers, heads, q, k)
    return tokens, attn


def find_token(tokens: list[str], word: str) -> int:
    word = word.lower()
    hits = [i for i, t in enumerate(tokens) if t.lower().strip("Ġ▁ ") == word]
    hits = hits or [i for i, t in enumerate(tokens) if word in t.lower()]
    if not hits:
        sys.exit(f"No token matches {word!r}. Tokens: {tokens}")
    return hits[-1]


def short(t: str, n: int = 9) -> str:
    return t if len(t) <= n else t[: n - 1] + "…"


def draw(ax, m, tokens, title, vmax=None, labels=True):
    im = ax.imshow(m, cmap="viridis", vmin=0, vmax=vmax if vmax else float(m.max()), interpolation="nearest")
    ax.set_title(title, fontsize=9)
    if labels:
        ax.set_xticks(range(len(tokens)), [short(t) for t in tokens], rotation=90, fontsize=7)
        ax.set_yticks(range(len(tokens)), [short(t) for t in tokens], fontsize=7)
        ax.set_xlabel("key: the token being looked at", fontsize=8)
        ax.set_ylabel("query: the token doing the looking", fontsize=8)
    else:
        ax.set_xticks([]); ax.set_yticks([])
    return im


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--model", default=DEFAULT_MODEL)
    ap.add_argument("--text", default=DEFAULT_TEXT)
    ap.add_argument("--layer", type=int, default=0, help="layer to draw (0 = first)")
    ap.add_argument("--head", type=int, default=0, help="head to draw (0 = first)")
    ap.add_argument("--avg", action="store_true", help="draw the average of all heads in --layer")
    ap.add_argument("--grid", action="store_true", help="draw every head of --layer as small multiples")
    ap.add_argument("--vmax", type=float, default=None, help="cap the colour scale (e.g. 0.3) so faint cells show")
    ap.add_argument("--find", nargs=2, metavar=("FROM", "TO"),
                    help="rank all heads by how much token FROM attends to token TO")
    ap.add_argument("--out", default=None, help="PNG path (default: portfolio/figures/attn-...png)")
    ap.add_argument("--json", default=None, help="also save tokens + all weights as JSON")
    ap.add_argument("--no-plot", action="store_true", help="print the checks only")
    args = ap.parse_args()

    tok, model = load(args.model)
    tokens, attn = attentions(tok, model, args.text)
    L, H, n, _ = attn.shape
    cfg = model.config
    print(f"model {args.model} | {L} layers × {H} heads"
          + (f" ({cfg.num_key_value_heads} KV heads)" if getattr(cfg, "num_key_value_heads", H) != H else "")
          + f" | {n} tokens | matrix per head: {n}×{n} = {n * n} weights")
    print("tokens: " + "  ".join(f"[{i}]{t}" for i, t in enumerate(tokens)))

    if not 0 <= args.layer < L or not 0 <= args.head < H:
        sys.exit(f"--layer must be 0..{L - 1} and --head 0..{H - 1}")

    m = attn[args.layer].mean(0) if args.avg else attn[args.layer, args.head]
    what = f"layer {args.layer}, " + ("mean of all heads" if args.avg else f"head {args.head}")

    # the three checks
    rows = attn.sum(-1)
    print(f"\nrows sum to 1: min {rows.min():.4f}, max {rows.max():.4f} (all layers, all heads)")
    upper = attn.triu(diagonal=1).abs().max().item()
    print(f"causal: {'yes' if upper < 1e-6 else 'no'}  (largest weight above the diagonal: {upper:.4f})")
    sink_here = m[1:, 0].mean().item()
    sink_all = attn[:, :, 1:, 0].mean().item()
    print(f"sink share: rows 1..{n - 1} give token [0] {sink_here:.0%} of their attention in {what}; "
          f"{sink_all:.0%} averaged over every layer and head")

    print(f"\n{what}: where each token looks hardest")
    for q in range(n):
        k = int(m[q].argmax())
        print(f"  [{q:2}] {short(tokens[q], 12):12} → [{k:2}] {short(tokens[k], 12):12} {m[q, k]:.2f}")

    if args.find:
        q, k = find_token(tokens, args.find[0]), find_token(tokens, args.find[1])
        scores = attn[:, :, q, k]  # (layers, heads)
        top = scores.flatten().topk(5)
        print(f"\nheads where [{q}] {tokens[q]!r} attends most to [{k}] {tokens[k]!r}:")
        for v, idx in zip(top.values.tolist(), top.indices.tolist()):
            print(f"  layer {idx // H:2}, head {idx % H:2}: {v:.2f}")
        print(f"  (average over all {L * H} heads: {scores.mean():.2f})")

    if args.json:
        os.makedirs(os.path.dirname(args.json) or ".", exist_ok=True)
        data = {"model": args.model, "text": args.text, "tokens": tokens,
                "layers": [[[[round(x, 3) for x in row] for row in h] for h in layer] for layer in attn.tolist()]}
        with open(args.json, "w") as f:
            json.dump(data, f, separators=(",", ":"))
        print(f"\nsaved {args.json}")

    if args.no_plot:
        return
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    slug = args.model.split("/")[-1].lower()
    out = args.out or os.path.join(
        OUT_DIR, f"attn-{slug}-L{args.layer}" + ("-grid" if args.grid else "-avg" if args.avg else f"-H{args.head}") + ".png")
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)

    if args.grid:
        cols = 4
        rws = (H + cols - 1) // cols
        fig, axes = plt.subplots(rws, cols, figsize=(cols * 2.2, rws * 2.2))
        for h, ax in enumerate(axes.flat):
            if h < H:
                draw(ax, attn[args.layer, h].numpy(), tokens, f"head {h}", args.vmax, labels=False)
            else:
                ax.axis("off")
        fig.suptitle(f"{args.model} · layer {args.layer} · all heads", fontsize=10)
    else:
        fig, ax = plt.subplots(figsize=(6.4, 5.6))
        im = draw(ax, m.numpy(), tokens, f"{args.model} · {what}", args.vmax)
        fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04, label="attention weight")
    fig.tight_layout()
    fig.savefig(out, dpi=150)
    print(f"\nsaved {out}  (open it: open {out})")


if __name__ == "__main__":
    main()
