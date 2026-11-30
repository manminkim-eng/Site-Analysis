# -*- coding: utf-8 -*-
"""실제 웹 화면 캡처(Claude in Chrome, 1568x698 JPG)를 잘라 WebP 로 바꾸고 _marks.json 에 크기를 적는다.
   usage: python web_shots.py <rawDir/web> <manual/images>
   k01~k08 = 브이월드 · 공공데이터포털 가입 · 키 신청 화면(키 값 · 개인정보 없는 화면만)
   l01~l04 = 라이브 53 실제 키 조회 화면(키 설정 칸은 접힌 상태 — 키 값 안 보임)"""
import sys, os, json
from PIL import Image
SRC, DST = sys.argv[1], sys.argv[2]
CROP = {   # (x0, y0, x1, y1) — 화면 가장자리 · 오른쪽 아래 확장 표시 제외
 'k01_vw_login': (180, 0, 1320, 698),
 'k02_vw_menu': (150, 0, 1500, 698),
 'k03_vw_form': (400, 0, 1160, 698),
 'k04_dg_join': (380, 0, 1220, 698),
 'k05_dg_search': (190, 0, 1370, 698),
 'k06_dg_detail': (195, 95, 1360, 698),
 'k07_dg_terms': (195, 95, 1360, 698),
 'k08_dg_apply': (400, 250, 1260, 710),   # 2026-11-30 개발계정 신청 양식(활용목적 · 설명) — 1456x819 화면 캡처
 'l01_search': (250, 0, 1320, 698),
 'l02_map': (330, 80, 1225, 610),
 'l03_aerial': (330, 80, 1225, 610),
 'l04_result': (330, 195, 1225, 698),
}
mp = os.path.join(DST, '_marks.json')
M = json.load(open(mp, encoding='utf-8'))
for k, box in CROP.items():
    im = Image.open(os.path.join(SRC, k + '.jpg')).convert('RGB').crop(box)
    im.save(os.path.join(DST, k + '.webp'), quality=86, method=6)
    M[k] = {'w': im.width, 'h': im.height, 'marks': []}
json.dump(M, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('web shots', len(CROP))
