/* TURON MUSEUM — kutubxonasiz WebGL2 virtual zal. Eksponatlar arxivdagi mahalliy rasmlar. */
(function(){
"use strict";
/* Zallar davrlar bo'yicha. L = arxivdagi mahalliy rasm, C = Wikimedia Commons, M = Metropolitan muzeyi */
const L=(f,note,o)=>Object.assign({f,note},o), C=(file,t,d,note,s)=>({file,t,d,note,s}), M=(id,t,d,note,img)=>({met:id,t,d,note,img});
const HALLS=[
 {name:"Qadimgi davr",wall:[.30,.14,.10],items:[
  C("Koi-Krylgan-Kala.jpg","Qo‘yqirilganqal’a","Qadimgi davr","Xorazmdagi qadimgi qal’a yodgorligi.","Xorazm"),
  C("Toprak Kala (Khorezm, Ouzbékistan) (5609441904).jpg","Tuproqqal’a xarobalari","Qadimgi davr","Yodgorlikning bizning davrimizda olingan surati.","Xorazm"),
  C("Termez Dalvarzin Tepe 1st-3rd cent CE Head of a Prince.jpg","Dalvarzintepa shahzodasi boshi","I–III asrlar","Dalvarzintepadan topilgan shahzoda haykalining boshi.","Surxondaryo"),
  C("Dalverzin Tepe, Head.jpg","Dalvarzintepa haykal boshi","Qadimgi davr","Dalvarzintepadan topilgan haykal boshi.","Surxondaryo")]},
 {name:"Ilk o‘rta asrlar, VI–VIII asrlar",wall:[.34,.22,.10],items:[
  C("Ambassadors from Chaganian (central figure, inscription of the neck), and Chach (modern Tashkent) to king Varkhuman of Samarkand. 648-651 CE, Afrasiyab Museum, Samarkand, Uzbekistan.jpg","Chag‘oniyon va Choch elchilari","648–651","So‘g‘d hukmdori Varxuman huzuridagi elchilar tasviri.","Afrosiyob muzeyi, Samarqand"),
  C("Tang Dynasty emissaries at the court of Varkhuman in Samarkand carrying silk and a string of silkworm cocoons, 648-651 CE, Afrasiyab murals, Samarkand.jpg","Xitoy elchilari","648–651","Varxuman saroyiga ipak va pilla olib kelgan elchilar.","Afrosiyob devoriy surati"),
  C("Turkish officers during a audience with king Varkhuman of Samarkand. 648-651 CE, Afrasiyab, Samarkand.jpg","Turk amaldorlari","648–651","Varxuman qabulidagi turk amaldorlari tasviri.","Afrosiyob devoriy surati"),
  C("Afrasiab - details from The Ambassadors' Painting 3 - great procession.JPG","Katta yurish","648–651","Tantanali yurish parchasi.","Afrosiyob devoriy surati"),
  C("Delegate from Chaganian in the Afrasiab murals 650 CE.jpg","Chag‘oniyon elchisi","648–651","Chag‘oniyondan kelgan elchi tasviri.","Afrosiyob devoriy surati"),
  C("Turkish dignitaries visiting king Varkhuman, One of them is labeled as coming from Argi, Karashahr in modern Xinjiang. 7th century CE.jpg","Turkiy a’yonlar","VII asr","Varxuman huzuriga kelgan turkiy a’yonlar.","Afrosiyob devoriy surati"),
  C("Balalyk Tepe painting, 1st half of 7th century CE.jpg","Bololiktepa devoriy surati","VII asrning birinchi yarmi","Bololiktepa saroyidagi devoriy surat.","Surxondaryo"),
  C("Balalyk Tepe festivities.jpg","Bololiktepa bazmi","VII asr","Bazm manzarasi tasvirlangan devoriy surat.","Surxondaryo"),
  C("Balalyk Tepe mural detail.jpg","Bololiktepa surati parchasi","VII asr","Devoriy suratning yaqindan ko‘rinishi.","Surxondaryo"),
  C("Balalyk Tepe, National Termez Archaeological Museum in Uzbekistan.jpg","Bololiktepa, Termiz muzeyida","VII asr","Termiz arxeologiya muzeyidagi Bololiktepa namunasi.","Termiz arxeologiya muzeyi"),
  C("Wall Paintings in the Palace at Varakhsha.jpg","Varaxsha saroyi devoriy surati","VII–VIII asrlar","Buxoro yaqinidagi Varaxsha saroyidan devoriy surat.","Buxoro"),
  C("Fregio rosso, palazzo di varakhsha, camera 11, pareti sud ed est (parz), VII-VIII sec, 01.JPG","Varaxshaning qizil zali","VII–VIII asrlar","Saroy devorining qizil fonli bezagi.","Buxoro")]},
 {name:"Somoniylar davri, X–XI asrlar",wall:[.10,.28,.18],items:[
  M("449711","Arabcha yozuvli kosa","X asr oxiri – XI asr","Samarqandda yasalgan deb taxmin qilinadi, Nishopurda qazib olingan. Nyu-Yorkda saqlanadi.","https://collectionapi.metmuseum.org/api/collection/v1/iiif/449711/898835/main-image"),
  M("449721","Yozuvli kosa","X asr","Nishopur yoki Samarqandda yasalgan, Nishopurda qazib olingan. Nyu-Yorkda saqlanadi.","https://collectionapi.metmuseum.org/api/collection/v1/iiif/449721/906126/main-image")]},
 {name:"Temuriylar va Boburiylar, XV–XVI asrlar",wall:[.08,.30,.28],items:[
  C("Ulugh Beg, Timurid painting 1425-50.jpg","Ulug‘bek tasviri","1425–1450","Temuriylar davri rassomligida Ulug‘bek.","Temuriylar miniatyurasi"),
  M("451958","Bobur va Sulton Ali Mirzo uchrashuvi","taxm. 1590","«Boburnoma»dan varaq: Samarqand yaqinidagi uchrashuv. Nyu-Yorkda saqlanadi."),
  M("451959","Bobur mehmon qabul qilmoqda","taxm. 1590","«Boburnoma»dan varaq. Nyu-Yorkda saqlanadi."),
  M("458378","Hindistonning uch daraxti","XVI asr oxiri","«Boburnoma»dan varaq. Nyu-Yorkda saqlanadi."),
  L("boburnoma-w596","«Boburnoma» qo‘lyozmasining charm muqovasi. AQShdagi Uolters muzeyida.")]},
 {name:"XIX asr Turkistoni",wall:[.40,.15,.13],items:[
  C("Двери Тимура (Тамерлана).jpg","Temur eshiklari","1871–1872","Rus rassomi V. Vereshchaginning asari.","V. Vereshchagin"),
  C("Нищие в Самарканде.jpg","Samarqanddagi gadolar","XIX asr","V. Vereshchaginning Samarqand mavzusidagi asari.","V. Vereshchagin"),
  C("У дверей мечети.jpg","Masjid eshigi oldida","XIX asr","V. Vereshchaginning asari.","V. Vereshchagin"),
  L("mis-furush","Mis ko‘za va laganlar osilgan do‘konlar."),
  L("yogoch-idishlar","Yog‘och idishlar, elaklar va arqonlar rastasi."),
  L("xarita-markaziy-osiyo","Markaziy Osiyoning eski bosma xaritasi."),
  L("xarita-etnografik","Osiyo Rossiyasining etnografik xaritasi.")]},
 {name:"XX asr boshi rangli suratlarda",wall:[.12,.22,.42],items:[
  C("Alim Khan (1880–1944), Emir of Bukhara, photographed by S.M. Prokudin-Gorskiy in 1911.jpg","Buxoro amiri Olimxon","1911","Prokudin-Gorskiy olgan rangli surat.","AQSh Kongressi kutubxonasi to‘plami"),
  L("shohi-zinda","Ravoq ostida o‘tirgan uch kishi, atrofida koshinli devorlar."),
  L("sherdor","Qovurg‘ali gumbaz va koshin naqshli minora yaqindan."),
  L("gazlama-sotuvchisi","Do‘konida matolar orasida o‘tirgan savdogar."),
  L("talabalar","Hovlida to‘planib o‘tirgan talabalar."),
  L("qovun-sotuvchisi","Qovunlar terilgan rasta va sotuvchi."),
  L("keksa-kishi","Keksa kishining to‘liq bo‘yli portreti.")]}
];
/* Tashqi manbalardan olingan suratlarning saytdagi nusxalari (arxiv-rasm/tashqi) */
const LOCAL={"wm:Tang Dynasty emissaries at the court of Varkhuman in Samarkand carrying silk and a string of silkworm cocoons, 648-651 CE, Afrasiyab murals, Samarkand.jpg": "/arxiv-rasm/tashqi/tang-dynasty-emissaries-at-the-court-of-varkhuman.webp", "wm:Turkish dignitaries visiting king Varkhuman, One of them is labeled as coming from Argi, Karashahr in modern Xinjiang. 7th century CE.jpg": "/arxiv-rasm/tashqi/turkish-dignitaries-visiting-king-varkhuman-one-of.webp", "met:449711": "/arxiv-rasm/tashqi/met-449711.webp", "met:449721": "/arxiv-rasm/tashqi/met-449721.webp", "met:451958": "/arxiv-rasm/tashqi/met-451958.webp", "met:451959": "/arxiv-rasm/tashqi/met-451959.webp", "met:458378": "/arxiv-rasm/tashqi/met-458378.webp", "wm:Koi-Krylgan-Kala.jpg": "/arxiv-rasm/tashqi/koi-krylgan-kala.webp", "wm:Toprak Kala (Khorezm, Ouzbékistan) (5609441904).jpg": "/arxiv-rasm/tashqi/toprak-kala-khorezm-ouzb-kistan-5609441904.webp", "wm:Termez Dalvarzin Tepe 1st-3rd cent CE Head of a Prince.jpg": "/arxiv-rasm/tashqi/termez-dalvarzin-tepe-1st-3rd-cent-ce-head-of-a-pr.webp", "wm:Ambassadors from Chaganian (central figure, inscription of the neck), and Chach (modern Tashkent) to king Varkhuman of Samarkand. 648-651 CE, Afrasiyab Museum, Samarkand, Uzbekistan.jpg": "/arxiv-rasm/tashqi/ambassadors-from-chaganian-central-figure-inscript.webp", "wm:Turkish officers during a audience with king Varkhuman of Samarkand. 648-651 CE, Afrasiyab, Samarkand.jpg": "/arxiv-rasm/tashqi/turkish-officers-during-a-audience-with-king-varkh.webp", "wm:Afrasiab - details from The Ambassadors' Painting 3 - great procession.JPG": "/arxiv-rasm/tashqi/afrasiab-details-from-the-ambassadors-painting-3-g.webp", "wm:Delegate from Chaganian in the Afrasiab murals 650 CE.jpg": "/arxiv-rasm/tashqi/delegate-from-chaganian-in-the-afrasiab-murals-650.webp", "wm:Balalyk Tepe festivities.jpg": "/arxiv-rasm/tashqi/balalyk-tepe-festivities.webp", "wm:Fregio rosso, palazzo di varakhsha, camera 11, pareti sud ed est (parz), VII-VIII sec, 01.JPG": "/arxiv-rasm/tashqi/fregio-rosso-palazzo-di-varakhsha-camera-11-pareti.webp", "wm:Ulugh Beg, Timurid painting 1425-50.jpg": "/arxiv-rasm/tashqi/ulugh-beg-timurid-painting-1425-50.webp", "wm:Двери Тимура (Тамерлана).jpg": "/arxiv-rasm/tashqi/wm-c100392794.webp", "wm:Alim Khan (1880–1944), Emir of Bukhara, photographed by S.M. Prokudin-Gorskiy in 1911.jpg": "/arxiv-rasm/tashqi/alim-khan-1880-1944-emir-of-bukhara-photographed-b.webp", "wm:1860 Carte d'Asie Occidentale. Turquie D'Asie, Arabie, Perse, Turkestan, Afghanistan & Beloutchistan.jpg": "/arxiv-rasm/tashqi/1860-carte-d-asie-occidentale-turquie-d-asie-arabi.webp", "wm:BE-Russian-Turkestan-map.jpg": "/arxiv-rasm/tashqi/be-russian-turkestan-map.webp", "wm:MAP OF TURKESTAN, SHOWING ROUTE OF TRANS-CASPIAN RAILWAY.jpg": "/arxiv-rasm/tashqi/map-of-turkestan-showing-route-of-trans-caspian-ra.webp", "wm:Dalverzin Tepe, Head.jpg": "/arxiv-rasm/tashqi/dalverzin-tepe-head.webp", "wm:Balalyk Tepe painting, 1st half of 7th century CE.jpg": "/arxiv-rasm/tashqi/balalyk-tepe-painting-1st-half-of-7th-century-ce.webp", "wm:Balalyk Tepe mural detail.jpg": "/arxiv-rasm/tashqi/balalyk-tepe-mural-detail.webp", "wm:Balalyk Tepe, National Termez Archaeological Museum in Uzbekistan.jpg": "/arxiv-rasm/tashqi/balalyk-tepe-national-termez-archaeological-museum.webp", "wm:Wall Paintings in the Palace at Varakhsha.jpg": "/arxiv-rasm/tashqi/wall-paintings-in-the-palace-at-varakhsha.webp", "wm:Нищие в Самарканде.jpg": "/arxiv-rasm/tashqi/wm-13817e196b.webp", "wm:У дверей мечети.jpg": "/arxiv-rasm/tashqi/wm-8b2d19b22b.webp", "wm:1889 map of Central Asia, Comprising Turkestan, Afghanistan. Beluchistan, & N.W. India.jpg": "/arxiv-rasm/tashqi/1889-map-of-central-asia-comprising-turkestan-afgh.webp"};
/* Rasmi saytda saqlangan eksponatlar oldinda; tashqi manbadan yuklanadiganlar muzey oxirida */
{ const loc=x=>!!(x.f||LOCAL[x.file?"wm:"+x.file:"met:"+x.met]), near=HALLS.map(h=>({...h,items:h.items.filter(loc)})).filter(h=>h.items.length),
    far=HALLS.map(h=>({...h,name:h.name+": tashqi manbalar",far:true,items:h.items.filter(x=>!loc(x))})).filter(h=>h.items.length);
  HALLS.splice(0,HALLS.length,...near,...far); }
const EX=[], met=id=>"https://www.metmuseum.org/art/collection/search/"+id;
HALLS.forEach((h,hi)=>h.items.forEach(x=>{
  if(x.f){ const a=(window.ARXIV||[]).find(y=>y.img&&y.img.includes("/"+x.f+"."));
    if(a) EX.push({hall:hi,note:x.note,src:a.img,t:a.t,d:a.d,s:a.s,h:a.h,u:a.u}); }
  else if(x.met){ const lm=LOCAL["met:"+x.met]; EX.push({hall:hi,note:x.note,t:x.t,d:x.d,s:"Metropolitan muzeyi, Nyu-York",h:"Ochiq mulk (Public Domain)",u:met(x.met),src:lm||x.img||"",met:x.met,remote:!lm}); }
  else { const n=encodeURIComponent(x.file), lw=LOCAL["wm:"+x.file]; EX.push({hall:hi,note:x.note,t:x.t,d:x.d,s:x.s+", Wikimedia Commons",h:"Foydalanish shartini fayl sahifasida tekshiring",
    src:lw||"https://commons.wikimedia.org/wiki/Special:FilePath/"+n+"?width=1024",u:"https://commons.wikimedia.org/wiki/File:"+n,remote:!lw}); }
}));
const $=id=>document.getElementById(id);

/* ---------- katalog (WebGL bo'lmasa ham ishlaydi) ---------- */
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
$("cat").innerHTML=HALLS.map((h,hi)=>'<section><h3>'+esc(h.name)+'</h3><ul>'+EX.map((e,i)=>e.hall!==hi?"":
  '<li><button type="button" data-ex="'+i+'"><img '+(e.src?'src="'+e.src+'" ':'')+'alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'"><span>'+esc(e.t)+'</span></button></li>').join("")+'</ul></section>').join("");
let cur=-1, go=()=>{};
function card(i){ const e=EX[i]; cur=i;
  $("c-title").textContent=e?e.t:"Muzeyga xush kelibsiz";
  $("c-meta").textContent=e?[e.d,e.s].filter(Boolean).join(", "):EX.length+" ta eksponat, "+HALLS.length+" ta bo‘lim";
  $("c-note").textContent=e?e.note:"Suratni bosing yoki ekskursiyani boshlang. Zalda sudrab atrofga qarang, tugmalar bilan yuring.";
  $("c-lic").textContent=e?e.h:""; $("c-link").hidden=!e; if(e) $("c-link").href=e.u; }
card(-1);
document.addEventListener("click",ev=>{ const b=ev.target.closest("[data-ex]"); if(!b) return; const i=+b.dataset.ex; card(i); go(i); $("stage").scrollIntoView({block:"start"}); });

const cv=$("cv"), gl=cv.getContext("webgl2",{antialias:true});
if(!gl){ $("err").hidden=false; $("stage").hidden=true; return; }

/* ---------- teksturalar ---------- */
function mkTex(src,repeat){ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  if(!repeat){ gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); }
  return t; }
function draw2d(w,h,fn,repeat){ const c=document.createElement("canvas"); c.width=w;c.height=h; fn(c.getContext("2d"),w,h); return mkTex(c,repeat); }
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const noise=(g,w,h,base,n,a)=>{ g.fillStyle=base; g.fillRect(0,0,w,h); for(let i=0;i<n;i++){ g.fillStyle="rgba("+(rnd()>.5?"255,255,255":"0,0,0")+","+a+")"; g.fillRect(rnd()*w,rnd()*h,2,2); } };
const T={
  plain: draw2d(4,4,g=>{g.fillStyle="#fff";g.fillRect(0,0,4,4)},true),
  wall: draw2d(256,256,(g,w,h)=>noise(g,w,h,"#e8e8e8",5000,.05),true),
  floor: draw2d(256,256,(g)=>{ for(let y=0;y<256;y+=32) for(let x=-64;x<256;x+=128){ const o=(y/32%2)*64, v=rnd()*26; g.fillStyle="rgb("+(132+v)+","+(92+v*.7)+","+(58+v*.4)+")"; g.fillRect(x+o,y,127,31); } },true),
  tile: draw2d(256,256,(g)=>{ g.fillStyle="#173264"; g.fillRect(0,0,256,256); g.fillStyle="#2b8f97"; for(let x=0;x<=256;x+=64) for(let y=0;y<=256;y+=64){ for(const a of [0,Math.PI/4]){ g.save(); g.translate(x,y); g.rotate(a); g.fillRect(-18,-18,36,36); g.restore(); } } g.strokeStyle="#d9c48f"; g.lineWidth=3; for(let i=-256;i<512;i+=64){ g.beginPath(); g.moveTo(i,0); g.lineTo(i+256,256); g.moveTo(i,0); g.lineTo(i-256,256); g.stroke(); } },true)
};

/* ---------- geometriya ---------- */
const parts=new Map();
function push(tex,col,glow,verts){ const k=tex+"|"+col+"|"+glow; let p=parts.get(k); if(!p){ p={tex,col,glow,v:[]}; parts.set(k,p); } p.v.push(...verts); }
function quad(tex,col,a,b,c,d,uv,glow=0){ const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]; const l=Math.hypot(...n)||1; n=n.map(x=>x/l);
  const t=uv||[[0,1],[1,1],[1,0],[0,0]], P=[a,b,c,d];
  push(tex,col,glow,[0,1,2,0,2,3].flatMap(i=>[...P[i],...n,...t[i]])); }
const planar=(P,f)=>P.map(f);
function box(tex,col,x0,y0,z0,x1,y1,z1,glow=0){ const F=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]];
  F.forEach(f=>quad(tex,col,f[0],f[1],f[2],f[3],null,glow)); }
const W=5, H=6, GOLD=[.78,.6,.28], CREAM=[.93,.9,.82];
const archY=x=>{ const t=Math.min(1,Math.abs(x)/2.1); return 2.7+2.1*(Math.pow(1-t*t,.62)*.82+(1-t)*.18); };
function archWall(z,col){ for(const [dz,dir] of [[.3,1],[-.3,-1]]){ const zz=z+dz;
    const Q=(a,b,c,d)=>{ const pts=dir>0?[a,b,c,d]:[b,a,d,c]; quad("wall",col,...pts.map(p=>[p[0],p[1],zz]),pts.map(p=>[p[0]/3,p[1]/3])); };
    Q([-W,0],[-2.1,0],[-2.1,H],[-W,H]); Q([2.1,0],[W,0],[W,H],[2.1,H]);
    for(let i=0;i<28;i++){ const a=-2.1+4.2*i/28,b=-2.1+4.2*(i+1)/28; Q([a,archY(a)],[b,archY(b)],[b,H],[a,H]); }
    for(let i=0;i<28;i++){ const a=-2.1+4.2*i/28,b=-2.1+4.2*(i+1)/28, e=z+dir*.31; const A=[a,archY(a),e],B=[b,archY(b),e],C=[b,archY(b)+.28,e],D=[a,archY(a)+.28,e]; const p=dir>0?[A,B,C,D]:[B,A,D,C]; quad("tile",[1,1,1],...p,planar(p,q=>[q[0],q[1]]),.25); }
    for(const x of [-2.38,2.1]) box("tile",[1,1,1],x,0,z+dir*.3-.03,x+.28,2.75,z+dir*.3+.03,.25); }
  for(let i=0;i<28;i++){ const a=-2.1+4.2*i/28,b=-2.1+4.2*(i+1)/28; quad("wall",CREAM,[a,archY(a),z-.3],[b,archY(b),z-.3],[b,archY(b),z+.3],[a,archY(a),z+.3]); }
  quad("wall",CREAM,[-2.1,0,z+.3],[-2.1,0,z-.3],[-2.1,2.7,z-.3],[-2.1,2.7,z+.3]); quad("wall",CREAM,[2.1,0,z-.3],[2.1,0,z+.3],[2.1,2.7,z+.3],[2.1,2.7,z-.3]); }

/* ---------- zal rejasi ---------- */
const lamps=[], arches=[], START=3; let z=START-1;
function plaque(name,z){ const t=draw2d(1024,128,(g)=>{ g.fillStyle="#0f1f3f"; g.fillRect(0,0,1024,128); g.strokeStyle="#c9a455"; g.lineWidth=6; g.strokeRect(6,6,1012,116); g.fillStyle="#f3ecd9"; g.font="600 60px Alegreya, Georgia, serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(name,512,68,970); });
  const k="pl"+z; T[k]=t; quad(k,[1,1,1],[-2.4,5.22,z],[2.4,5.22,z],[2.4,5.82,z],[-2.4,5.82,z],null,.85); }
HALLS.forEach((h,hi)=>{
  const list=EX.filter(e=>e.hall===hi), z0=z, len=Math.max(2,Math.ceil(list.length/2))*4.6+1.4, z1=z0-len; h.z0=z0;
  for(const s of [-1,1]){ const x=s*W, a=s<0?[x,0,z0]:[x,0,z1], b=s<0?[x,0,z1]:[x,0,z0];
    quad("wall",h.wall,a,b,[b[0],H,b[2]],[a[0],H,a[2]],[[0,0],[len/3,0],[len/3,2],[0,2]]);
    box("plain",CREAM,Math.min(x,x-s*.08),0,z1,Math.max(x,x-s*.08),.22,z0); box("plain",GOLD,Math.min(x,x-s*.1),H-.55,z1,Math.max(x,x-s*.1),H-.45,z0); }
  quad("floor",[1,1,1],[-W,0,z0],[W,0,z0],[W,0,z1],[-W,0,z1],[[0,0],[3,0],[3,len/3.3],[0,len/3.3]]);
  quad("wall",[.82,.8,.74],[-W,H,z1],[W,H,z1],[W,H,z0],[-W,H,z0]);
  quad("plain",[1,.97,.9],[-1.1,H-.01,z1+1],[1.1,H-.01,z1+1],[1.1,H-.01,z0-1],[-1.1,H-.01,z0-1],null,.95);
  plaque(h.name,hi?z0+.02:z0-7.5); /* keyingi bo‘limlar nomi ravoq ustida */
  list.forEach((e,i)=>{ e.side=i%2?1:-1; e.z=z0-3.2-Math.floor(i/2)*4.6; });
  if(list.length>2) box("wall",[.45,.3,.18],-.55,0,z0-len/2-1.1,.55,.5,z0-len/2+1.1);
  z=z1; if(hi<HALLS.length-1){ archWall(z-.3,h.wall); arches.push(z-.3); z-=.6; }
});
const END=z;
quad("wall",HALLS[HALLS.length-1].wall,[-W,0,END],[W,0,END],[W,H,END],[-W,H,END],[[0,0],[3,0],[3,2],[0,2]]);
quad("wall",HALLS[0].wall,[W,0,START+2],[-W,0,START+2],[-W,H,START+2],[W,H,START+2],[[0,0],[3,0],[3,2],[0,2]]);
quad("floor",[1,1,1],[-W,0,START+2],[W,0,START+2],[W,0,START-1],[-W,0,START-1],[[0,0],[3,0],[3,1],[0,1]]);
quad("wall",[.82,.8,.74],[-W,H,START-1],[W,H,START-1],[W,H,START+2],[-W,H,START+2]);

/* suratlar */
let left=EX.length;
/* 4:3 ramka ichiga rasmni cho'zmasdan joylaydi; rasm yo'q bo'lsa yozuv */
function framed(img,msg){ const c=document.createElement("canvas"); c.width=1024; c.height=768; const g=c.getContext("2d"); g.fillStyle="#e9e2cf"; g.fillRect(0,0,1024,768);
  if(img){ const k=Math.min(1024/img.width,768/img.height), w=img.width*k, h=img.height*k; g.drawImage(img,(1024-w)/2,(768-h)/2,w,h); }
  else { g.fillStyle="#3b3540"; g.font="600 44px Georgia, serif"; g.textAlign="center"; g.fillText(msg,512,390,940); }
  return c; }
function hang(e,i,source,a){ let w=3.2,h=w/a; if(h>2.7){h=2.7;w=h*a;} e.pw=w;e.ph=h;
    const s=e.side, x=s*(W-.09), cy=2.45; const k="ex"+i; T[k]=mkTex(source,false);
    const q=(dx,hw,hh,tex,col,glow)=>{ const X=x-s*dx; quad(tex,col,[X,cy-hh,e.z-s*hw],[X,cy-hh,e.z+s*hw],[X,cy+hh,e.z+s*hw],[X,cy+hh,e.z-s*hw],null,glow); };
    const bx=(y0,y1,z0,z1,col,d)=>box("plain",col,Math.min(s*W,s*(W-d)),y0,z0,Math.max(s*W,s*(W-d)),y1,z1);
    const m=.14,f=.13,ow=w/2+m,oh=h/2+m;
    q(-.02,ow,oh,"plain",CREAM,0); q(.01,w/2,h/2,k,[1,1,1],.18);
    bx(cy+oh,cy+oh+f,e.z-ow-f,e.z+ow+f,GOLD,.2); bx(cy-oh-f,cy-oh,e.z-ow-f,e.z+ow+f,GOLD,.2); bx(cy-oh,cy+oh,e.z-ow-f,e.z-ow,GOLD,.2); bx(cy-oh,cy+oh,e.z+ow,e.z+ow+f,GOLD,.2);
    bx(cy-oh-.55,cy-oh-.33,e.z-.35,e.z+.35,[.86,.72,.42],.11);
    lamps[i]=[s*(W-1.7),5.4,e.z]; }
EX.forEach((e,i)=>{ const img=new Image();
  if(e.remote){ hang(e,i,framed(null,"Surat yuklanmoqda…"),4/3); done();
    const swap=c=>{ const t=mkTex(c,false), old=T["ex"+i]; T["ex"+i]=t; gl.deleteTexture(old); draw(); };
    const fail=()=>swap(framed(null,"Surat bu yerda ochilmadi. Manbada ko‘ring."));
    img.crossOrigin="anonymous"; img.onload=()=>swap(framed(img)); img.onerror=fail;
    if(e.src) img.src=e.src;
    else fetch("https://collectionapi.metmuseum.org/public/collection/v1/objects/"+e.met).then(r=>r.json()).then(j=>{ if(!j.primaryImageSmall) return fail();
      img.src=e.src=j.primaryImageSmall; const c=document.querySelector('#cat [data-ex="'+i+'"] img'); if(c){ c.style.visibility=""; c.src=e.src; } }).catch(fail);
    return; }
  img.onload=()=>{ hang(e,i,img,img.width/img.height); done(); }; img.onerror=()=>{ lamps[i]=[0,-99,0]; done(); }; img.src=e.src; });
function done(){ if(--left) return; upload(); draw(); }

/* ---------- WebGL ---------- */
function sh(t,src){ const s=gl.createShader(t); gl.shaderSource(s,"#version 300 es\nprecision highp float;\n"+src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; }
const NL=12, pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 u; uniform mat4 vp; out vec3 P,Nn; out vec2 U; void main(){P=p;Nn=n;U=u;gl_Position=vp*vec4(p,1.);}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`in vec3 P,Nn; in vec2 U; uniform sampler2D t; uniform vec3 col,eye; uniform float glow; uniform vec3 lamp[${NL}]; out vec4 o;
void main(){ vec3 n=normalize(Nn); if(dot(n,eye-P)<0.) n=-n; vec3 base=texture(t,U).rgb*col;
float l=0.; for(int i=0;i<${NL};i++){ vec3 d=lamp[i]-P; float r=length(d); if(r>8.) continue; vec3 L=d/r; vec3 axis=normalize(vec3(-sign(lamp[i].x)*.5,.87,0.));
 float cone=smoothstep(.72,.97,dot(L,axis)); l+=max(dot(n,L),0.)*cone*10./(1.+r*r); }
float amb=.5+.16*n.y+.08*abs(n.x);
vec3 c=base*(amb*vec3(.95,.95,1.)+l*vec3(1.,.9,.72)); c=mix(c,base,glow);
float fog=clamp((length(eye-P)-14.)/34.,0.,.75); o=vec4(mix(c,vec3(.04,.05,.09),fog),1.); }`));
gl.linkProgram(pr); gl.useProgram(pr);
const U=n=>gl.getUniformLocation(pr,n), uVp=U("vp"), uCol=U("col"), uGlow=U("glow"), uEye=U("eye"), uLamp=U("lamp");
let meshes=[];
function upload(){ meshes=[...parts.values()].map(p=>{ const vao=gl.createVertexArray(); gl.bindVertexArray(vao); const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(p.v),gl.STATIC_DRAW);
    [[3,0],[3,12],[2,24]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o)}); return {vao,n:p.v.length/8,tex:p.tex,col:p.col,glow:p.glow}; });
  }
const FOV=1.05, cam={x:0,z:START+1,yaw:0,pitch:0};
let queued=false, path=null, tour=false, timer=0;
function draw(){ if(!queued){ queued=true; requestAnimationFrame(render); } }
function mats(){ const a=cv.clientWidth/cv.clientHeight, f=1/Math.tan((a<1?1.25:FOV)/2), n=.1,far=220;
  const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
  const fw=[sy*cp,sp,-cy*cp], r=[cy,0,sy], up=[-sy*sp,cp,cy*sp], e=[cam.x,2.3,cam.z], d=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
  const V=[r[0],up[0],-fw[0],0, r[1],up[1],-fw[1],0, r[2],up[2],-fw[2],0, -d(r,e),-d(up,e),d(fw,e),1];
  const Pm=[f/a,0,0,0, 0,f,0,0, 0,0,(far+n)/(n-far),-1, 0,0,2*far*n/(n-far),0];
  const o=Array(16); for(let c=0;c<4;c++) for(let k=0;k<4;k++) o[c*4+k]=Pm[k]*V[c*4]+Pm[4+k]*V[c*4+1]+Pm[8+k]*V[c*4+2]+Pm[12+k]*V[c*4+3];
  return {vp:o,eye:e,fw,r,up,f,a}; }
function render(now){ queued=false;
  if(path){ if(!path.t0) path.t0=now; const k=Math.min(1,(now-path.t0)/path.ms), n=path.pts.length-1, s=Math.min(n-1,Math.floor(k*n)), u=k*n-s, q=u*u*(3-2*u), A=path.pts[s], B=path.pts[s+1];
    for(const key of ["x","z","yaw","pitch"]) cam[key]=A[key]+(B[key]-A[key])*q;
    if(k>=1){ path=null; if(tour) timer=setTimeout(()=>step(1),6000); } }
  const dpr=Math.min(2,devicePixelRatio||1), w=cv.clientWidth*dpr|0, h=cv.clientHeight*dpr|0; if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const m=mats(); gl.viewport(0,0,w,h); gl.enable(gl.DEPTH_TEST); gl.clearColor(.04,.05,.09,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const near=lamps.filter(Boolean).sort((a,b)=>Math.abs(a[2]-m.eye[2])-Math.abs(b[2]-m.eye[2])).slice(0,NL); while(near.length<NL) near.push([0,-99,0]);
  gl.uniform3fv(uLamp,new Float32Array(near.flat()));
  gl.uniformMatrix4fv(uVp,false,m.vp); gl.uniform3fv(uEye,m.eye);
  for(const p of meshes){ gl.bindTexture(gl.TEXTURE_2D,T[p.tex]); gl.uniform3fv(uCol,p.col); gl.uniform1f(uGlow,p.glow); gl.bindVertexArray(p.vao); gl.drawArrays(gl.TRIANGLES,0,p.n); }
  if(path) draw(); }
const turn=(from,to)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from));
go=function(i){ const e=EX[i]; if(!e||!e.pw) return; clearTimeout(timer);
  const a=cv.clientWidth/cv.clientHeight, t=Math.tan((a<1?1.25:FOV)/2), dist=Math.min(8.6,Math.max((e.ph+1)/(2*t),(e.pw+.7)/(2*t*a)));
  const to={x:e.side*(W-dist),z:e.z,yaw:turn(cam.yaw,e.side*Math.PI/2),pitch:0}, from={...cam};
  const crosses=arches.some(az=>(from.z-az)*(to.z-az)<0);
  const pts=crosses?[from,{x:0,z:from.z,yaw:turn(from.yaw,0),pitch:0},{x:0,z:to.z,yaw:turn(from.yaw,0),pitch:0},to]:[from,to];
  if(crosses) to.yaw=turn(pts[2].yaw,e.side*Math.PI/2);
  path={pts,ms:matchMedia("(prefers-reduced-motion: reduce)").matches?1:crosses?3200:1500}; draw(); };
function setTour(on){ tour=on; clearTimeout(timer); $("tour").textContent=on?"Ekskursiyani to‘xtatish":"Ekskursiyani boshlash"; }
function step(d){ const i=((cur<0?(d>0?-1:0):cur)+d+EX.length)%EX.length; card(i); go(i); }
$("tour").addEventListener("click",()=>{ setTour(!tour); if(tour) step(1); });
$("cat").addEventListener("click",()=>setTour(false),true);
$("next").addEventListener("click",()=>{ setTour(false); step(1); }); $("prev").addEventListener("click",()=>{ setTour(false); step(-1); });
function manual(){ path=null; if(tour) setTour(false); clearTimeout(timer); }
function walk(f,s){ manual(); let x=cam.x+Math.sin(cam.yaw)*f+Math.cos(cam.yaw)*s, z=cam.z-Math.cos(cam.yaw)*f+Math.sin(cam.yaw)*s;
  x=Math.max(-4.2,Math.min(4.2,x)); z=Math.max(END+.8,Math.min(START+1.6,z));
  for(const az of arches) if(Math.abs(z-az)<.7){ if(Math.abs(cam.x)>1.7) z=cam.z; else x=Math.max(-1.7,Math.min(1.7,x)); }
  cam.x=x; cam.z=z; draw(); }
function lookBy(dx,dy){ manual(); cam.yaw+=dx; cam.pitch=Math.max(-.6,Math.min(.6,cam.pitch+dy)); draw(); }
let drag=null;
cv.addEventListener("pointerdown",e=>{ cv.setPointerCapture(e.pointerId); drag={x:e.clientX,y:e.clientY,m:0}; });
cv.addEventListener("pointermove",e=>{ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.x=e.clientX; drag.y=e.clientY; drag.m+=Math.abs(dx)+Math.abs(dy); if(drag.m>6) lookBy(-dx*.004,dy*.003); });
cv.addEventListener("pointerup",e=>{ const tap=drag&&drag.m<=6; drag=null; if(!tap) return;
  const R=cv.getBoundingClientRect(), m=mats(), nx=(e.clientX-R.left)/R.width*2-1, ny=1-(e.clientY-R.top)/R.height*2;
  const d=[0,1,2].map(k=>m.fw[k]+m.r[k]*nx*m.a/m.f+m.up[k]*ny/m.f);
  let best=-1,bt=1e9; EX.forEach((q,i)=>{ if(!q.pw) return; const t=(q.side*(W-.1)-m.eye[0])/d[0]; if(!(t>0&&t<bt)) return; const y=m.eye[1]+d[1]*t, zz=m.eye[2]+d[2]*t;
    if(Math.abs(zz-q.z)<q.pw/2+.25&&Math.abs(y-2.45)<q.ph/2+.25&&!arches.some(az=>(m.eye[2]-az)*(q.z-az)<0&&Math.abs(cam.x)>2)){best=i;bt=t;} });
  if(best>=0){ setTour(false); card(best); go(best); } });
cv.addEventListener("pointercancel",()=>drag=null);
cv.addEventListener("wheel",e=>{ e.preventDefault(); walk(e.deltaY>0?-.6:.6,0); },{passive:false});
cv.addEventListener("keydown",e=>{ const k={ArrowUp:()=>walk(.6,0),w:()=>walk(.6,0),ArrowDown:()=>walk(-.6,0),s:()=>walk(-.6,0),ArrowLeft:()=>lookBy(-.12,0),ArrowRight:()=>lookBy(.12,0),a:()=>walk(0,-.5),d:()=>walk(0,.5)}[e.key]; if(k){e.preventDefault();k();} });
for(const [id,fn] of [["fwd",()=>walk(1,0)],["back",()=>walk(-1,0)],["left",()=>lookBy(-.35,0)],["right",()=>lookBy(.35,0)]]) $(id).addEventListener("click",fn);
$("full").addEventListener("click",()=>{ const s=$("stage"); if(document.fullscreenElement) document.exitFullscreen(); else if(s.requestFullscreen) s.requestFullscreen(); });
if(!$("stage").requestFullscreen) $("full").hidden=true;
addEventListener("resize",draw); document.addEventListener("fullscreenchange",draw);
})();
