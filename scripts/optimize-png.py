#!/usr/bin/env python3
"""PNG を画質そのまま（可逆）で軽くする。OGP画像の読み込みと Bluesky のリンクカード（1MBまで）向け。
  python3 scripts/optimize-png.py assets/og/*.png assets/img/og-default.png
Pillow がなければ何もしない（make-og.js から自動で呼ばれる）。
"""
import os
import sys

try:
    from PIL import Image
except ImportError:
    print("optimize-png: Pillow がないため省略")
    sys.exit(0)

for path in sys.argv[1:]:
    before = os.path.getsize(path)
    tmp = path + ".tmp"
    with Image.open(path) as im:
        im.load()
        im.save(tmp, format="PNG", optimize=True)
    after = os.path.getsize(tmp)
    if after < before:
        os.replace(tmp, path)
        print(f"optimize-png: {path} {before // 1024}KB -> {after // 1024}KB")
    else:
        os.remove(tmp)
