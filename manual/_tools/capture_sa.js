// 대지분석 매뉴얼 화면 캡처 — usage: node capture_sa.js <repoDir> <outDir>
// 규격: 1440×900 · DSF 1.25 · serviceWorkers block · _marks.json · _example.json(앱 계산 결과)
// 키 없이 찍는다 — 합성 시험 대지(fake_site.js: 30 m × 20 m, 제2종일반주거 22 m + 자연녹지 8 m, 대장면적 605 ㎡)를 앱 상태에 직접 넣는다.
// 실제 지도 화면(배경지도 · 항공사진)은 이 스크립트가 아니라 라이브 페이지에서 따로 찍는다(키 값 비노출).
// 예제 값은 손으로 옮기지 않는다 — 계산 뒤 compute() 결과와 화면 표시값을 읽어 _example.json 에 기록한다.
const {chromium}=require(process.env.MM_PW||'playwright');const fs=require('fs');const path=require('path');const {setup,server}=require('./serve');
const MMC=require('./mm_cover_hide.js');   // MM-MANUAL v1.5(72 원본) — 갑지는 기본 보임, A4 한 장 통째 그림만 cover:false 로 숨김
const repo=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);fs.mkdirSync(out,{recursive:true});
const VW=+(process.env.MM_VW||1440),VH=+(process.env.MM_VH||900),DSF=+(process.env.MM_DSF||1.25),PORT=+(process.env.MM_PORT||8902);
const FAKE=fs.readFileSync(path.join(__dirname,'fake_site.js'),'utf8');
const FAKE_UNREAD=FAKE.replace("{uname:'자연녹지지역'}","{uname:''}");   // 오른쪽 8 m 띠의 용도지역 이름이 비어 온 경우(판독 못한 부분 → 산출 보류)
if(FAKE_UNREAD===FAKE) throw new Error('fake_site.js 자연녹지 문구를 찾지 못함');
const FREEZE=`(()=>{const T=new Date(2027,0,1,10,0,0).getTime();const D=Date;class F extends D{constructor(...a){if(a.length)super(...a);else super(T);}static now(){return T;}}window.Date=F;window.alert=()=>{};window.confirm=()=>true;try{localStorage.clear();localStorage.setItem('pwa-dismissed','1');}catch(e){}})()`;
const HIDE='#mm-toast,.toast,#pwa-banner,#ios-guide-modal,#pwa-install-bar,.pwa-install-banner{display:none!important}header.app-header.mm-hdr,.mm-hdr{position:static!important}';
const BLD={T:[{mgmBldrgstPk:'4514010100-1-0001',dongNm:'주동',mainAtchGbCdNm:'주건축물',mainPurpsCdNm:'제2종근린생활시설',strctCdNm:'철근콘크리트구조',grndFlrCnt:'2',ugrndFlrCnt:'0',totArea:'280.00',bcRat:'23.14',vlRat:'46.28',useAprDay:'20150612',platArea:'605.0',bylotCnt:'1'},
  {mgmBldrgstPk:'4514010100-1-0002',dongNm:'',bldNm:'창고',mainAtchGbCdNm:'부속건축물',mainPurpsCdNm:'창고시설',strctCdNm:'일반철골구조',grndFlrCnt:'1',ugrndFlrCnt:'0',totArea:'40.00',bcRat:'',vlRat:'',useAprDay:'20180320',platArea:'605.0',bylotCnt:'0'}],
 F:[{mgmBldrgstPk:'4514010100-1-0001',dongNm:'',flrNoNm:'1층',mainPurpsCdNm:'소매점',strctCdNm:'철근콘크리트구조',area:'140.00'},{mgmBldrgstPk:'4514010100-1-0001',dongNm:'',flrNoNm:'2층',mainPurpsCdNm:'사무소',strctCdNm:'철근콘크리트구조',area:'140.00'},
  {mgmBldrgstPk:'4514010100-1-0002',dongNm:'',flrNoNm:'1층',mainPurpsCdNm:'창고',strctCdNm:'일반철골구조',area:'40.00'}],
 R:[{mainBldCnt:'1',atchBldCnt:'1',totArea:'320.00',platArea:'605.0',hhldCnt:'0',bylotCnt:'1'}],
 B:[{regstrGbCdNm:'일반'}],
 J:[{jijiguCdNm:'제2종일반주거지역',jijiguGbCdNm:'지역'},{jijiguCdNm:'자연녹지지역',jijiguGbCdNm:'지역'},{jijiguCdNm:'경관지구',jijiguGbCdNm:'지구'}],off:[]};
/* P1 · P2 국가중점 토지특성 · 토지이용계획 예시(키 없이 — 앱 상태 S.land 에 직접 넣음, 매뉴얼 그림용) */
const LAND={'4514010100100120003':{pnu:'4514010100100120003',char:{area:605,jimok:'대',z1:'제2종일반주거지역',z2:'자연녹지지역',road:'중로한면',hg:'평지',frm:'가로장방형',use:'상업용',price:352000,year:'2026',mt:'1',upd:'2026-05-29'},
  uses:[{code:'UQA001',nm:'도시지역',at:'포함',rank:3},{code:'UQA122',nm:'제2종일반주거지역',at:'포함',rank:3},{code:'UQA430',nm:'자연녹지지역',at:'저촉',rank:2},{code:'UQB111',nm:'경관지구',at:'저촉',rank:2},{code:'UO0000',nm:'상대보호구역',at:'저촉',rank:2},{code:'UQS120',nm:'소로2류(폭 8m~10m)',at:'접함',rank:1}]},
 '4514010100100140000':{pnu:'4514010100100140000',char:{area:500,jimok:'대',z1:'자연녹지지역',z2:'',road:'세로한면(가)',hg:'평지',frm:'가로장방형',use:'단독',price:298000,year:'2026',mt:'1',upd:'2026-05-29'},
  uses:[{code:'UQA001',nm:'도시지역',at:'포함',rank:3},{code:'UQA430',nm:'자연녹지지역',at:'포함',rank:3},{code:'UQB111',nm:'경관지구',at:'저촉',rank:2}]}};
const RECENT=[{label:'전북특별자치도 익산시 시험동 12-3',x:126.95717,y:35.94809,pnu:'4514010100100120003'},{label:'전북특별자치도 익산시 영등동 800',x:126.9705,y:35.9612,pnu:'5214012200108000000'}];
const HELP=`window.__vis=e=>e&&e.getClientRects().length>0;
window.__find=sel=>{if(sel.startsWith('nth:')){const [q,i]=sel.slice(4).split('|');return [...document.querySelectorAll(q)].filter(__vis)[+i]||null;}
 for(const s of sel.split(',')){const e=[...document.querySelectorAll(s)].find(__vis);if(e)return e;}return null;};
window.__site=(js)=>{switchTab('input');S.bld=null;S.extra=[];S.lu=null;renderBld();renderLu();(0,eval)(js);siteGeom();S.land=JSON.parse(JSON.stringify(${JSON.stringify(LAND)}));const la=document.getElementById('ledgerArea');la.value='';la.dataset.auto='';landApply();
 const g=id=>document.getElementById(id);g('projectName').value='익산시 시험동 근린생활시설 신축공사';g('client').value='홍길동';recalc();window.scrollTo(0,0);};
window.__bld=()=>{S.bld=${JSON.stringify(BLD)};S.bld.at=new Date().toISOString();renderBld();const m=document.getElementById('bldMsg');m.className='st-msg';m.textContent='표제부 2동 · 층별개요 3건 · 총괄표제부 · 기본개요 · 지역지구구역 (예시 자료 — 매뉴얼 그림용)';};
window.__recent=()=>{localStorage.setItem(RECENT_KEY,JSON.stringify(${JSON.stringify(RECENT)}));renderRecent();};
window.__lk=()=>{const t=id=>{const x=document.getElementById(id);return x?x.innerText.replace(/\\s+/g,' ').trim():'';};const la=document.getElementById('ledgerArea');return {ledger:la.value,auto:la.dataset.auto||'',msg:t('landMsg'),price:t('lk-price'),touch:t('lk-touch'),char:t('lk-char'),dim:t('lk-dim'),parc:t('lk-parc'),eum:t('lk-eum'),jiga:t('lk-jiga'),dist:t('distBox'),q:t('qMsg'),sb:t('sb-jibun'),bld:t('bldBox')};};
window.__ex=()=>{const R=compute();const t=id=>{const x=document.getElementById(id);return x?x.innerText.replace(/\\s+/g,' ').trim():'';};
 return {mode:R.mode,hold:!!R.hold,holdWhy:R.holdWhy||null,unread:R.unread||null,cov:R.cov,far:R.far,maxBA:R.maxBA,maxFA:R.maxFA,kAdj:R.kAdj||null,total:R.total,
  parts:R.parts.map(p=>({key:p.key,a:p.a,cov:p.cov,far:p.far,src:p.src})),ord:R.O?R.O._ref:null,notes:R.notes,
  site:S.site?{area:S.site.area,epsg:S.site.epsg,pnu:S.site.pnu,addr:S.site.addr,roads:S.site.roads,jimok:S.site.jimok}:null,dists:(S.dists||[]).map(d=>d.kind+':'+d.a.toFixed(2)),
  ui:{banner:t('banner-desc'),total:t('banner-total'),sub:t('banner-sub'),mode:t('modeBox'),ba:t('bigBA'),bas:t('bigBAs'),fa:t('bigFA'),fas:t('bigFAs'),ord:t('ordNote'),hint:t('areaHint'),dist:t('distBox'),
   sb:['sb-jibun','sb-area','sb-zone','sb-cov','sb-far'].map(t),geom:t('lk-geom'),road:t('lk-road'),bldg:t('lk-bldg'),save:t('saveStat')}};};`;
const C=i=>'nth:#tab-input .card|'+i;
const SHOTS=[
 {id:'s01_overview',pre:"__site(window.__FAKE)",wait:1200,clip:'viewport',m:[['.tab-bar-inner','작업 탭 · 📘 매뉴얼'],['.sum-bar','요약 띠 — 지번 · 대지 · 용도지역 · 건폐율 · 용적률'],['.law-strip','계획 단계 참고 자료 안내'],['.total-banner','대지 규모 검토 — 최대 연면적'],[C(0),'① 지번 검색 · 키 설정'],[C(1),'② 지도']]},
 {id:'s02_tabs',clip:'header.app-header',m:[['nth:.tab-bar-inner .tb|0','대지 조회 · 검토'],['nth:.tab-bar-inner .tb|1','대지분석서 미리보기(A4)'],['nth:.tab-bar-inner .tb|2','법적 근거 · 기준표'],['.tb-manual','📘 매뉴얼']]},
 {id:'s03_keys',pre:"keyOpen();__recent();scrollTo(0,0)",wait:700,clip:C(0),post:"keyClose()",m:[['#q','지번 입력 — 「시 · 군 + 동 · 리 + 번지」'],['button[onclick="doSearch()"]','검색'],['#keyBox summary','⚙ 키 설정 — 저장 상태'],['#kVw','브이월드 인증키(필수)'],['#kDg','공공데이터포털 키(선택)'],['#keyBox .chk','🩺 키 점검 · 접기'],['#recent','최근 조회 지번(이 기기 10건)']]},
 {id:'s04_map_nokey',pre:"mapFitSite()",wait:900,clip:C(1),m:[['#mapOvl','키가 없을 때 안내 — 아래 표에 직접 입력 가능'],['.st-ctl','확대 · 축소 · 본건으로'],['.st-lays','배경지도 · 항공사진 · 레이어 켜고 끄기']]},
 {id:'s05_land',clip:C(2),m:[['#landKv','토지 개요 — 소재지 · PNU · 지목 · 도형면적 · 공시지가'],['#lk-price','공시가격 개략(참고)'],['#lk-touch','접도 길이(도형 판독)'],['#lk-char','토지특성(국가중점)'],['#lk-dim','대지 폭 · 깊이 · 북쪽 경계'],['#lk-eum','토지이음 바로가기'],['#ledgerArea','대장면적 — 토지특성에서 자동(고칠 수 있음)'],['#landMsg','국가중점 조회 결과'],['#roadW','접한 도로 너비(선택)']]},
 {id:'s06_zone',clip:C(3),m:[['#partTbl','용도지역별 면적 — 출처 「도형」 · 「직접」'],['button[onclick="addPart()"]','용도지역 직접 추가'],['#distBox','걸친 지구 · 계획 경고 · 공식 토지이용계획 대조']]},
 {id:'s07_scale',clip:C(5),m:[['#sido','시 · 도'],['#sgg','시 · 군(조례 51곳)'],['#stripWrap','띠 상업지역 660 ㎡ 기준'],['#rateBody','용도지역별 건폐율 · 용적률 · 기준'],['#modeBox','적용 방식 — 가중평균 · 각각 · 보류'],['.st-big','최대 건축면적 · 최대 연면적'],['#ordNote','조례 근거 · 경고']]},
 {id:'s08_bld',pre:"__bld()",wait:600,clip:C(6),m:[['#btnBld','표제부 불러오기(키가 있으면 자동)'],['#btnFlr','층별개요 포함'],['#bldMsg','조회 결과'],['nth:#bldBox .st-alert|0','총괄표제부 · 기본개요 요약 · 대장 대지면적'],['nth:#bldBox .st-alert|1','외필지 · 지역지구 대조 경고'],['nth:#bldBox thead th|0','「A4」 — 대지분석서에 넣을 동'],['nth:#bldBox details|0','층별개요 — 동마다 접기']]},
 {id:'s09_project',clip:C(7),m:[['#projectName','사업명'],['#client','건축주'],['#siteLoc','위치(검색하면 자동)'],['#author','작성자'],['#reportDate','작성일'],['#saveStat','다른 도구용 저장 상태']]},
 {id:'s10_hold_unread',pre:"__site(window.__FAKE_UNREAD)",wait:1200,clip:C(5),union:C(3),crop:1400,m:[['#distBox','용도지역 이름을 판독하지 못한 부분'],['#modeBox','산출 보류 — 확인 필요'],['.st-big','최대 건축면적 · 연면적 비움']]},
 {id:'s11_hold_sum',pre:"(()=>{S.site=null;S.around=null;S.unknownZones=[];S.dists=[];S.bld=null;renderBld();const g=id=>document.getElementById(id);g('ledgerArea').value='1000';g('ledgerArea').dataset.auto='';S.parts=[{key:'일반주거2',geom:null,area:500,src:'직접',note:''},{key:'자연녹지',geom:null,area:400,src:'직접',note:''}];renderParts();recalc();})()",wait:900,clip:C(5),union:C(3),crop:1400,m:[['#partTbl','직접 넣은 부분 면적 500 + 400 = 900 ㎡'],['#modeBox','대지면적 1,000 ㎡와 다름 → 산출 보류']]},
 {id:'s12_direct',pre:"(()=>{const g=id=>document.getElementById(id);g('ledgerArea').value='330';g('ledgerArea').dataset.auto='';S.parts=[{key:'일반주거2',geom:null,area:null,src:'직접',note:''}];renderParts();recalc();window.scrollTo(0,0);})()",wait:900,clip:C(5),union:C(3),crop:1400,m:[['#partTbl','키 없이 — 용도지역 직접 추가'],['#rateBody','조례 60 % · 250 %'],['.st-big','최대 건축면적 · 연면적']]},
 {id:'s13_a4',pre:"__site(window.__FAKE);__bld();switchTab('result');renderResult();scrollTo(0,0)",wait:1600,clip:'viewport',m:[['.mm-btn-print','인쇄 / PDF'],['.mm-btn-jpg','JPG 저장'],['button[onclick="downloadDXF()"]','DXF 저장(캐드)'],['button[onclick="downloadJSON()"]','원자료 JSON'],['#a4Page','A4 대지분석서']]},
 {id:'s14_a4page',cover:false,clip:'#a4Page',crop:3000,m:[['nth:#a4Page .mm-ov|0','건축주 · 소재지 · 대지면적 · 지목'],['#r-map','연속지적 현황도'],['#r-zone','용도지역 · 지구'],['#r-rate','건폐율 · 용적률 산정'],['#r-res','최대 건축면적 · 연면적'],['#r-bldWrap','건축물대장'],['#r-law','적용 법령 · 판정']]},
 {id:'s15_reference',pre:"switchTab('reference');scrollTo(0,0)",wait:900,clip:'#tab-reference',crop:1500,m:[['#refLaw','시행령 용도지역별 상한'],['#refOrd','내장 조례 51곳']]},
 {id:'s16_modal',pre:"switchTab('input');openModal()",wait:700,fixed:true,clip:'#fmlBox',m:[['nth:.fml-itab|0','이용방법'],['nth:.fml-itab|1','규모 산정'],['nth:.fml-itab|2','걸친 대지(제84조)'],['nth:.fml-itab|3','자료 · 키 · 주의']]},
 {id:'s17_modal_split',pre:"switchSec(document.querySelectorAll('.fml-itab')[2])",wait:600,fixed:true,clip:'#fmlBox',post:"closeModal()",m:[]},
 {id:'s21_road',pre:"__site(window.__FAKE);document.getElementById('roadW').value='3';recalc()",wait:900,clip:C(2),post:"document.getElementById('roadW').value='';recalc()",m:[['#lk-touch','접도 길이 · 후퇴 경고'],['#roadW','접한 도로 너비 3 m']]},
 {id:'s22_pop',pre:"(()=>{document.getElementById('mapOvl').hidden=true;mapFitSite();const f=S.around.parc[2],r=mapEl().getBoundingClientRect();parcClick(f,{clientX:r.left+r.width*0.60,clientY:r.top+r.height*0.40});})()",wait:900,clip:C(1),m:[['#mapPop','필지 작은 창 — 본건으로 · 한 대지로 추가 · 대장 보기']]},
 {id:'s23_multi_map',pre:"(async()=>{popClose();await toggleParcel(S.around.parc[2]);landApply();mapFitSite();})()",wait:1500,clip:C(1),union:C(0),crop:1500,m:[['#qMsg','추가 안내 — 한 대지 필지 수']]},
 {id:'s24_multi_land',clip:C(2),m:[['#lk-parc','필지 구성 — 한 대지 2필지'],['#ledgerArea','대장면적 = 두 필지 토지대장 면적 합'],['#lk-dim','합친 대지 폭 · 깊이 · 북쪽 경계']]},
 /* v6.1.3 키 칩 · 키 점검 창 — 키 함수만 바꿔 「저장된 것처럼」 보이게 한다(실제 키 값 없음, 결과는 예시) */
 {id:'s26_keychip',pre:"(()=>{window.__kv=vwKey;window.__kd=dgKey;vwKey=()=>'EXAMPLE';dgKey=()=>'EXAMPLE';S.keyShow=false;localStorage.removeItem(KEY_CHK);keyStat();switchTab('input');scrollTo(0,0);})()",wait:700,clip:C(0),m:[['#keyChip','🔐 키 ✓ — 두 키 저장 · 점검 통과(누르면 키 설정 다시 열기)']]},
 {id:'s27_keydlg',pre:"keyDiag([{svc:'vws',st:'ok',code:''},{svc:'ned',st:'ok',code:''},{svc:'bld',st:'ok',code:''},{svc:'lu',st:'fail',code:'30',why:'SERVICE_KEY_IS_NOT_REGISTERED_ERROR'},{svc:'law',st:'warn',code:'22',why:'LIMITED_NUMBER_OF_SERVICE_REQUESTS_EXCEEDS_ERROR — '+keyHint('22','law').t}])",wait:700,fixed:true,clip:'#keyDlg',post:"(()=>{keyDlgClose(false);vwKey=window.__kv;dgKey=window.__kd;keyStat();})()",m:[['nth:#keyDlg .row|0','✔ 통과'],['nth:#keyDlg .row|3','✖ 문제 — 코드 30 · 활용신청 안내 · 신청 페이지 링크'],['nth:#keyDlg .row|4','△ 확인 필요 — 코드 22 사용량 초과'],['#keyDlg .ft','다시 점검 · 오늘 다시 보지 않기 · 키 설정 열기']]},
 {id:'s25_lu',pre:"(async()=>{await toggleParcel(S.around.parc[2]);__site(window.__FAKE);})()",wait:1300,clip:C(4),m:[['#luUses','용도 고르기'],['button[onclick=\"luLoad()\"]','행위제한 조회']]},
 {id:'s31_a4cond',cover:false,pre:"(()=>{popClose();const g=id=>document.getElementById(id);S.site=null;S.around=null;S.unknownZones=[];S.dists=[];S.extra=[];S.bld=null;const p=[...g('sido').options].find(o=>/전북/.test(o.text));g('sido').value=p.value;onSido();const q=[...g('sgg').options].find(o=>/정읍/.test(o.text));g('sgg').value=q.value;g('ledgerArea').value='500';g('ledgerArea').dataset.auto='';S.parts=[{key:'계획관리',geom:null,area:null,src:'직접',note:''}];renderParts();recalc();switchTab('result');renderResult();if(!/조례 단서/.test(g('r-res').innerText))throw new Error('안내 줄 없음');})()",wait:900,pad:0,clip:'#r-res',m:[]},
 /* v6.1.27 지목 · 용도지구 직접 입력 · JPG 전체 저장 창 · 필지를 바꿀 때 비움 안내(가상 값만) */
 {id:'s32_jimok',pre:"(()=>{const g=id=>document.getElementById(id);switchTab('input');S.site=null;S.around=null;S.unknownZones=[];S.dists=[];S.extra=[];S.bld=null;g('sido').value='전북';onSido();g('sgg').value='익산시';g('ledgerArea').value='500';g('ledgerArea').dataset.auto='';S.parts=[{key:'자연녹지',geom:null,area:500,src:'직접',note:''}];renderParts();g('jimokIn').value='답';recalc();})()",wait:700,clip:'.field-label:has(+ #jimokIn)',union:'#jimokHint',m:[['#jimokIn','지목 28종에서 고르기'],['#jimokHint','농지 안내 — 확인 필요(금액 계산 없음)']]},
 {id:'s33_mdist',pre:"(()=>{addMDist();const i=S.dists.length-1;editMDist(i,'nm','가상경관지구');editMDist(i,'a','120');renderMDists();})()",wait:700,clip:C(3),m:[['button[onclick="addMDist()"]','＋ 용도지구 직접 추가'],['#mdistBox table','지구 종류 · 이름(선택) · 면적 · ✕ 삭제'],['#distBox','경고 — 「[직접 입력]」 표시']]},
 {id:'s34_jpg',pre:"(async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('author').value='홍길동';document.getElementById('projectName').value='익산시 시험동 근린생활시설 신축공사';switchTab('result');renderResult();await z(900);document.querySelector('.mm-btn-jpg').click();for(let i=0;i<40&&!document.querySelector('#mm-save-ov.show');i++)await z(500);document.getElementById('mm-save-all').click();for(let i=0;i<40&&document.getElementById('mm-save-all').disabled;i++)await z(300);})()",wait:600,fixed:true,clip:'.mm-sheet',post:"mmCloseSheet();switchTab('input')",m:[['.mm-sheet-note','「여러 파일 다운로드」 허용 안내'],['.mm-shot-btn','쪽별 저장 — 누른 쪽은 「저장 요청함」'],['#mm-save-all','전체 저장 → 끝나면 「↻ 전체 다시 저장」']]},
 {id:'s35_clear',pre:"(async()=>{S.dists=[];__site(window.__FAKE);const g=id=>document.getElementById(id);g('jimokIn').value='답';g('roadW').value='6';addMDist();addPart();recalc();await setSite(S.around.parc[2],'전북특별자치도 익산시 시험동 14');scrollTo(0,0);})()",wait:900,clip:C(0),m:[['#qMsg','필지를 바꿔 비운 값 안내']]},
];
(async()=>{
 const s=await server(repo,PORT);const b=await chromium.launch({args:['--lang=ko-KR']});
 const ctx=await b.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:DSF,serviceWorkers:'block',locale:'ko-KR'});await setup(ctx);
 const pg=await ctx.newPage();await MMC.init(pg);const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(FREEZE);
 await pg.goto(`http://127.0.0.1:${PORT}/index.html`);await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(2500);
 await pg.addStyleTag({content:HIDE});await pg.evaluate(HELP);await pg.evaluate(([a,b])=>{window.__FAKE=a;window.__FAKE_UNREAD=b;},[FAKE,FAKE_UNREAD]);
 const ex={};const meta={};
 for(const S of SHOTS){await MMC.set(pg,S.cover!==false);
  if(S.pre){try{await pg.evaluate(S.pre);}catch(e){errs.push(S.id+' pre '+e.message);}}
  await pg.waitForTimeout(S.wait||700);
  if(S.clip!=='viewport'&&!S.fixed){await pg.evaluate(([c,u])=>{const e=__find(c),e2=u&&__find(u);const t=Math.min(e?e.getBoundingClientRect().top:1e9,e2?e2.getBoundingClientRect().top:1e9);if(t<1e9)window.scrollTo(0,t+scrollY-40);},[S.clip,S.union||null]);await pg.waitForTimeout(500);}
  await pg.evaluate(v=>{const f=document.getElementById('fab-group');if(f)f.style.visibility=v?'':'hidden';},S.clip==='viewport');
  if(S.id==='s01_overview')ex.A=await pg.evaluate('__ex()');
  if(S.id==='s10_hold_unread')ex.U=await pg.evaluate('__ex()');
  if(S.id==='s11_hold_sum')ex.H=await pg.evaluate('__ex()');
  if(S.id==='s12_direct')ex.D=await pg.evaluate('__ex()');
  if(S.id==='s05_land')ex.L=await pg.evaluate('__lk()');
  if(S.id==='s21_road')ex.R=await pg.evaluate('__lk()');
  if(S.id==='s24_multi_land'){ex.M=await pg.evaluate('__lk()');ex.Mx=await pg.evaluate('__ex()');}
  if(S.id==='s08_bld')ex.B=await pg.evaluate('__lk()');
  if(S.id==='s14_a4page')ex.A_a4=await pg.evaluate(()=>document.getElementById('a4Page').innerText.replace(/\s+/g,' '));
  if(S.id==='s01_overview')ex.save=await pg.evaluate(()=>{try{const o=JSON.parse(localStorage.getItem('MANMIN_SITE_V1')||'null');return o&&{keys:Object.keys(o),tool:o.tool};}catch(e){return 'err';}});
  const info=await pg.evaluate(({S,VW,VH})=>{
   const abs=e=>{const r=e.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height};};
   let clip;
   if(S.clip==='viewport'){clip={x:0,y:scrollY,width:VW,height:VH};}
   else{const el=__find(S.clip);if(!el)return {err:'clip '+S.clip};const a=S.fixed?(r=>({x:r.left,y:r.top,w:r.width,h:r.height}))(el.getBoundingClientRect()):abs(el);clip={x:a.x,y:a.y,width:a.w,height:a.h};
     if(S.union){const e2=__find(S.union);if(e2){const a2=abs(e2);const x0=Math.min(clip.x,a2.x),y0=Math.min(clip.y,a2.y),x1=Math.max(clip.x+clip.width,a2.x+a2.w),y1=Math.max(clip.y+clip.height,a2.y+a2.h);clip={x:x0,y:y0,width:x1-x0,height:y1-y0};}}
     const P=12;clip={x:Math.max(0,clip.x-P),y:Math.max(0,clip.y-P),width:clip.width+2*P,height:clip.height+2*P};
     if(S.crop&&clip.height>S.crop)clip.height=S.crop;}
   const marks=[];(S.m||[]).forEach(([sel,label],i)=>{const e=__find(sel);if(!e){marks.push({n:i+1,label,miss:sel});return;}const r=e.getBoundingClientRect();const a=S.fixed?{x:r.left,y:r.top,w:r.width,h:r.height}:abs(e);
     marks.push({n:i+1,label,x:+((a.x-clip.x)/clip.width*100).toFixed(2),y:+((a.y-clip.y)/clip.height*100).toFixed(2),w:+(Math.min(a.w,clip.x+clip.width-a.x)/clip.width*100).toFixed(2),h:+(Math.min(a.h,clip.y+clip.height-a.y)/clip.height*100).toFixed(2)});});
   return {clip,marks};},{S,VW,VH});
  if(info.err){errs.push(S.id+' '+info.err);continue;}
  const c=info.clip;const cl={x:Math.max(0,c.x),y:Math.max(0,c.y),width:Math.min(c.width,VW-Math.max(0,c.x)),height:c.height};
  if(S.clip==='viewport'){await pg.screenshot({path:path.join(out,S.id+'.png'),clip:{x:0,y:0,width:VW,height:VH}});}
  else if(S.fixed){await pg.screenshot({path:path.join(out,S.id+'.png'),clip:{x:Math.max(0,c.x),y:Math.max(0,c.y),width:Math.min(c.width,VW),height:Math.min(c.height,VH-Math.max(0,c.y))}});}
  else{try{await pg.screenshot({path:path.join(out,S.id+'.png'),clip:cl,fullPage:true});}catch(e){errs.push(S.id+' shot '+JSON.stringify(cl));continue;}}
  meta[S.id]={w:Math.round(cl.width),h:Math.round(Math.min(cl.height,S.fixed?VH:1e9)),marks:info.marks};
  if(S.post){try{await pg.evaluate(S.post);}catch(e){errs.push(S.id+' post '+e.message);}await pg.waitForTimeout(400);}
 }
 // 키 값이 화면 어디에도 없는지(캡처는 키 없이 — 저장소 값 비어 있어야 함)
 ex.keys=await pg.evaluate(()=>({vw:(localStorage.getItem('MANMIN_KEY_VWORLD')||'').length,dg:(localStorage.getItem('MANMIN_KEY_DATAGO')||'').length}));
 const mctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'ko-KR'});await setup(mctx);
 const mp=await mctx.newPage();await MMC.init(mp);await mp.addInitScript(FREEZE);mp.on('pageerror',e=>errs.push('mobile '+e.message));
 await mp.goto(`http://127.0.0.1:${PORT}/index.html`);await mp.waitForTimeout(2500);
 await mp.addStyleTag({content:HIDE});await mp.evaluate(HELP);await mp.evaluate(a=>{window.__FAKE=a;},FAKE);await mp.evaluate("__site(window.__FAKE)");await mp.waitForTimeout(1000);
 await mp.evaluate(()=>{const e=document.querySelectorAll('#tab-input .card')[1];window.scrollTo(0,e.getBoundingClientRect().top+scrollY-12);});await mp.waitForTimeout(600);
 await mp.screenshot({path:path.join(out,'s18_mobile_map.png')});meta['s18_mobile_map']={w:390,h:844,marks:[]};
 await mp.evaluate(()=>{const e=document.querySelectorAll('#tab-input .card')[5];window.scrollTo(0,e.getBoundingClientRect().top+scrollY-12);});await mp.waitForTimeout(800);
 await mp.screenshot({path:path.join(out,'s19_mobile_scale.png')});meta['s19_mobile_scale']={w:390,h:844,marks:[]};
 await mp.evaluate(()=>{switchTab('result');renderResult();window.scrollTo(0,0);});await mp.waitForTimeout(1500);
 await mp.screenshot({path:path.join(out,'s20_mobile_a4.png')});meta['s20_mobile_a4']={w:390,h:844,marks:[]};
 ex.mobile=await mp.evaluate(()=>({page:document.documentElement.scrollWidth,vw:innerWidth}));
 fs.writeFileSync(path.join(out,'_marks.json'),JSON.stringify(meta,null,1));fs.writeFileSync(path.join(out,'_example.json'),JSON.stringify(ex,null,1));
 const miss=[];Object.entries(meta).forEach(([k,v])=>v.marks.forEach(m=>{if(m.miss)miss.push(k+':'+m.miss);else if(m.x<0||m.y<0||m.x+m.w>100.5||m.y+m.h>100.5||m.w<=0||m.h<=0)miss.push(k+':OUT '+m.label+' '+m.x+','+m.y+','+m.w+','+m.h);}));
 const sh=o=>o&&{mode:o.mode,hold:o.hold,why:o.holdWhy,cov:o.cov,far:o.far,ba:o.maxBA,fa:o.maxFA,k:o.kAdj,parts:o.parts,ord:o.ord};
 console.log(JSON.stringify({A:sh(ex.A),U:sh(ex.U),H:sh(ex.H),D:sh(ex.D),keys:ex.keys,mobile:ex.mobile,sizes:Object.fromEntries(Object.entries(meta).map(([k,v])=>[k,v.w+'x'+v.h])),miss,errs:errs.slice(0,15)},null,1));
 await b.close();s.close();
})();
