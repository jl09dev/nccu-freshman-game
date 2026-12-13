# 從 assets/buildings/*.png 算出每棟建築「哪幾格擋路」，輸出 src/data/building_footprints.js
#
# 建築圖有透明邊（屋頂上方、兩側），那幾格看起來是草地，就應該走得過去，
# 不然玩家會覺得在草皮上卡住。一格 16×16 裡不透明的像素超過 THRESHOLD 才算建築。
# 門那一格（最下面一排正中間）不管怎樣都算建築。
#
# 換了建築圖之後在專案資料夾執行：python tools/building-footprints.py
# 需要 Pillow（pip install pillow）。

import glob
import os

from PIL import Image

THRESHOLD = 0.3
TILE = 16
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

out = {}
for path in sorted(glob.glob(os.path.join(ROOT, 'assets', 'buildings', '*.png'))):
    bid = os.path.splitext(os.path.basename(path))[0]
    im = Image.open(path).convert('RGBA')
    alpha = im.getchannel('A').load()
    w, h = im.width // TILE, im.height // TILE
    rows = []
    for ty in range(h):
        row = ''
        for tx in range(w):
            solid = sum(
                1 for y in range(TILE) for x in range(TILE) if alpha[tx * TILE + x, ty * TILE + y] > 0
            )
            is_door = ty == h - 1 and tx == w // 2
            row += '#' if is_door or solid / (TILE * TILE) >= THRESHOLD else '.'
        rows.append(row)
    out[bid] = rows

lines = [
    '// 自動產生，不要手改：python tools/building-footprints.py',
    '// 每棟有整棟圖的建築，哪幾格擋路（#）、哪幾格是透明邊可以走（.）。由上往下一排一個字串。',
    'export const FOOTPRINTS = {',
]
for bid, rows in out.items():
    lines.append(f"  {bid}: [{', '.join(repr(r) for r in rows)}],")
lines.append('};')
with open(os.path.join(ROOT, 'src', 'data', 'building_footprints.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('\n'.join(lines) + '\n')
print(f'{len(out)} 棟建築')
