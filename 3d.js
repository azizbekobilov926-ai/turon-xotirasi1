/* TURON 3D — kutubxonasiz WebGL2. O'lchov: 1 birlik ≈ 1 metr. Modellar soddalashtirilgan. */
(function(){
"use strict";
const cv=document.getElementById("cv"), gl=cv.getContext("webgl2",{antialias:true});
if(!gl){ document.getElementById("err").hidden=false; return; }

/* ---------- teksturalar (canvas'da chiziladi) ---------- */
function tex(draw,s=256){ const c=document.createElement("canvas"); c.width=c.height=s; const g=c.getContext("2d"); draw(g,s);
  const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); return t; }
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function bricks(g,s,base){ fill(g,base,0,0,s,s); for(let y=0,r=0;y<s;y+=16,r++){ fill(g,"rgba(90,60,30,.18)",0,y,s,2); for(let x=(r%2)*16;x<s;x+=32) fill(g,"rgba(90,60,30,.18)",x,y,2,16); } }
function diamonds(g,s,c,w,step){ g.strokeStyle=c; g.lineWidth=w; for(let i=-s;i<=s*2;i+=step){ g.beginPath(); g.moveTo(i,0); g.lineTo(i+s,s); g.moveTo(i,0); g.lineTo(i-s,s); g.stroke(); } }
function star(g,x,y,r,c){ g.fillStyle=c; for(const a of [0,Math.PI/4]){ g.save(); g.translate(x,y); g.rotate(a); g.fillRect(-r*.7,-r*.7,r*1.4,r*1.4); g.restore(); } }
const M={
  brick: tex((g,s)=>bricks(g,s,"#cdb48d")),
  girih: tex((g,s)=>{ bricks(g,s,"#c9ae86"); diamonds(g,s,"#1f6e86",7,64); diamonds(g,s,"#e9ddc3",2,64); for(let x=0;x<=s;x+=64) for(let y=32;y<s;y+=64) star(g,x,y,7,"#1c3f7a"); }),
  tile: tex((g,s)=>{ fill(g,"#1d3d7d",0,0,s,s); diamonds(g,s,"#2b8f97",4,64); for(let x=0;x<=s;x+=64) for(let y=0;y<=s;y+=64){ star(g,x,y,18,"#e8dfc8"); star(g,x,y,12,"#2b8f97"); star(g,x,y,5,"#c8993f"); star(g,x+32,y+32,8,"#c8993f"); } }),
  band: tex((g,s)=>{ fill(g,"#173264",0,0,s,s); fill(g,"#e8dfc8",0,20,s,12); fill(g,"#e8dfc8",0,224,s,12); g.strokeStyle="#f1ead8"; g.lineWidth=10; for(let x=10;x<s;x+=42){ g.beginPath(); g.moveTo(x,190); g.lineTo(x,70); g.lineTo(x+22,70); g.lineTo(x+22,130); g.lineTo(x+6,130); g.stroke(); } }),
  dome: tex((g,s)=>{ fill(g,"#1b9aa6",0,0,s,s); for(let x=0;x<s;x+=16){ fill(g,"rgba(255,255,255,.14)",x,0,4,s); fill(g,"rgba(0,30,50,.18)",x+10,0,4,s);} for(let y=0;y<s;y+=12) fill(g,"rgba(0,30,50,.12)",0,y,s,1); }),
  green: tex((g,s)=>{ bricks(g,s,"#2e8f7f"); diamonds(g,s,"#d9d2b4",5,64); diamonds(g,s,"#1d3d7d",10,128); }),
  dark: tex((g,s)=>{ fill(g,"#3b3540",0,0,s,s); diamonds(g,s,"rgba(60,130,150,.35)",5,64); }),
  ground: tex((g,s)=>{ fill(g,"#cbb999",0,0,s,s); g.strokeStyle="rgba(90,70,45,.22)"; g.lineWidth=2; for(let i=0;i<=s;i+=64){ g.strokeRect(i,0,0,s); g.strokeRect(0,i,s,0); } }),
  weave: tex((g,s)=>{ fill(g,"#c9a06a",0,0,s,s); for(let y=0,j=0;y<s;y+=32,j++) for(let x=0,i=0;x<s;x+=32,i++){ for(let k=0;k<4;k++){ fill(g,"rgba(80,45,15,.34)",(i+j)%2?x:x+k*8,(i+j)%2?y+k*8:y,(i+j)%2?32:3,(i+j)%2?3:32); } fill(g,"#e3c28e",x+13,y+13,6,6); } }),
  wood: tex((g,s)=>fill(g,"#3a2a1e",0,0,s,s)),
  rstar: tex((g,s)=>{ bricks(g,s,"#c4a077"); for(let x=0;x<=s;x+=64) for(let y=0;y<=s;y+=64){ star(g,x,y,24,"#8a5a36"); star(g,x,y,15,"#d6b88e"); star(g,x,y,6,"#8a5a36"); star(g,x+32,y+32,9,"#9b6c45"); } }),
  water: tex((g,s)=>{ fill(g,"#2f8f9a",0,0,s,s); g.strokeStyle="rgba(220,250,250,.35)"; g.lineWidth=3; for(let y=10;y<s;y+=22){ g.beginPath(); for(let x=0;x<=s;x+=8) g.lineTo(x,y+Math.sin(x/s*Math.PI*8+y)*4); g.stroke(); } }),
  soil: tex((g,s)=>{ fill(g,"#b09a72",0,0,s,s); for(let i=0;i<900;i++) fill(g,i%3?"rgba(90,75,45,.25)":"rgba(240,225,190,.3)",(i*97)%s,(i*53+i*i*7)%s,3,3); }),
  rock: tex((g,s)=>{ fill(g,"#8d7560",0,0,s,s); for(let i=0;i<1400;i++) fill(g,i%3?"rgba(50,35,25,.22)":"rgba(230,205,170,.2)",(i*83)%s,(i*41+i*i*11)%s,2+i%6,2+i%3); }),
  petro: tex(petro,512)
};

/* Sarmishsoy uslubidagi SHARTLI tasvirlar (asl petrogliflar nusxasi emas) */
function petro(g,s){ fill(g,"#5b3d31",0,0,s,s); for(let i=0;i<2600;i++) fill(g,i%2?"rgba(30,15,10,.25)":"rgba(160,110,80,.18)",(i*89)%s,(i*37+i*i*13)%s,3,3);
  g.strokeStyle="#ecd9bc"; g.fillStyle="#ecd9bc"; g.lineWidth=7; g.lineCap="round"; g.lineJoin="round";
  const L=(...p)=>{ g.beginPath(); g.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2) g.lineTo(p[i],p[i+1]); g.stroke(); };
  const goat=(x,y,k)=>{ g.save(); g.translate(x,y); g.scale(k,k); L(-50,0,40,0); L(-40,0,-46,38); L(-24,0,-20,38); L(24,0,18,38); L(40,0,46,38); L(40,0,58,-24,76,-18); L(-50,0,-64,-12);
    g.beginPath(); g.arc(30,-30,36,-2.9,-.2); g.stroke(); g.beginPath(); g.arc(20,-26,48,-2.8,-.5); g.stroke(); g.restore(); };
  const man=(x,y)=>{ g.beginPath(); g.arc(x,y-46,11,0,7); g.fill(); L(x,y-36,x,y+6); L(x,y+6,x-18,y+40); L(x,y+6,x+18,y+40); L(x,y-24,x+34,y-28); L(x,y-22,x+28,y-8);
    g.beginPath(); g.arc(x+30,y-26,26,-1.3,1.3); g.stroke(); L(x+10,y-26,x+68,y-30); };
  goat(150,140,1.1); goat(370,100,.75); goat(360,400,1); man(90,330);
  g.beginPath(); g.arc(440,230,26,0,7); g.stroke(); for(let i=0;i<8;i++){ const a=i*Math.PI/4; L(440+Math.cos(a)*34,230+Math.sin(a)*34,440+Math.cos(a)*48,230+Math.sin(a)*48); }
  L(190,270,330,270); L(205,270,200,315); L(240,270,245,315); L(295,270,290,315); L(320,270,328,315); L(330,270,362,248); L(352,252,345,222,365,205); L(362,250,385,228,372,210); L(190,270,172,300);
  L(130,450,185,440,215,455); L(150,447,145,478); L(195,446,202,478); }

/* ---------- geometriya ---------- */
let B={}, X={ang:0,tx:0,ty:0,tz:0};
function place(tx,tz,ang,fn){ const old=X, q=P([tx,0,tz]); X={ang:old.ang+ang,tx:q[0],ty:old.ty,tz:q[2]}; fn(); X=old; }
function P(p){ const c=Math.cos(X.ang),s=Math.sin(X.ang); return [p[0]*c+p[2]*s+X.tx, p[1]+X.ty, -p[0]*s+p[2]*c+X.tz]; }
function tri(m,a,b,c,ua,ub,uc,na,nb,nc){
  const A=P(a),Bp=P(b),C=P(c); const u=[Bp[0]-A[0],Bp[1]-A[1],Bp[2]-A[2]], v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
  let n=[u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]]; const l=Math.hypot(...n)||1; n=n.map(x=>x/l);
  const rot=q=>{ if(!q) return n; const c=Math.cos(X.ang),s=Math.sin(X.ang); return [q[0]*c+q[2]*s,q[1],-q[0]*s+q[2]*c]; };
  const arr=B[m]||(B[m]=[]); [[A,rot(na),ua],[Bp,rot(nb),ub],[C,rot(nc),uc]].forEach(([p,nn,t])=>arr.push(...p,...nn,...t));
}
/* to'rtburchak: a-b pastki, c-d yuqori (soat miliga teskari) ; s = bitta tekstura necha metr */
function quad(m,a,b,c,d,s=4){ const w=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/s, h=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/s;
  tri(m,a,b,c,[0,h],[w,h],[w,0]); tri(m,a,c,d,[0,h],[w,0],[0,0]); }
function box(m,x0,y0,z0,x1,y1,z1,s){
  quad(m,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],s); quad(m,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],s);
  quad(m,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],s); quad(m,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],s);
  quad(m,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],s); }
/* aylanma jism: prof = [[radius,y],...] */
function lathe(m,cx,cz,prof,seg=36,ribs=0,depth=0,reps=4){
  const pt=(i,k)=>{ const a=i/seg*Math.PI*2; const r=prof[k][0]*(ribs?1+depth*Math.abs(Math.sin(a*ribs/2)):1); return [cx+Math.sin(a)*r, prof[k][1], cz+Math.cos(a)*r]; };
  const nr=(i,k)=>{ if(ribs||seg<=8) return null; const a=i/seg*Math.PI*2, p=prof[Math.max(0,k-1)], q=prof[Math.min(prof.length-1,k+1)]; const dr=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dr,dy)||1; return [Math.sin(a)*dy/l,-dr/l,Math.cos(a)*dy/l]; };
  let v=0; for(let k=0;k<prof.length-1;k++){ const len=Math.hypot(prof[k+1][0]-prof[k][0],prof[k+1][1]-prof[k][1])/4;
    for(let i=0;i<seg;i++){ const u0=i/seg*reps,u1=(i+1)/seg*reps, a=pt(i,k),b=pt(i+1,k),c=pt(i+1,k+1),d=pt(i,k+1);
      tri(m,a,b,c,[u0,-v],[u1,-v],[u1,-v-len],nr(i,k),nr(i+1,k),nr(i+1,k+1)); tri(m,a,c,d,[u0,-v],[u1,-v-len],[u0,-v-len],nr(i,k),nr(i+1,k+1),nr(i,k+1)); }
    v+=len; }
}
/* uchli ravoq chizig'i */
function archY(x,half,spring,top){ const t=Math.min(1,Math.abs(x)/half); return spring+(top-spring)*(Math.pow(1-t*t,.62)*.82+(1-t)*.18); }
/* ravoqli devor: markazi cx, kengligi w, balandligi y0..y1; orqaga d chuqur tokcha */
function archWall(cx,y0,w,h,z,aw,spring,top,d,face,inner,N=24){
  const half=aw/2, y1=y0+h, S=y0+spring, T=y0+top, x0=cx-w/2, x1=cx+w/2;
  const F=(a,b,c,e)=>{ const uv=p=>[p[0]/5,-p[1]/5]; tri(face,a,b,c,uv(a),uv(b),uv(c)); tri(face,a,c,e,uv(a),uv(c),uv(e)); };
  F([x0,y0,z],[cx-half,y0,z],[cx-half,y1,z],[x0,y1,z]); F([cx+half,y0,z],[x1,y0,z],[x1,y1,z],[cx+half,y1,z]);
  for(let i=0;i<N;i++){ const a=-half+aw*i/N, b=-half+aw*(i+1)/N, ya=archY(a,half,S,T), yb=archY(b,half,S,T);
    F([cx+a,ya,z],[cx+b,yb,z],[cx+b,y1,z],[cx+a,y1,z]);
    quad(inner,[cx+a,ya,z-d],[cx+b,yb,z-d],[cx+b,yb,z],[cx+a,ya,z],4);
    tri(inner,[cx+a,y0,z-d],[cx+b,y0,z-d],[cx+b,yb,z-d],[a/4,-y0/4],[b/4,-y0/4],[b/4,-yb/4]); tri(inner,[cx+a,y0,z-d],[cx+b,yb,z-d],[cx+a,ya,z-d],[a/4,-y0/4],[b/4,-yb/4],[a/4,-ya/4]);
  }
  quad(inner,[cx-half,y0,z-d],[cx-half,y0,z],[cx-half,S,z],[cx-half,S,z-d]); quad(inner,[cx+half,y0,z],[cx+half,y0,z-d],[cx+half,S,z-d],[cx+half,S,z]);
}

/* ---------- qismlar ---------- */
function minaret(x,z,h,r){
  lathe("girih",x,z,[[r,0],[r*.76,h*.86]],28,0,0,4); lathe("band",x,z,[[r*.8,h*.76],[r*.78,h*.84]],28,0,0,6);
  lathe("wood",x,z,[[r*.76,h*.86],[r*1.02,h*.92]],14,14,.12); lathe("tile",x,z,[[r*1.12,h*.92],[r*1.12,h*.95],[r*.6,h*.96]],28);
}
function dome(x,z,y,r,ribbed,drum=.8){
  lathe("band",x,z,[[r*.86,y],[r*.86,y+r*.35]],36,0,0,8); lathe("girih",x,z,[[r*.86,y+r*.35],[r*.86,y+r*drum]],36,0,0,8);
  const b=y+r*drum, pr=[[.86,0],[1.0,.22],[1.06,.5],[1.0,.82],[.82,1.1],[.55,1.33],[.26,1.48],[.04,1.58]].map(([a,c])=>[a*r,b+c*r]);
  lathe("dome",x,z,pr,ribbed?128:40,ribbed?32:0,.06,8); lathe("wood",x,z,[[.18,b+r*1.56],[.5,b+r*1.66],[.1,b+r*1.76],[.05,b+r*2]],8);
}
/* peshtoq (bosh portal) */
function portal(cx,w,h,z,depth){
  const aw=w*.56;
  archWall(cx,0,w*.8,h*.9,z,aw,h*.5,h*.74,depth,"tile","dark");
  box("girih",cx-w/2,0,z-depth-1,cx-w*.4,h,z+.6); box("girih",cx+w*.4,0,z-depth-1,cx+w/2,h,z+.6);
  box("band",cx-w*.4,h*.9,z-2,cx+w*.4,h,z+.3,h*.1); box("brick",cx-w*.4,0,z-depth-4,cx+w*.4,h*.98,z-depth-.05);
  for(let i=-1;i<=1;i++){ archWall(cx+i*aw*.3,0,aw*.3,h*.22,z-depth+.12,aw*.2,h*.11,h*.17,1,"girih","wood",10);
    archWall(cx+i*aw*.3,h*.22,aw*.3,h*.2,z-depth+.12,aw*.2,h*.08,h*.14,1,"girih","wood",10); }
}
/* ikki qavatli ravoqlar qatori */
function arcade(x0,x1,n,fh,z){ const w=(x1-x0)/n;
  for(let f=0;f<2;f++) for(let i=0;i<n;i++) archWall(x0+w*(i+.5),f*fh,w,fh,z,w*.64,fh*.55,fh*.86,1.8,"girih","dark",12);
  box("band",x0,fh*2,z-1,x1,fh*2+1,z+.25,1); box("brick",x0,0,z-10,x1,fh*2,z-1.85); }

/* notekis qoya */
function rock(m,cx,cz,rx,h,rz,seed){ const S=10,K=5; let t=seed*9301+49297; const r=()=>(t=(t*9301+49297)%233280)/233280;
  const g=[]; for(let k=0;k<=K;k++){ const f=k/K, rad=k===K?.12:Math.pow(1-f*f*.85,.6); g.push([]); for(let i=0;i<S;i++){ const a=i/S*Math.PI*2, j=.72+r()*.55; g[k].push([cx+Math.sin(a)*rx*rad*j, k?h*f*(.85+r()*.3):0, cz+Math.cos(a)*rz*rad*j]); } }
  const uv=p=>[(p[0]+p[2])/7,-p[1]/7];
  for(let k=0;k<K;k++) for(let i=0;i<S;i++){ const a=g[k][i],b=g[k][(i+1)%S],c=g[k+1][(i+1)%S],d=g[k+1][i]; tri(m,a,b,c,uv(a),uv(b),uv(c)); tri(m,a,c,d,uv(a),uv(c),uv(d)); }
  const top=[cx,h,cz]; for(let i=0;i<S;i++){ const a=g[K][i],b=g[K][(i+1)%S]; tri(m,a,b,top,uv(a),uv(b),uv(top)); }
}
function flat(m,x0,z0,x1,z1,y,s=6){ quad(m,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],s); }
const roundDome=(m,x,z,y,r)=>lathe(m,x,z,[[1,0],[.99,.22],[.92,.45],[.77,.66],[.55,.84],[.3,.95],[.02,1]].map(([a,b])=>[a*r,y+b*r]),40,0,0,10);

/* ---------- obidalar ---------- */
const SITES={
  registon:{ name:"Registon maydoni", city:"Samarqand", cam:{t:[0,13,-8],d:108,yaw:0,pitch:.17},
    facts:["Ulug‘bek madrasasi (chapda), 1417–1420","Sherdor madrasasi (o‘ngda), 1619–1636","Tillakori madrasasi (o‘rtada), 1646–1660"], page:"/registon",
    build(){
      place(0,-34,0,()=>{ portal(0,21,27,1.2,6); arcade(-33,-10.5,4,7.6,0); arcade(10.5,33,4,7.6,0); minaret(-35,-2,20,2.4); minaret(35,-2,20,2.4); dome(-21,-9,15,6.2,false); });
      for(const side of [-1,1]) place(side*36,-2,-side*Math.PI/2,()=>{
        portal(0,27,33,1.5,7); box("brick",-20.1,0,-24,-13.5,13,0); box("brick",13.5,0,-24,20.1,13,0); for(const e of [-1,1]) place(e*22,-12,e*Math.PI/2,()=>arcade(-12,12,4,6.5,0)); box("brick",-13.5,0,-24,13.5,13,-12);
        archWall(-17.7,0,8.4,13,.1,5,5,9,1.4,"girih","dark",12); archWall(17.7,0,8.4,13,.1,5,5,9,1.4,"girih","dark",12);
        minaret(-23.5,0,35,2.7); minaret(23.5,0,35,2.7);
        if(side>0){ dome(-15,-11,13,5.4,true); dome(15,-11,13,5.4,true); }
      });
    } },
  kalon:{ name:"Kalon minorasi", city:"Buxoro", cam:{t:[0,22,0],d:80,yaw:.45,pitch:.12},
    facts:["1127-yilda qurib bitkazilgan","Balandligi qariyb 46 metr","Halqasimon g‘isht naqsh kamarlari"], page:"/obida/kalon",
    build(){
      lathe("brick",0,0,[[6,0],[5.6,3],[4.4,3]],48,0,0,10);
      const R=y=>4.6-(y-3)/34*1.65; let y=3;
      [["girih",5],["band",1.4],["brick",3],["girih",3.5],["brick",2.5],["green",1.6],["girih",4],["brick",3],["band",1.4],["girih",5],["brick",2],["tile",1.6]].forEach(([m,h])=>{ lathe(m,0,0,[[R(y),y],[R(y+h),y+h]],48,0,0,m==="brick"?8:6); lathe("brick",0,0,[[R(y+h)+.18,y+h-.2],[R(y+h)+.18,y+h]],48); y+=h; });
      lathe("wood",0,0,[[R(y),y],[4.1,y+2]],32,32,.1); const y2=y+2;
      lathe("brick",0,0,[[4.2,y2],[4.2,y2+.5]],48);
      for(let i=0;i<16;i++) place(0,0,i/16*Math.PI*2,()=>{ X.ty=y2+.5; archWall(0,0,1.56,4.4,3.85,1,2.3,3.4,.9,"girih","dark",10); X.ty=0; });
      lathe("girih",0,0,[[4.2,y2+4.9],[4.5,y2+6],[3,y2+6.3],[1.6,y2+7.6],[.1,y2+8.4]],48,0,0,8);
      place(16,-6,0,()=>{ archWall(0,0,18,13,0,9,6,10.5,2.5,"tile","dark"); box("brick",-9,0,-8,9,13,-2.55); });
    } },
  kalta:{ name:"Kalta minor", city:"Xiva", cam:{t:[0,13,0],d:62,yaw:.5,pitch:.16},
    facts:["1851-yilda boshlangan, 1855-yilda to‘xtagan","Balandligi qariyb 29 metr","Asos diametri 14 metrdan ortiq"], page:"/obida/kalta",
    build(){
      lathe("brick",0,0,[[8,0],[7.6,2.5],[7,2.5]],64,0,0,12); const R=y=>7.1-(y-2.5)/26.5*2.3; let y=2.5;
      [["green",4],["band",1.3],["tile",3.5],["dome",1.8],["green",3],["girih",2],["tile",4],["band",1.3],["green",3.6],["dome",2]].forEach(([m,h])=>{ lathe(m,0,0,[[R(y),y],[R(y+h),y+h]],64,0,0,10); lathe("brick",0,0,[[R(y+h)+.12,y+h-.15],[R(y+h)+.12,y+h]],64); y+=h; });
      lathe("brick",0,0,[[R(y),y],[.1,y+.3]],64);
      place(-15,-3,0,()=>{ archWall(0,0,14,11,0,7,4.5,8.5,2,"girih","dark"); box("brick",-7,0,-14,7,11,-2.05); dome(0,-7,11,3.6,false); });
    } }
  ,guriamir:{ name:"Go‘ri Amir maqbarasi", city:"Samarqand", cam:{t:[0,16,0],d:78,yaw:.3,pitch:.14},
    facts:["1403–1404-yillarda qurila boshlagan","Temuriylar xilxonasi: Temur, Shohrux, Mironshoh, Ulug‘bek","Qovurg‘ali feruza gumbaz baland barabanda"], page:"/obida/guriamir",
    build(){
      lathe("girih",0,0,[[11,0],[11,13]],8,0,0,16); lathe("band",0,0,[[11.2,11.8],[11.2,13]],8,0,0,16); lathe("brick",0,0,[[11.2,13],[6,13.2]],8);
      dome(0,0,13,8,true,1.25);
      portal(0,13,18,13.2,3.5); minaret(-17,6,27,2); minaret(17,6,27,2);
      for(const x of [-11.5,11.5]) place(x,13.2,0,()=>{ archWall(0,0,9,8,0,4,3,5.6,1.2,"girih","dark",12); box("brick",-4.5,0,-3,4.5,8,-1.25); });
    } },
  somoniy:{ name:"Ismoil Somoniy maqbarasi", city:"Buxoro", cam:{t:[0,7,0],d:36,yaw:.55,pitch:.2},
    facts:["IX asr oxiri – X asr boshi","Somoniylar sulolasi xilxonasi","Pishiq g‘ishtdan to‘qilgan naqshlar"], page:"/obida/somoniy",
    build(){
      for(let i=0;i<4;i++) place(0,0,i*Math.PI/2,()=>{ archWall(0,0,10,8.4,5.4,4.6,3.8,6.6,1.6,"weave","dark",18);
        for(let k=0;k<10;k++) archWall(-4.5+k,8.4,1,1.8,5.4,.6,.7,1.3,.5,"weave","dark",6);
        box("weave",-5.2,10.2,4.6,5.2,10.8,5.6,2); });
      box("weave",-3.7,0,-3.7,3.7,10.6,3.7);
      for(const x of [-5.3,5.3]) for(const z of [-5.3,5.3]){ lathe("weave",x,z,[[.95,0],[.8,10.8]],20); lathe("weave",x*.88,z*.88,[[.9,10.8],[.85,11.5],[.55,12.1],[.05,12.4]],20); }
      lathe("weave",0,0,[[4.6,10.8],[4.5,12],[3.9,13.6],[2.8,14.8],[1.4,15.5],[.05,15.8]],48,0,0,8);
    } },
  chorminor:{ name:"Chor Minor", city:"Buxoro", cam:{t:[0,8,0],d:44,yaw:.45,pitch:.2},
    facts:["1807-yilda qurilgan","Xalifa Niyozqul mablag‘iga bunyod etilgan","Madrasa majmuasining kirish qismi"], page:"/obida/chorminor",
    build(){
      for(let i=0;i<4;i++) place(0,0,i*Math.PI/2,()=>archWall(0,0,10,10,5,4.4,4,7,1.6,"brick","dark",16));
      box("brick",-3.3,0,-3.3,3.3,9.9,3.3); box("band",-5.1,10,-5.1,5.1,10.8,5.1,1);
      [["girih",-1,-1],["tile",1,-1],["green",-1,1],["brick",1,1]].forEach(([m,a,b])=>{ const x=a*5.2,z=b*5.2;
        lathe("brick",x,z,[[2.1,0],[2,12]],24); lathe(m,x,z,[[2.02,12],[2,14.5]],24); lathe("band",x,z,[[2.08,14.5],[2.08,15.4]],24);
        lathe("dome",x,z,[[1.8,15.4],[2.15,16.2],[2.05,17.4],[1.5,18.4],[.7,19.1],[.05,19.4]],48,16,.06); });
    } },
  islomxoja:{ name:"Islom Xo‘ja minorasi", city:"Xiva", cam:{t:[2,22,0],d:88,yaw:.35,pitch:.12},
    facts:["1908–1910-yillarda qurilgan","Xivaning eng baland minorasi","Balandligi manbalarda 45–56 metr deb ko‘rsatiladi"], page:"/obida/islomxoja",
    build(){
      lathe("brick",0,0,[[5,0],[4.8,1.5],[4.4,1.5]],48,0,0,10); const R=y=>4.5-(y-1.5)/42*2.4; let y=1.5;
      [["brick",5],["green",1.5],["brick",3],["tile",2],["brick",4],["dome",1.2],["brick",4],["girih",2.5],["brick",3.5],["green",2],["brick",3.5],["tile",1.5],["brick",3],["band",1.3],["brick",2.5],["green",1.5]].forEach(([m,h])=>{ lathe(m,0,0,[[R(y),y],[R(y+h),y+h]],48,0,0,m==="brick"?8:6); y+=h; });
      lathe("girih",0,0,[[R(y),y],[2.9,y+1.6],[2.5,y+1.8]],32); for(let i=0;i<8;i++) place(0,0,i/8*Math.PI*2,()=>{ X.ty=y+1.8; archWall(0,0,1.86,3,2.25,1.2,1.4,2.3,.6,"brick","dark",10); });
      lathe("band",0,0,[[2.45,y+4.8],[2.6,y+5.6]],32); lathe("dome",0,0,[[2.6,y+5.6],[1.8,y+6.6],[.3,y+7.3],[.05,y+8.4]],32);
      place(17,-3,0,()=>{ portal(0,11,13,1,3); arcade(5.5,17.5,3,4.6,0); arcade(-12,-5.5,2,4.6,0); dome(9,-7,9,3.4,false); });
    } },
  bibixonim:{ name:"Bibixonim masjidi", city:"Samarqand", cam:{t:[0,14,-8],d:125,yaw:.28,pitch:.27},
    facts:["1399–1404-yillarda qurilgan","Peshtoq, keng hovli, bosh va ikki kichik masjid","XX asrda keng ko‘lamda tiklangan"], page:"/obida/bibixonim",
    build(){
      place(0,-34,0,()=>{ portal(0,30,36,1.5,7); minaret(-17,1,39,2.6); minaret(17,1,39,2.6); box("girih",-22,0,-30,22,16,-12); dome(0,-21,16,11,false,1.2); });
      for(const side of [-1,1]){ place(side*30,0,-side*Math.PI/2,()=>{ portal(0,15,18,1,4); box("brick",-9,0,-16,9,11,-6); dome(0,-10,11,5.6,true,1); });
        place(side*30,0,-side*Math.PI/2,()=>{ for(const e of [-1,1]) arcade(e<0?-34:7.5,e<0?-7.5:30,5,5,0); }); }
      place(0,34,0,()=>{ portal(0,22,27,1,4); arcade(-30,-11,4,5,0); arcade(11,30,4,5,0); });
      for(const x of [-32,32]) for(const z of [-34,34]) minaret(x,z,24,1.9);
      box("brick",-2.2,0,-1.5,2.2,1.2,1.5); box("weave",-2.6,1.2,-1.8,-.2,2.6,1.8,2); box("weave",.2,1.2,-1.8,2.6,2.6,1.8,2);
    } },
  oqsaroy:{ name:"Oqsaroy peshtoqi (taxminiy tiklash)", city:"Shahrisabz", cam:{t:[0,22,0],d:100,yaw:.3,pitch:.1},
    facts:["1380-yilda qurila boshlagan","Bugun ikki ulkan ustun saqlangan (qariyb 38 m)","Ravoq kengligi 22 metrdan ortiq bo‘lgan; bu yerda u taxminan tiklangan"], page:"/obida/oqsaroy",
    build(){
      portal(0,41,48,0,9);
      for(const x of [-24,24]){ lathe("girih",x,0,[[5.6,0],[5.4,7]],8,0,0,8); minaret(x,0,50,4.4); }
    } }
  ,temurmuzey:{ name:"Temuriylar tarixi davlat muzeyi", city:"Toshkent", cam:{t:[0,14,0],d:82,yaw:.22,pitch:.17},
    facts:["1996-yil 18-oktabrda ochilgan","Feruza gumbazli doira shaklidagi bino","5000 dan ortiq eksponat, 2000 dan ortig‘i namoyishda"], page:"/museum#temuriylar",
    build(){
      lathe("brick",0,0,[[23,0],[23,1],[19,1]],64,0,0,24); lathe("tile",0,0,[[14.6,1],[14.6,10]],64,0,0,16);
      for(let i=0;i<24;i++) place(0,0,i/24*Math.PI*2,()=>{ X.ty=1; archWall(0,0,4.72,9,17.8,3.2,5,7.8,1.2,"brick","dark",14); X.ty=0; });
      lathe("band",0,0,[[18.1,10],[18.1,11.6]],64,0,0,24); lathe("brick",0,0,[[18.4,11.6],[18.4,12],[11,12.3]],64,0,0,24);
      for(let i=0;i<24;i++) place(0,0,(i+.5)/24*Math.PI*2,()=>{ box("girih",-.55,12,16.9,.55,13.6,17.9,1); });
      lathe("girih",0,0,[[11,12.2],[11,16]],64,0,0,16);
      dome(0,0,16,9.6,true,.85);
      place(0,19,0,()=>{ portal(0,11,14,1,3); });
    } }
  ,rabot:{ name:"Raboti Malik va sardoba", city:"Navoiy viloyati", cam:{t:[2,6,6],d:80,yaw:.32,pitch:.25},
    facts:["XI asrning 70-yillarida, Qoraxoniylar davrida qurilgan","Peshtoq va sardoba saqlangan; devor qismi taxminiy tiklangan","2023-yildan UNESCO Jahon merosi tarkibida"], page:"/navoiy#rabot",
    build(){
      archWall(0,0,12,14,0,7.4,6,11,2.7,"brick","dark");
      archWall(0,0,7.4,11,-2.2,3.6,3.6,6.2,1.4,"brick","dark");
      for(const x of [-7.5,7.5]) box("rstar",x-1.5,0,-3.8,x+1.5,15,.5,3);
      box("rstar",-6,14,-3.8,6,16,.3,3); box("brick",-6,0,-5,6,14,-3.65);
      for(let i=0;i<9;i++){ const x=-12-i*3.1; lathe("brick",x,-2,[[1.5,0],[1.4,8.6]],20,0,0,3); }
      box("brick",-38.5,0,-4,-9,9.8,-2.2); box("rstar",-38.5,9.8,-4,-9,11,-.6,3);
      box("brick",9,0,-3,36,1.6,-1.5); box("brick",34.5,0,-52,36,1.3,-3); box("brick",-38.5,0,-52,-37,2,-4); box("brick",-37,0,-52,34.5,1.1,-50.5);
      for(const z of [-18,-34]) for(const x of [-24,-8,8,22]) box("brick",x-4,0,z,x+4,.9,z+1.2);
      flat("soil",-90,9,90,16,.05);
      lathe("brick",21,30,[[7,0],[6.8,3]],40,0,0,10); roundDome("brick",21,30,3,6.6);
      place(21,37,0,()=>{ archWall(0,0,4.6,5.2,.4,2.4,2.4,4,1.4,"brick","dark"); });
    } }
  ,chashma:{ name:"Chashma majmuasi", city:"Nurota", cam:{t:[0,6,-4],d:74,yaw:.3,pitch:.3},
    facts:["Muqaddas buloq atrofidagi ziyoratgoh","Panjvaqta va Juma masjidlari, XVI asr","Juma masjidi gumbazi qariyb 16 metr"], page:"/navoiy#chashma",
    build(){
      place(-11,-12,0,()=>{ for(let i=-2;i<=2;i++) archWall(i*4,0,4,7,9,2.6,3.6,5.8,1.6,"brick","dark",12);
        box("brick",-10,0,-9,10,7,7.35); box("brick",-10,7,-9,10,7.7,9.2);
        lathe("brick",0,-1,[[8.3,7.7],[8.3,10.2]],16,0,0,16); roundDome("brick",0,-1,10.2,8); lathe("wood",0,-1,[[.25,18.1],[.45,18.8],[.05,20]],8);
        for(const x of [-8,8]) for(const z of [-7,6]) roundDome("brick",x,z,7.7,1.7); });
      place(17,-10,-.25,()=>{ box("brick",-7,0,-8,7,5.6,-1);
        for(let i=0;i<5;i++) lathe("wood",-6+i*3,3,[[.3,0],[.22,5.2],[.55,5.6]],10);
        box("wood",-7.4,5.6,-1.2,7.4,6.1,3.8); roundDome("tile",0,-4.5,5.6,3); });
      flat("water",-10,6,10,17,.25); box("brick",-10.8,0,5.2,10.8,.8,6); box("brick",-10.8,0,17,-1.3,.8,17.8); box("brick",1.3,0,17,10.8,.8,17.8);
      box("brick",-10.8,0,6,-10,.8,17); box("brick",10,0,6,10.8,.8,17);
      flat("water",-1.3,17,1.3,48,.12); for(const x of [-1.9,1.3]) box("brick",x,0,17.8,x+.6,.5,48);
      lathe("brick",15,11,[[2,0],[2,1],[1.5,1],[1.5,.4]],24); flat("water",13.8,9.8,16.2,12.2,.5);
      rock("soil",-16,-44,22,13,12,3); rock("soil",14,-46,24,10,13,8);
      for(const [x,h] of [[-24,4],[-18,6],[-12,3]]) box("brick",x,9,-45,x+4,9+h,-42);
    } }
  ,sarmish:{ name:"Sarmishsoy qoyatosh tasvirlari (shartli manzara)", city:"Nurota tumani", cam:{t:[0,4.5,-6],d:52,yaw:.05,pitch:.2},
    facts:["10 000 dan ortiq qoyatosh tasviri","Ko‘pchiligi bronza davriga oid","Rasmlar shartli chizilgan, asl nusxa emas"], page:"/navoiy#sarmishsoy",
    build(){
      flat("soil",-60,-70,60,50,.03);
      flat("water",-2.2,-60,1.2,45,.09);
      for(let i=0;i<8;i++){ const z=22-i*11; rock("rock",-21-(i%3)*2,z,9,9+(i*5)%9,8,i+1); rock("rock",21+(i%2)*3,z-5,9,8+(i*7)%10,8,i+21); }
      for(let i=0;i<5;i++) rock("rock",-32+i*16,-66,13,16+(i*3)%8,9,i+41);
      const slab=(x,z,a,w,h,seed)=>place(x,z,a,()=>{ rock("rock",0,-3.6,w*.72,h*1.25,2.6,seed);
        const A=[-w/2,.6,0],B2=[w/2,.6,0],C=[w/2*.92,h,-.7],D=[-w/2*.95,h*.94,-.7]; tri("petro",A,B2,C,[0,1],[1,1],[1,0]); tri("petro",A,C,D,[0,1],[1,0],[0,0]); });
      slab(-9,3,.42,11,9,5); slab(10,-5,-.5,10,8.4,9); slab(-2,-24,.08,13,11,13);
      for(let i=0;i<14;i++) rock("rock",(i%2?1:-1)*(4+(i*7)%9),20-i*4.3,1+(i%3)*.5,.8+(i%4)*.35,1.2,i+60);
    } }
};

/* ---------- WebGL ---------- */
function sh(type,src){ const s=gl.createShader(type); gl.shaderSource(s,"#version 300 es\nprecision highp float;\n"+src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; }
function prog(v,f){ const p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,v)); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f)); ["p","n","u"].forEach((a,i)=>gl.bindAttribLocation(p,i,a)); gl.linkProgram(p); return p; }
const main=prog(`in vec3 p,n; in vec2 u; uniform mat4 vp,lp; out vec3 N,W; out vec2 U; out vec4 L;
void main(){N=n;U=u;W=p;L=lp*vec4(p+n*.12,1.);gl_Position=vp*vec4(p,1.);}`,
`precision highp sampler2DShadow; in vec3 N,W; in vec2 U; in vec4 L; uniform sampler2D t; uniform sampler2DShadow sm; uniform vec3 sun,eye; out vec4 o;
void main(){ vec3 n=normalize(N); if(dot(n,eye-W)<0.) n=-n; vec3 q=L.xyz/L.w*.5+.5; float s=1.;
if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ s=0.; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) s+=texture(sm,vec3(q.xy+vec2(i,j)/2048.,q.z-.0015)); s/=9.; }
float d=max(dot(n,sun),0.)*s; vec3 amb=mix(vec3(.42,.36,.30),vec3(.55,.63,.78),n.y*.5+.5);
vec3 c=texture(t,U).rgb*(amb+vec3(1.05,.96,.82)*d*.75);
float fog=clamp((length(eye-W)-150.)/300.,0.,1.); o=vec4(mix(c,vec3(.80,.87,.93),fog),1.);}`);
const depth=prog(`in vec3 p; uniform mat4 lp; void main(){gl_Position=lp*vec4(p,1.);}`,`void main(){}`);
const U=(p,n)=>gl.getUniformLocation(p,n);
const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)}, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function look(e,t){ const z=norm(sub(e,t)), x=norm(cross([0,1,0],z)), y=cross(z,x); return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -dot(x,e),-dot(y,e),-dot(z,e),1]; }
function mul(a,b){ const o=Array(16); for(let c=0;c<4;c++) for(let r=0;r<4;r++) o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]; return o; }
const persp=(f,a,n,far)=>{const t=1/Math.tan(f/2);return [t/a,0,0,0, 0,t,0,0, 0,0,(far+n)/(n-far),-1, 0,0,2*far*n/(n-far),0]};
const ortho=(s,n,f)=>[1/s,0,0,0, 0,1/s,0,0, 0,0,-2/(f-n),0, 0,0,-(f+n)/(f-n),1];
const smT=gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,smT);
gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));
const fb=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smT,0); gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.activeTexture(gl.TEXTURE0);
const sun=norm([.45,.75,.6]), lp=mul(ortho(85,1,400),look(sun.map(v=>v*180),[0,0,-10]));

let meshes=[], cam, cur, auto=!matchMedia("(prefers-reduced-motion: reduce)").matches, queued=false;
function load(id){
  cur=SITES[id]; meshes.forEach(m=>{gl.deleteBuffer(m.buf);gl.deleteVertexArray(m.vao)}); B={};
  cur.build(); quad("ground",[-260,0,200],[260,0,200],[260,0,-260],[-260,0,-260],8);
  meshes=Object.keys(B).map(k=>{ const vao=gl.createVertexArray(), buf=gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(B[k]),gl.STATIC_DRAW);
    [[3,0],[3,12],[2,24]].forEach(([n,o],i)=>{ gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o); }); return {vao,buf,t:M[k],n:B[k].length/8}; });
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.viewport(0,0,2048,2048); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depth); gl.uniformMatrix4fv(U(depth,"lp"),false,lp);
  meshes.forEach(m=>{gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}); gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  cam={t:cur.cam.t,d:cur.cam.d,yaw:cur.cam.yaw,pitch:cur.cam.pitch};
  document.getElementById("name").textContent=cur.name; document.getElementById("city").textContent=cur.city;
  document.getElementById("facts").innerHTML=cur.facts.map(f=>"<li>"+f+"</li>").join(""); document.getElementById("page").href=cur.page;
  document.querySelectorAll("[data-site]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.site===id));
  draw();
}
function draw(){ if(!queued){ queued=true; requestAnimationFrame(render); } }
let last=0;
function render(now){ queued=false;
  if(auto){ cam.yaw+=Math.min(50,now-last)*.00006; } last=now;
  const dpr=Math.min(2,devicePixelRatio||1), w=cv.clientWidth*dpr|0, h=cv.clientHeight*dpr|0; if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  const a=w/h, d=cam.d*Math.max(1,1.35/a), cp=Math.cos(cam.pitch);
  const eye=[cam.t[0]+Math.sin(cam.yaw)*cp*d, Math.max(1.7,cam.t[1]+Math.sin(cam.pitch)*d), cam.t[2]+Math.cos(cam.yaw)*cp*d];
  gl.viewport(0,0,w,h); gl.clearColor(.62,.77,.91,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); gl.useProgram(main);
  gl.uniformMatrix4fv(U(main,"vp"),false,mul(persp(.7,a,1,900),look(eye,cam.t))); gl.uniformMatrix4fv(U(main,"lp"),false,lp);
  gl.uniform3fv(U(main,"sun"),sun); gl.uniform3fv(U(main,"eye"),eye); gl.uniform1i(U(main,"t"),0); gl.uniform1i(U(main,"sm"),1);
  meshes.forEach(m=>{gl.bindTexture(gl.TEXTURE_2D,m.t);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)});
  if(auto) draw();
}
/* ---------- boshqaruv ---------- */
const pts=new Map(); let pinch=0;
function stop(){ auto=false; document.getElementById("spin").setAttribute("aria-pressed","false"); }
function orbit(dx,dy){ cam.yaw-=dx*.006; cam.pitch=Math.min(1.35,Math.max(-.05,cam.pitch+dy*.004)); draw(); }
function zoom(f){ cam.d=Math.min(220,Math.max(18,cam.d*f)); draw(); }
cv.addEventListener("pointerdown",e=>{ cv.setPointerCapture(e.pointerId); pts.set(e.pointerId,[e.clientX,e.clientY]); stop(); });
cv.addEventListener("pointermove",e=>{ const p=pts.get(e.pointerId); if(!p) return; const q=[e.clientX,e.clientY]; pts.set(e.pointerId,q);
  if(pts.size===2){ const [a,b]=[...pts.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(pinch) zoom(pinch/d); pinch=d; } else orbit(q[0]-p[0],q[1]-p[1]); });
["pointerup","pointercancel"].forEach(t=>cv.addEventListener(t,e=>{pts.delete(e.pointerId);pinch=0}));
cv.addEventListener("wheel",e=>{e.preventDefault();stop();zoom(e.deltaY>0?1.08:.93)},{passive:false});
cv.addEventListener("keydown",e=>{ const k={ArrowLeft:()=>orbit(20,0),ArrowRight:()=>orbit(-20,0),ArrowUp:()=>orbit(0,20),ArrowDown:()=>orbit(0,-20),"+":()=>zoom(.9),"=":()=>zoom(.9),"-":()=>zoom(1.1)}[e.key]; if(k){e.preventDefault();stop();k();} });
document.querySelectorAll("[data-site]").forEach(b=>b.addEventListener("click",()=>{ load(b.dataset.site); history.replaceState(null,"","#"+b.dataset.site); }));
document.getElementById("spin").addEventListener("click",e=>{ auto=!auto; e.currentTarget.setAttribute("aria-pressed",auto); draw(); });
document.getElementById("in").addEventListener("click",()=>zoom(.85)); document.getElementById("out").addEventListener("click",()=>zoom(1.18));
document.getElementById("spin").setAttribute("aria-pressed",auto);
addEventListener("resize",draw);
const h=location.hash.slice(1); const first=document.querySelector("[data-site]"); load(SITES[h]?h:first?first.dataset.site:"registon");
})();
