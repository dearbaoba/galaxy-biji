#!/usr/bin/env python3
# -*- coding: utf-8 -*-
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("/workspace/notes-app-design/draft-rev7-dark-20261212")
MOCK = ROOT / "mockups"
OUT = ROOT / "笔记应用-界面汇总-深色修订7-20261212.pdf"

files = sorted(MOCK.glob("*.png"))
assert files, "no png"

PW, PH = 1240, 1754
MARGIN = 48
BG = (18, 18, 18)
FG = (232, 230, 227)
FG2 = (166, 163, 160)

def try_font(size):
    for p in (
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                continue
    return ImageFont.load_default()

font_title = try_font(36)
font_sub = try_font(22)
font_small = try_font(18)

pages = []
cover = Image.new("RGB", (PW, PH), BG)
d = ImageDraw.Draw(cover)
d.text((MARGIN, MARGIN), "笔记应用 · 界面汇总（深色修订7草案）", font=font_title, fill=FG)
d.text((MARGIN, MARGIN + 56), "2026-12-12 · 只交深色 · 修订7界面草案 · 对照修订7方案", font=font_sub, fill=FG2)
d.text((MARGIN, MARGIN + 100), f"共 {len(files)} 帧 · 设计坐标 1080×2340 · PNG 2160×4680", font=font_sub, fill=FG2)
d.text((MARGIN, MARGIN + 140), "港版 Galaxy S24+ · 修订 5 留档未覆盖 · 非正式验收", font=font_small, fill=FG2)

y = MARGIN + 200
for i, f in enumerate(files):
    line = f"{i+1:02d}. {f.stem}"
    d.text((MARGIN, y), line, font=font_small, fill=FG)
    y += 22
    if y > PH - MARGIN:
        pages.append(cover)
        cover = Image.new("RGB", (PW, PH), BG)
        d = ImageDraw.Draw(cover)
        d.text((MARGIN, MARGIN), "帧目录（续）", font=font_title, fill=FG)
        y = MARGIN + 80
pages.append(cover)

for f in files:
    page = Image.new("RGB", (PW, PH), (28, 28, 30))
    d = ImageDraw.Draw(page)
    d.text((MARGIN, 24), f.stem, font=font_sub, fill=FG)
    im = Image.open(f).convert("RGB")
    max_w = PW - 2 * MARGIN
    max_h = PH - 100
    ratio = min(max_w / im.width, max_h / im.height)
    nw, nh = int(im.width * ratio), int(im.height * ratio)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    x = (PW - nw) // 2
    y = 70 + (max_h - nh) // 2
    page.paste(im, (x, y))
    pages.append(page)

pages[0].save(OUT, save_all=True, append_images=pages[1:], resolution=150.0)
print("pdf pages", len(pages), "->", OUT)
