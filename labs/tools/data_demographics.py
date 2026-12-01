#!/usr/bin/env python3
"""data_demographics.py: chart who is in a text dataset, and who isn't.

Two views of the same question, "which groups are underrepresented?":

  bios       Bias in Bios (De-Arteaga et al., 2019): 257,478 online biographies,
             each labelled with one of 28 professions and a binary gender read off
             its pronouns. Draws one 100% stacked bar for the whole dataset, then one
             per profession, sorted by female share, with the overall share as a line.
  pronouns   The pronoun count from the Llama 2 paper (Touvron et al., 2023, §4.1),
             run on three small public text sources: Wikipedia articles, news
             headlines and the biographies. One stacked bar per source: she vs he.

It also prints the checks you read off the charts:

  overall      the female share of the whole dataset
  balanced     how many professions sit inside the --band (default 40–60% female)
  largest      the profession with the most rows: a 100% bar hides that size
  she share    she / (she + he) mentions per source, plus % of documents with each

Needs the lab venv (Python 3.12) with pyarrow and matplotlib. Data comes from the
Hugging Face Hub's Parquet copies (never the repo's pickle files: a pickle can run
code when loaded). The first run downloads about 90 MB to ~/.cache/huggingface.

Examples
  python labs/tools/data_demographics.py                  # both charts
  python labs/tools/data_demographics.py bios --band 45 55
  python labs/tools/data_demographics.py pronouns --no-plot
  python labs/tools/data_demographics.py all --json portfolio/data/genl-0002-demographics.json
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from collections import Counter

OUT_DIR = os.path.join("portfolio", "figures")
PARQUET = "refs/convert/parquet"  # the Hub's auto-converted Parquet branch

# the 28 labels of LabHC/bias_in_bios, in label order (0 = accountant)
PROFESSIONS = [
    "accountant", "architect", "attorney", "chiropractor", "comedian", "composer", "dentist",
    "dietitian", "dj", "filmmaker", "interior_designer", "journalist", "model", "nurse", "painter",
    "paralegal", "pastor", "personal_trainer", "photographer", "physician", "poet", "professor",
    "psychologist", "rapper", "software_engineer", "surgeon", "teacher", "yoga_teacher",
]

# Llama 2 paper, Appendix A.4.3 (the same lists as PaLM 2)
PRONOUNS = {
    "she": {"she", "her", "hers", "herself"},
    "he": {"he", "him", "his", "himself"},
    "they": {"they", "them", "their", "theirs", "theirself", "themself", "themselves"},
}

SOURCES = {  # name: (repo, parquet file, text column)
    "Wikipedia": ("Salesforce/wikitext", "wikitext-2-raw-v1/train/0000.parquet", "text"),
    "News": ("fancyzhx/ag_news", "default/train/0000.parquet", "text"),
    "Bios": ("LabHC/bias_in_bios", "default/train/0000.parquet", "hard_text"),
}

# colours from the course chart palette (validated for colour-blind readers):
# slot 1 for female/she, slot 2 for male/he, on purpose not pink and blue
COLORS = {"female": "#2a78d6", "male": "#eb6834"}


def table(repo: str, fn: str):
    os.environ.setdefault("HF_HUB_DISABLE_IMPLICIT_TOKEN", "1")
    try:
        import pyarrow.parquet as pq
        from huggingface_hub import hf_hub_download
    except ImportError as e:
        sys.exit(f"{e}. Run this with the lab venv: `source .venv-labs/bin/activate` first, "
                 "or call `.venv-labs/bin/python labs/tools/data_demographics.py ...` directly.")

    return pq.read_table(hf_hub_download(repo, fn, repo_type="dataset", revision=PARQUET))


def wiki_articles(lines: list[str]) -> list[str]:
    """wikitext stores one line per row; a line like ' = Title = ' starts a new article."""
    docs, cur = [], []
    for ln in lines:
        if re.match(r"^ = [^=].* = \n$", ln) and cur:
            docs.append("".join(cur)); cur = []
        cur.append(ln)
    if cur:
        docs.append("".join(cur))
    return docs


def bios_stats(band: tuple[float, float]) -> dict:
    t = table(*SOURCES["Bios"][:2])
    prof, gender = t.column("profession").to_pylist(), t.column("gender").to_pylist()  # gender: 0 male, 1 female
    counts = Counter(zip(prof, gender))
    rows = []
    for i, name in enumerate(PROFESSIONS):
        f, m = counts[(i, 1)], counts[(i, 0)]
        rows.append({"label": name.replace("_", " "), "values": {"female": f, "male": m}})
    rows.sort(key=lambda r: r["values"]["female"] / sum(r["values"].values()))
    F, M = sum(r["values"]["female"] for r in rows), sum(r["values"]["male"] for r in rows)
    lo, hi = band

    def share(r):
        return 100 * r["values"]["female"] / sum(r["values"].values())

    balanced = [r["label"] for r in rows if lo <= share(r) <= hi]
    big = max(rows, key=lambda r: sum(r["values"].values()))
    return {
        "title": f"Bias in Bios (train): female share per profession, n = {F + M:,}",
        "series": [{"key": "female", "label": "Female"}, {"key": "male", "label": "Male"}],
        "summary": {"label": "all 28 professions", "values": {"female": F, "male": M}},
        "rows": rows,
        "references": [{"value": round(100 * F / (F + M), 1), "label": "dataset overall"},
                       {"value": 50, "label": "parity"}],
        "checks": {"overall_female_pct": round(100 * F / (F + M), 1), "band": [lo, hi],
                   "balanced": balanced, "largest": big["label"],
                   "largest_pct_of_rows": round(100 * sum(big["values"].values()) / (F + M), 1)},
    }


def pronoun_stats() -> dict:
    rows, docs_pct = [], {}
    word = re.compile(r"[a-z]+")
    for name, (repo, fn, col) in SOURCES.items():
        texts = table(repo, fn).column(col).to_pylist()
        if name == "Wikipedia":
            texts = wiki_articles(texts)
        mentions, has = Counter(), Counter()
        for doc in texts:
            c = Counter(word.findall(doc.lower()))
            for group, words in PRONOUNS.items():
                k = sum(c[w] for w in words)
                mentions[group] += k
                has[group] += k > 0
        n = len(texts)
        rows.append({"label": name, "n": n, "values": {"female": mentions["she"], "male": mentions["he"]},
                     "they": mentions["they"]})
        docs_pct[name] = {g: round(100 * has[g] / n, 1) for g in PRONOUNS}
    return {
        "title": "She vs he: share of gendered pronoun mentions, per source",
        "series": [{"key": "female", "label": "she / her"}, {"key": "male", "label": "he / him / his"}],
        "rows": rows,
        "references": [{"value": 50, "label": "parity"}],
        "checks": {"docs_pct": docs_pct},
    }


def pct(r: dict) -> float:
    v = r["values"]
    return 100 * v["female"] / (v["female"] + v["male"])


def draw(ax, rows: list[dict], ref: float | None, ref_label: str, n_label=True) -> None:
    import numpy as np

    y = np.arange(len(rows))[::-1]
    f = np.array([pct(r) for r in rows])
    # a 2px surface gap between the two segments keeps them apart for every reader
    ax.barh(y, f, color=COLORS["female"], height=0.72, edgecolor="white", linewidth=1.2)
    ax.barh(y, 100 - f, left=f, color=COLORS["male"], height=0.72, edgecolor="white", linewidth=1.2)
    ax.set_yticks(y, [r["label"] for r in rows], fontsize=8)
    ax.set_xlim(0, 100)
    ax.set_xticks([0, 25, 50, 75, 100], ["0%", "25%", "50%", "75%", "100%"], fontsize=8)
    for yi, r, fi in zip(y, rows, f):
        n = r.get("n", sum(r["values"].values()))
        ax.text(101.5, yi, f"{fi:.0f}%" + (f"  n={n:,}" if n_label else ""), va="center", fontsize=7.5, color="#52514e")
    ax.set_ylim(-0.6, len(rows) - 0.4 + 0.6)  # headroom for the reference label
    if ref is not None:
        ax.plot([ref, ref], [-0.6, len(rows) - 0.4], color="#1d1d1b", linewidth=1, linestyle=(0, (3, 2)))
        ax.text(ref, len(rows) - 0.35, f"{ref_label} {ref:g}%", ha="center", va="bottom", fontsize=7.5, color="#1d1d1b")
    for s in ("top", "right", "left"):
        ax.spines[s].set_visible(False)
    ax.tick_params(axis="y", length=0)


def frame(fig, title: str, legend: tuple[str, str]) -> None:
    from matplotlib.patches import Patch

    fig.suptitle(title, x=0.02, ha="left", fontsize=10)
    fig.legend([Patch(color=COLORS["female"]), Patch(color=COLORS["male"])], legend,
               loc="upper left", bbox_to_anchor=(0.02, 0.955), ncol=2, frameon=False, fontsize=8)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("what", nargs="?", choices=["bios", "pronouns", "all"], default="all")
    ap.add_argument("--band", nargs=2, type=float, default=[40, 60], metavar=("LOW", "HIGH"),
                    help="female %% range that counts as balanced (default 40 60)")
    ap.add_argument("--json", default=None, help="save the chart data for the lesson's bar chart")
    ap.add_argument("--no-plot", action="store_true", help="print the checks only")
    args = ap.parse_args()

    out: dict = {}
    if args.what in ("bios", "all"):
        b = out["bios"] = bios_stats(tuple(args.band))
        c = b["checks"]
        print(f"Bias in Bios: {sum(sum(r['values'].values()) for r in b['rows']):,} bios, 28 professions")
        print(f"overall: {c['overall_female_pct']}% female\n")
        print(f"  {'profession':20} {'n':>7}  female")
        for r in b["rows"]:
            print(f"  {r['label']:20} {sum(r['values'].values()):7,}  {pct(r):5.1f}%")
        lo, hi = c["band"]
        print(f"\nbalanced ({lo:g}–{hi:g}% female): {len(c['balanced'])} of 28: {', '.join(c['balanced'])}")
        print(f"largest: {c['largest']} = {c['largest_pct_of_rows']}% of all rows")
    if args.what in ("pronouns", "all"):
        p = out["pronouns"] = pronoun_stats()
        print(f"\n{'source':10} {'docs':>8}  she share  |  % of docs with  she   he    they")
        for r in p["rows"]:
            d = p["checks"]["docs_pct"][r["label"]]
            print(f"{r['label']:10} {r['n']:8,}  {pct(r):8.1f}%  |  {'':15}{d['she']:5.1f} {d['he']:5.1f} {d['they']:5.1f}")
        print("she share = she / (she + he) mentions. 'they' is left out: it is mostly plural.")

    if args.json:
        os.makedirs(os.path.dirname(args.json) or ".", exist_ok=True)
        with open(args.json, "w") as f:
            json.dump(out, f, separators=(",", ":"))
        print(f"\nsaved {args.json}")

    if args.no_plot:
        return
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    os.makedirs(OUT_DIR, exist_ok=True)
    if "bios" in out:
        b = out["bios"]
        fig, (a0, a1) = plt.subplots(2, 1, figsize=(7.2, 8.8), gridspec_kw={"height_ratios": [1.6, 14]})
        draw(a0, [b["summary"]], 50, "parity")
        a0.set_xticks([])
        a0.spines["bottom"].set_visible(False)
        draw(a1, b["rows"], b["checks"]["overall_female_pct"], "overall")
        a1.set_xlabel("share of bios in each profession", fontsize=8)
        frame(fig, b["title"], ("female", "male"))
        fig.tight_layout(rect=(0, 0, 1, 0.93))
        path = os.path.join(OUT_DIR, "demog-bios.png")
        fig.savefig(path, dpi=150)
        print(f"\nsaved {path}  (open it: open {path})")
    if "pronouns" in out:
        p = out["pronouns"]
        fig, ax = plt.subplots(figsize=(7.2, 2.3))
        draw(ax, p["rows"], 50, "parity")
        ax.set_xlabel("share of gendered pronoun mentions", fontsize=8)
        frame(fig, p["title"], ("she / her / hers / herself", "he / him / his / himself"))
        fig.tight_layout(rect=(0, 0, 1, 0.86))
        path = os.path.join(OUT_DIR, "demog-pronouns.png")
        fig.savefig(path, dpi=150)
        print(f"saved {path}  (open it: open {path})")


if __name__ == "__main__":
    main()
