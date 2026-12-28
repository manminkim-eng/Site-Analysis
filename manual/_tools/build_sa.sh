#!/bin/bash
# 매뉴얼 전체 재생성: 합성 캡처 → WebP → 웹 캡처 자르기 → HTML → PDF → 좁은 화면 점검   usage: bash build_sa.sh <repoDir> <rawDir> [--nocap]
# 환경: MM_PW(playwright 경로) · NODE(node.exe) — 36 국토이용 build.sh 와 같은 방식
set -e; REPO="$(cd "$1" && pwd -W)"; RAW="$2"; mkdir -p "$RAW"; RAW="$(cd "$RAW" && pwd -W)"; cd "$(dirname "$0")"; M="$REPO/manual"; mkdir -p "$M/images"
NODE="${NODE:-node}"
if [ "$3" != "--nocap" ]; then "$NODE" capture_sa.js "$REPO" "$RAW" > "$RAW/_log.json"; fi
if [ "$3" != "--nocap" ]; then "$NODE" mm_save_capture.js "$REPO" "$RAW/sv" > "$RAW/_log_sv.json"; fi   # MM-MANUAL v1.1 공통 절 그림(72 원본)
if [ "$3" != "--nocap" ]; then python -X utf8 mm_cover_capture.py "$REPO" "$RAW/cv" > "$RAW/_log_cv.json"; fi   # MM-MANUAL v1.3 갑지 절 그림(72 원본) — 선택칸이 숨은 탭이면 --tab "<JS>"
python -X utf8 - "$RAW" "$M" <<'PY'
import sys,glob,os,shutil
from PIL import Image
raw,M=sys.argv[1],sys.argv[2]
for f in sorted(glob.glob(raw+'/s*.png')):
    Image.open(f).convert('RGB').save(M+'/images/'+os.path.basename(f)[:-4]+'.webp',quality=82,method=6)
shutil.copy(raw+'/_marks.json',M+'/images/_marks.json'); shutil.copy(raw+'/_example.json',M+'/_tools/_example.json')
PY
python -X utf8 mm_save_section.py merge "$RAW/sv" "$M"   # 공통 절 그림 webp · _marks.json 합치기(위에서 _marks.json 을 통째로 덮으므로 그 뒤에)
python -X utf8 mm_cover_section.py merge "$RAW/cv" "$M"   # 갑지 절 그림 합치기
python -X utf8 web_shots.py "$RAW/web" "$M/images"
MANUAL_DIR="$M" python -X utf8 gen_manual_sa.py
"$NODE" pdf_lu.js "$M" 대지분석_사용자매뉴얼_Ver-6.1.pdf "대지분석 사용자 매뉴얼 Ver-6.1"
"$NODE" audit_responsive.js "$M/index.html" > "$RAW/_audit.json"
echo build ok
