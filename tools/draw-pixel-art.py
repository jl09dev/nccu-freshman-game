# 本專案自己畫的像素圖（原創，CC0）：台灣藍鵲、道具圖示。
# 每張 16×16，用字元畫，一個字元一個像素（. 是透明）。
# 改完執行：python3 tools/draw-pixel-art.py（要 Pillow）
# 會輸出：assets/animals/BlueMagpie.png、assets/items/Items.png
# 這不是遊戲的一部分，遊戲只讀輸出的 PNG。

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent

PALETTE = {
    '.': None,
    'o': (24, 20, 37),      # 外框（跟 Ninja Adventure 一樣用很深的紫黑）
    'k': (44, 42, 58),      # 藍鵲的黑頭
    'b': (46, 104, 204),    # 藍
    'B': (96, 160, 238),    # 亮藍
    'd': (30, 64, 140),     # 深藍
    'w': (246, 244, 236),   # 白
    'r': (214, 48, 40),     # 紅（藍鵲的嘴和腳）
    'y': (246, 210, 64),    # 黃（眼睛、鑰匙）
    'Y': (196, 150, 40),    # 深黃
    'g': (196, 200, 208),   # 淺灰
    'G': (140, 146, 158),   # 灰
    'c': (150, 206, 236),   # 水（克潮靈積的水）
    'C': (104, 166, 214),   # 深一點的水
    's': (242, 196, 160),   # 皮膚
    'h': (88, 56, 40),      # 頭髮、咖啡
    'e': (226, 204, 160),   # 米色（新生包）
    'E': (186, 156, 110),   # 深米色
    'n': (200, 80, 64),     # 紅磚色
    'p': (222, 58, 138),    # 粉紅（克潮靈的蓋子、標籤）
    'P': (246, 168, 204),   # 淺粉紅
    'q': (150, 28, 92),     # 深粉紅
}

# ---------- 台灣藍鵲（面向左）：0 停著、1 飛（翅膀往上）、2 飛（翅膀往下）、3～4 叼著學生證飛（翅膀往下／往上） ----------
MAGPIE = [
    [  # 0 停著
        '................',
        '..oooo..........',
        '.okkkko.........',
        'okykkkko........',
        'rrrkkkkko.......',
        'orrkkkkbbo......',
        '.ookkbbbbbo.....',
        '...okBBbbbbo....',
        '...owBBbbbddo...',
        '....owwbbddddo..',
        '.....oobbdddbbo.',
        '......orroodbbdo',
        '......r.r..odbwo',
        '............odwo',
        '.............owo',
        '..............o.',
    ],
    [  # 1 飛，翅膀往上
        '.......oo.......',
        '......oBBo......',
        '......oBbbo.....',
        '.......obbdo....',
        '.oooo...obdo....',
        'okkkko..obbo....',
        'kykkkkoobbbo....',
        'rrkkkkbbbbbboooo',
        '.okkkbBBbbbbdddo',
        '..ookwwbbbddbbbo',
        '....oowwoooobwbo',
        '......oo....oowo',
        '...............o',
        '................',
        '................',
        '................',
    ],
    [  # 2 飛，翅膀往下
        '................',
        '................',
        '................',
        '................',
        '.oooo...........',
        'okkkko..........',
        'kykkkkooooo.....',
        'rrkkkkbbbbbboooo',
        '.okkkbBBbbbbdddo',
        '..ookwbbbbddbbbo',
        '....oobbbbbooowo',
        '.......obBbo..oo',
        '.......obbdo....',
        '........obbo....',
        '.........obo....',
        '..........o.....',
    ],
    [  # 3 叼著學生證飛（翅膀往下）
        '................',
        '................',
        '................',
        '................',
        '.oooo...........',
        'okkkko..........',
        'kykkkkooooo.....',
        'rrkkkkbbbbbboooo',
        'ooooobBBbbbbdddo',
        'obbbowbbbbddbbbo',
        'owwwoobbbbbooowo',
        'ooooo..obBbo..oo',
        '.......obbdo....',
        '........obbo....',
        '.........obo....',
        '..........o.....',
    ],
    [  # 4 叼著學生證飛（翅膀往上）
        '.......oo.......',
        '......oBBo......',
        '......oBbbo.....',
        '.......obbdo....',
        '.oooo...obdo....',
        'okkkko..obbo....',
        'kykkkkoobbbo....',
        'rrkkkkbbbbbboooo',
        'ooooobBBbbbbdddo',
        'obbbowwbbbddbbbo',
        'owwwoowwoooobwbo',
        'ooooo.oo....oowo',
        '...............o',
        '................',
        '................',
        '................',
    ],
]

# ---------- 道具：0 學生證、1 克潮靈、2 新生包、3 宿舍鑰匙 ----------
ITEMS = [
    [  # 0 學生證
        '................',
        '................',
        '................',
        '.oooooooooooooo.',
        '.obbbbbbbbbbbbo.',
        '.obwwbbbbbbbbbo.',
        '.owwwwwwwwwwwwo.',
        '.owhhhwwGGGGwwo.',
        '.owhsswwwwwwwwo.',
        '.owssswwGGGwwwo.',
        '.owbbbwwwwwwwwo.',
        '.owbbbwwGGGGGwo.',
        '.owwwwwwwwwwwwo.',
        '.oooooooooooooo.',
        '................',
        '................',
    ],
    [  # 1 克潮靈：白色塑膠桶、粉紅蓋子和標籤，下半部有粉紅花瓣圖案（照使用者給的參考圖重畫，不放商標文字）
        '................',
        '..oooooooooooo..',
        '.oPPPPPPPPPPPPo.',
        '.oppppppppppppo.',
        '.oooooooooooooo.',
        '..owwwwwwwwwwo..',
        '..oppppppppppo..',
        '..opwwpwwpwwpo..',
        '..opwwpwwpwwpo..',
        '..oppppppppppo..',
        '..oqqqqqqqqqqo..',
        '..owPwwwPwwwPo..',
        '..oPpPwPpPwPpo..',
        '..owPwwwPwwwPo..',
        '..ogwwwwwwwwgo..',
        '...oooooooooo...',
    ],
    [  # 2 新生包（帆布袋）
        '................',
        '.....oooooo.....',
        '....oo....oo....',
        '....o......o....',
        '..oooooooooooo..',
        '..oeeeeeeeeeeo..',
        '..oeeeeeeeeeeo..',
        '..oeennnnnneeo..',
        '..oeenwwwwneeo..',
        '..oeennnnnneeo..',
        '..oeeeeeeeeeeo..',
        '..oeeeeeeeeeeo..',
        '..oEEEEEEEEEEo..',
        '..oooooooooooo..',
        '................',
        '................',
    ],
    [  # 3 宿舍鑰匙
        '................',
        '................',
        '....oooo........',
        '...oyyyyo.......',
        '..oyoooYyo......',
        '..oyo..oyo......',
        '..oyo..oyo......',
        '..oYyooyYo......',
        '...oYyyYooooooo.',
        '....ooooYyyyyyyo',
        '........oYYoYoYo',
        '.........oo.o.o.',
        '................',
        '................',
        '................',
        '................',
    ],
    [  # 4 冷氣卡（宿舍冷氣插卡用，淺藍卡片：左邊雪花、下面磁條）
        '................',
        '................',
        '................',
        '.oooooooooooooo.',
        '.oBBBBBBBBBBBBo.',
        '.oBwBwBBBBBBBBo.',
        '.oBBwBBBGGGGGBo.',
        '.oBwBwBBBBBBBBo.',
        '.oBBBBBBGGGBBBo.',
        '.oBBBBBBBBBBBBo.',
        '.okkkkkkkkkkkko.',
        '.oBBBBBBBBBBBBo.',
        '.oooooooooooooo.',
        '................',
        '................',
        '................',
    ],
]


def sheet(frames, path):
    img = Image.new('RGBA', (16 * len(frames), 16), (0, 0, 0, 0))
    for i, rows in enumerate(frames):
        assert len(rows) == 16, (path, i, len(rows))
        for y, row in enumerate(rows):
            assert len(row) == 16, (path, i, y, row)
            for x, ch in enumerate(row):
                c = PALETTE[ch]
                if c:
                    img.putpixel((i * 16 + x, y), (*c, 255))
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path)
    return img


if __name__ == '__main__':
    sheet(MAGPIE, ROOT / 'assets/animals/BlueMagpie.png')
    sheet(ITEMS, ROOT / 'assets/items/Items.png')
    print('done')
