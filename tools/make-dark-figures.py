# Builds images/*-dark.png from the published figures: white becomes
# transparent, black ink light grey, data colours unchanged. The box in
# fig-jpas-spectrum is the sky cutout, copied untouched.
# Usage: python3 tools/make-dark-figures.py images
import sys
import numpy as np
from PIL import Image

def dark_variant(src, dst, keep=None, grey=232):
    a = np.asarray(Image.open(src).convert('RGB')).astype(np.float64) / 255.0
    # Colour-to-alpha against white: exact inverse of compositing on white,
    # so every data colour is unchanged where it is opaque.
    alpha = (1.0 - a).max(axis=2)
    safe = np.where(alpha > 1e-6, alpha, 1.0)[..., None]
    col = (a - (1.0 - alpha[..., None])) / safe
    col = np.clip(col, 0, 1)
    # Neutral (black/grey) ink becomes light grey, keeping its coverage.
    chroma = col.max(axis=2) - col.min(axis=2)
    neutral = chroma < 0.12
    col[neutral] = grey / 255.0
    rgba = np.dstack([col, alpha])
    if keep:
        x0, y0, x1, y1 = keep
        orig = np.asarray(Image.open(src).convert('RGB')).astype(np.float64) / 255.0
        rgba[y0:y1, x0:x1, :3] = orig[y0:y1, x0:x1]
        rgba[y0:y1, x0:x1, 3] = 1.0
    Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA').save(dst, optimize=True)

d = sys.argv[1]
dark_variant(f'{d}/fig-jpas-spectrum.png', f'{d}/fig-jpas-spectrum-dark.png', keep=(1304, 34, 1791, 520))
for n in ['fig-xi-ion', 'fig-mzr', 'fig-no-oh']:
    dark_variant(f'{d}/{n}.png', f'{d}/{n}-dark.png')
