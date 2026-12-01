"""GENL 1, lab step 2: ask a model for its attention weights the default way.

With the default attention (sdpa) transformers warns and hands back no weights.
attention_map.py loads the model with attn_implementation="eager" instead.
"""
import torch
from transformers import AutoModel

m = AutoModel.from_pretrained("Qwen/Qwen3-0.6B")
out = m(torch.tensor([[1, 2, 3, 4]]), output_attentions=True)
print(m.config._attn_implementation, out.attentions)
