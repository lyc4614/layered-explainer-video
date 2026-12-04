"""Recompose the still card and export the same image layers to PowerPoint."""
import json
from pathlib import Path

from PIL import Image, ImageChops
from pptx import Presentation
from pptx.util import Inches

ROOT = Path(__file__).resolve().parent
data = (ROOT / "example/scene.js").read_text(encoding="utf-8").strip()
scene = json.loads(data.removeprefix("window.SCENE = ").removesuffix(";"))
out = ROOT / "build"
out.mkdir(exist_ok=True)
with Image.open(ROOT / scene["background"]) as background:
    canvas = background.convert("RGBA")
size = scene["width"], scene["height"]
assert canvas.size == size
prs = Presentation()
prs.slide_width = Inches(16)
prs.slide_height = round(prs.slide_width * size[1] / size[0])
slide = prs.slides.add_slide(prs.slide_layouts[6])
def add_image(filename, name, x, y, w, h):
    scale = prs.slide_width / size[0]
    shape = slide.shapes.add_picture(str(ROOT / filename), *(round(v*scale) for v in (x,y,w,h)))
    shape.name = name
add_image(scene["background"], "背景", 0, 0, *size)
for layer in scene["layers"]:
    with Image.open(ROOT / layer["src"]) as im:
        raster = im.convert("RGBA")
    assert raster.size == (layer["w"], layer["h"]), layer["name"]
    canvas.alpha_composite(raster, (layer["x"], layer["y"]))
    add_image(layer["src"], layer["name"], *(layer[k] for k in ("x", "y", "w", "h")))
canvas = canvas.convert("RGB")
canvas.save(out / "card.png")
prs.save(out / "layers.pptx")
with Image.open(ROOT / "example/card.png") as reference:
    if ImageChops.difference(reference.convert("RGB"), canvas).getbbox():
        raise SystemExit("定稿对照图与重组图不同。若已批准新构图，请更新 example/card.png。")
print("图层重组与定稿逐像素一致。输出位于 build/。")
