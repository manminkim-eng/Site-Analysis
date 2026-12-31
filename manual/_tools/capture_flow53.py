# -*- coding: utf-8 -*-
"""MM-FLOW v1.4 53 「🗂 현장 파일」 매뉴얼 그림 — usage: python -X utf8 capture_flow53.py <53 판 폴더(index.html 있는 곳)> <출력>
   가상 현장(전북특별자치도 익산시 시험동 12-3 · 제2종일반주거 605 ㎡, 키 없이 직접 입력): ① ⑥ 아래 현장 파일 막대 ② 현장 파일 창
   ③ 분석이 떠 있는 53에서 다른 현장 파일 불러오기(「저장하고 53 새로 열기」)를 찍는다."""
import sys, os, json, threading, functools, http.server
from playwright.sync_api import sync_playwright
ROOT, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
LOC = '전북특별자치도 익산시 시험동 12-3'
MAN="""(a)=>{S.site=null;S.extra=[];S.unknownZones=[];document.getElementById('siteLoc').value=a.addr||'';document.getElementById('sido').value=a.sido;fillSgg();const g=document.getElementById('sgg');if([...g.options].some(o=>o.value===a.sgg))g.value=a.sgg;document.getElementById('ledgerArea').value=a.led||'';document.getElementById('stripCom').checked=false;S.parts=a.parts.map(p=>({key:p[0],geom:null,area:p[1],src:'직접',note:''}));recalc();return JSON.parse(localStorage.getItem('MANMIN_SITE_V1')||'null')}"""
FRZ = "(()=>{const T=new Date(2026,11,18,15,0).getTime(),D=Date;window.Date=class extends D{constructor(...a){a.length?super(...a):super(T)}static now(){return T}}})()"
HIDE = 'html,body{scroll-behavior:auto!important}#toast,.toast,#mm-toast,#pwa-banner,#ios-guide-modal,#pwa-install-bar,.pwa-install-banner,.mm-install{display:none!important}.mm-hdr{position:static!important}'
META = {}; ERR = []
def marks(g, c, L):
    m = []
    for n, (sel, t, at) in enumerate(L, 1):
        q = g.locator(sel).first.bounding_box(); x = q['x'] + (q['width'] + 4 if at is None else at if at >= 0 else q['width'] + at)
        m.append(dict(n=n, label=t, x=round(100 * (x - c['x']) / c['width'], 2), y=round(100 * (q['y'] - c['y']) / c['height'], 2), w=0, h=round(100 * q['height'] / c['height'], 2)))
    return m
def dshot(g, sid, L):
    g.evaluate("document.activeElement&&document.activeElement.blur()"); g.wait_for_timeout(150)
    r = g.locator('.mm-flow-dlg').bounding_box(); c = {k: round(v) for k, v in dict(x=r['x'] - 16, y=r['y'] - 16, width=r['width'] + 32, height=r['height'] + 32).items()}
    g.screenshot(path=os.path.join(OUT, sid + '.png'), clip=c); META[sid] = dict(w=c['width'], h=c['height'], marks=marks(g, c, L))
with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx():
        cx = b.new_context(viewport=dict(width=1440, height=900), device_scale_factor=1.25, service_workers='block', locale='ko-KR', timezone_id='Asia/Seoul', accept_downloads=True); cx.add_init_script(FRZ); return cx
    def page(cx):
        g = cx.new_page(); g.on('pageerror', lambda e: ERR.append(str(e))); g.goto(U, wait_until='networkidle'); g.add_style_tag(content=HIDE); return g
    cx = ctx(); g = page(cx); g.evaluate("localStorage.clear()")
    g.evaluate(MAN, {'addr': LOC, 'sido': '전북', 'sgg': '익산시', 'led': 605, 'parts': [['일반주거2', None]]}); g.click('body', position={'x': 5, 'y': 5}); g.wait_for_timeout(700)
    bar = g.locator('.mm-flow-bar'); bar.scroll_into_view_if_needed(); g.wait_for_timeout(200)
    a = g.locator('.st-lk35:has(b)').bounding_box(); r = bar.bounding_box()
    c = {k: round(v) for k, v in dict(x=r['x'] - 12, y=a['y'] - 12, width=r['width'] + 24, height=r['y'] + r['height'] - a['y'] + 24).items()}
    g.screenshot(path=os.path.join(OUT, 's28_flow_bar.png'), clip=c)
    META['s28_flow_bar'] = dict(w=c['width'], h=c['height'], marks=marks(g, c, [('.st-lk35:has(b) b', '「이 대지로 이어서 하기」 — 36 · 44 · 49 · 88 바로가기', None), ('.mm-flow-bar .mm-flow-file', '「🗂 현장 파일」', None), ('.mm-flow-bar .mm-flow-info', '이 브라우저 대지 값 — 주소 · 저장 시각', -16)]))
    g.click('.mm-flow-file'); g.wait_for_timeout(200)
    dshot(g, 's29_flow_file', [('.mm-flow-dlg .mm-flow-note', '이 기기 · 이 브라우저 · 이 프로필에만 있는 값', -16), ('.mm-flow-dlg table tr:nth-child(2) td', '53이 저장한 대지 값', -16),
                               ('.mm-flow-clear', '이 브라우저 저장값 지우기(키는 남김)', None), ('.mm-flow-load', '「📂 불러오기」', None), ('.mm-flow-dlg .mm-flow-ok', '「💾 파일로 저장」 — .json 내려받기(키 없음)', None)])
    with g.expect_download() as di: g.click('.mm-flow-dlg .mm-flow-ok')
    fp = os.path.join(OUT, '_bundle53.json'); di.value.save_as(fp); g.keyboard.press('Escape')
    B = json.load(open(fp, encoding='utf-8')); B['items']['site']['addr'] = '전북특별자치도 익산시 다른동 45'; fp2 = os.path.join(OUT, '_bundle53b.json'); json.dump(B, open(fp2, 'w', encoding='utf-8'), ensure_ascii=False)
    g.click('.mm-flow-file'); g.wait_for_timeout(150)
    with g.expect_file_chooser() as fc: g.click('.mm-flow-load')
    fc.value.set_files(fp2); g.wait_for_timeout(300)
    dshot(g, 's30_flow_busy', [('.mm-flow-dlg table tr:nth-child(2) td:nth-child(3)', '불러올 대지 값(다른 현장)', -16), ('.mm-flow-dlg .mm-flow-msg', '다른 현장 값 · 화면 분석 안내', -16),
                               ('.mm-flow-dlg .mm-flow-ok', '「저장하고 53 새로 열기」', None)])
    print(g.evaluate("document.querySelector('.mm-flow-dlg').innerText")); b.close()
json.dump(META, open(os.path.join(OUT, '_flow53.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
print(json.dumps({k: [v['w'], v['h'], len(v['marks'])] for k, v in META.items()}, ensure_ascii=False), '오류', ERR)
