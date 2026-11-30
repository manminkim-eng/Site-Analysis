(()=>{S.parts=[];
const lon=126.957, lat=35.948, mx=1/(111320*Math.cos(lat*Math.PI/180)), my=1/110990;
const R=(x0,y0,x1,y1)=>[[ [lon+x0*mx,lat+y0*my],[lon+x1*mx,lat+y0*my],[lon+x1*mx,lat+y1*my],[lon+x0*mx,lat+y1*my],[lon+x0*mx,lat+y0*my] ]];
const F=(g,p)=>({type:'Feature',geometry:{type:'Polygon',coordinates:g},properties:p});
const site=F(R(0,0,30,20),{pnu:'4514010100100120003',addr:'전북특별자치도 익산시 시험동 12-3',jibun:'12-3대',jiga:'352000',gosi_year:'2026',gosi_month:'1'});
const A={box:[lon-0.01,lat-0.01,lon+0.01,lat+0.01],parc:[site,F(R(0,-8,30,0),{pnu:'4514010100100130000',jibun:'13도',addr:''}),F(R(30,0,55,20),{pnu:'4514010100100140000',jibun:'14대',addr:''}),F(R(-25,0,0,20),{pnu:'4514010100100110000',jibun:'11전',addr:''})],
 bldg:[F(R(4,4,18,14),{buld_nm:'시험동',gro_flo_co:'2',und_flo_co:'0'}),F(R(34,4,50,16),{buld_nm:'',gro_flo_co:'3'})],
 zone:[F(R(-100,-100,22,100),{uname:'제2종일반주거지역'}),F(R(22,-100,200,100),{uname:'자연녹지지역'})],
 plan:[],upr:[F(R(-100,-8,200,1),{dgm_nm:'소로2류'})],dist:[F(R(-100,10,200,100),{uname:'경관지구'})]};
A.dist[0]._dn='경관지구';
[].concat(A.parc,A.bldg,A.plan,A.upr,A.zone,A.dist).forEach(f=>{ f._n=polysOf(f.geometry).map(p=>p.map(r=>r.map(q=>merc(q[0],q[1])))); });
S.around=A; S.fails=[];
const p=site.properties; const ep=epsgOf(lon); const pxy=toXY(site.geometry,ep.lon0);
S.site={f:site,pnu:p.pnu,addr:p.addr,jibun:jibunNo(p),jimok:jimokOf(p),jiga:+p.jiga,gosi:'2026-01',lon:lon,lat:lat,epsg:ep.code,lon0:ep.lon0,polysXY:pxy,ringsXY:[].concat(...pxy),area:polyAreaXY(pxy)};
document.getElementById('sido').value='전북'; fillSgg(); document.getElementById('sgg').value='익산시';
document.getElementById('ledgerArea').value='605'; mapFitSite(); analyse();})()
