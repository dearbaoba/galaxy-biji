#!/bin/bash
set -euo pipefail
HTML_DIR=/workspace/notes-app-design/draft-rev7-dark-20261212/html
OUT_DIR=/workspace/notes-app-design/draft-rev7-dark-20261212/mockups
mkdir -p "$OUT_DIR"
cd "$HTML_DIR"
count=0
fail=0
for f in *.html; do
  base="${f%.html}"
  out="$OUT_DIR/${base}.png"
  if google-chrome --headless=new --disable-gpu --hide-scrollbars \
    --window-size=1080,2340 --force-device-scale-factor=2 \
    --screenshot="$out" "file://$HTML_DIR/$f" >/tmp/chrome-shot.log 2>&1; then
    count=$((count+1))
  else
    echo "FAIL $f" >&2
    tail -3 /tmp/chrome-shot.log >&2 || true
    fail=$((fail+1))
  fi
done
echo "rendered=$count fail=$fail"
python3 - <<'PY'
from struct import unpack
from pathlib import Path
root=Path('/workspace/notes-app-design/draft-rev7-dark-20261212/mockups')
bad=0
for p in sorted(root.glob('*.png')):
    with open(p,'rb') as f:
        assert f.read(8)==b'\x89PNG\r\n\x1a\n'
        length=unpack('>I',f.read(4))[0]; ctype=f.read(4)
        data=f.read(length); f.read(4)
        w,h=unpack('>II',data[:8])
        if (w,h)!=(2160,4680):
            print('BAD SIZE', p.name, w, h); bad+=1
print('png', len(list(root.glob('*.png'))), 'bad', bad)
PY
