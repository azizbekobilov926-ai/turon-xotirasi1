// Turon Edu ma'lumotlari: muzey.html (davrlar, shaxslar) va test.html (savollar) dan yig'iladi.  Ishga tushirish: node tools/build-edu.js
const fs=require('fs'), path=require('path'), root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const m=read('muzey.html');
const block=(a,b)=>m.slice(m.indexOf(a),m.indexOf(b));
const {GROUPS,ERAS}=new Function(block('const GROUPS','const MAP_PERIODS')+';return {GROUPS,ERAS}')();
const {PERSONS}=new Function(block('const PERSONS','const MONUMENTS')+';return {PERSONS}')();
const t=read('test.html'), i=t.indexOf('const BANK = ')+13;
const BANK=JSON.parse(t.slice(i,t.indexOf('\n',i)).trim().replace(/;$/,''));
const data={groups:GROUPS.filter(g=>g.id!=='all'),
  eras:ERAS.map(e=>({id:e.id,g:e.g,t:e.t,y:e.y,s:e.s,x:e.x,ev:e.ev,ps:(e.ps||[]).map(id=>{const p=PERSONS.find(p=>p.id===id);return p&&[id,p.n]}).filter(Boolean)})),
  q:BANK.q};
fs.writeFileSync(path.join(root,'edu-data.js'),'// tools/build-edu.js yaratadi — qo\'lda tahrirlamang\nwindow.EDU='+JSON.stringify(data)+';\n');
console.log(data.eras.length,'dars,',data.q.length,'savol');
