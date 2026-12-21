(function(){
"use strict";
const D=window.EDU, V=window.EDU_VIDEOS||[], $=id=>document.getElementById(id);
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store={get(){ try{ return JSON.parse(localStorage.getItem("turon-edu"))||{}; }catch(e){ return {}; } }, set(v){ try{ localStorage.setItem("turon-edu",JSON.stringify(v)); }catch(e){} }};
let done=store.get(), cur=D.eras[0].id;
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* davrga mos arxiv rasmlari */
const PICS={temuriy:[["shohi-zinda.webp","Shohi Zinda (surat 1905–1915)"],["boburnoma-w596.webp","«Boburnoma» muqovasi"]],xonlik:[["sherdor.webp","Sherdor madrasasi (surat 1905–1915)"]],
  rossiya:[["mis-furush.webp","Mis buyumlar savdosi"],["yogoch-idishlar.webp","Yog‘och idishlar rastasi"],["gazlama-sotuvchisi.webp","Gazlama sotuvchisi"],["qovun-sotuvchisi.webp","Qovun sotuvchisi"],["xarita-markaziy-osiyo.webp","Markaziy Osiyo xaritasi"],["xarita-etnografik.webp","Etnografik xarita"]],
  jadid:[["talabalar.webp","Samarqandlik talabalar (1905–1915)"]]};

/* ---------- darslar ro'yxati ---------- */
function side(){
  const n=D.eras.filter(e=>done[e.id]).length, pct=Math.round(n/D.eras.length*100);
  $("prog").innerHTML='<b>'+pct+'%</b><span>'+n+' / '+D.eras.length+' dars o‘zlashtirildi</span><progress max="100" value="'+pct+'" aria-label="O‘zlashtirish"></progress>';
  let k=0;
  $("mods").innerHTML=D.groups.map(g=>{ const l=D.eras.filter(e=>e.g===g.id), c=l.filter(e=>done[e.id]).length, open=l.some(e=>e.id===cur);
    return '<details'+(open?" open":"")+'><summary><span>'+esc(g.t)+'</span><small>'+c+'/'+l.length+'</small></summary><ol>'+l.map(e=>{ k++;
      return '<li><button type="button" data-l="'+e.id+'" aria-current="'+(e.id===cur)+'"><i class="'+(done[e.id]?"ok":"")+'">'+(done[e.id]?"✓":k)+'</i><span>'+esc(e.t)+'<small>'+esc(e.y)+'</small></span></button></li>'; }).join("")+'</ol></details>'; }).join("");
}
/* ---------- dars ---------- */
let quiz=[];
function lesson(id){
  const i=D.eras.findIndex(e=>e.id===id); if(i<0) return; const e=D.eras[i]; cur=id; speechStop();
  quiz=shuffle(D.q.filter(q=>q.e===id)).slice(0,5).map(q=>({q:q.q,x:q.x,right:q.o[0],o:shuffle(q.o),a:null}));
  const vids=V.filter(v=>v.era===id), pics=PICS[id]||[];
  $("lesson").innerHTML='<header class="lh"><div><p>'+(i+1)+'-dars, '+esc(e.y)+'</p><h2 tabindex="-1" id="ltitle">'+esc(e.t)+'</h2></div><button type="button" class="play" id="say" hidden>▶ Tinglash</button></header>'
  +'<p class="intro">'+esc(e.s)+'</p>'
  +'<h3>Manbalar va davomi</h3><div class="srcs"><a href="/muzey#davr-'+id+'"><b>Davr sahifasi</b><span>Turon xotirasi</span></a><a href="/ustoz#'+id+'"><b>Ustoz bilan o‘rganish</b><span>Ustoz AI</span></a><a href="/xarita"><b>Xaritada ko‘rish</b><span>Turon Map</span></a><a href="/arxiv"><b>Hujjat va suratlar</b><span>Turon arxiv</span></a></div>'
  +(pics.length?'<h3>Galereya</h3><div class="gal">'+pics.map(p=>'<a href="/arxiv-rasm/'+p[0]+'" target="_blank" rel="noopener"><img src="/arxiv-rasm/'+p[0]+'" alt="'+esc(p[1])+'" loading="lazy"><span>'+esc(p[1])+'</span></a>').join("")+'</div>':"")
  +vids.map(v=>'<h3>Videodars: '+esc(v.title)+'</h3><div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(v.youtube)+'" title="'+esc(v.title)+'" allowfullscreen loading="lazy"></iframe></div><p class="note"><a href="https://www.youtube.com/watch?v='+encodeURIComponent(v.youtube)+'" target="_blank" rel="noopener">YouTube’da ochish</a></p>').join("")
  +'<div class="prose">'+(e.x||[]).map(t=>t.startsWith("## ")?"<h3>"+esc(t.slice(3))+"</h3>":"<p>"+esc(t)+"</p>").join("")+'</div>'
  +'<h3>Asosiy voqealar</h3><ul class="ev">'+e.ev.map(([d,t])=>'<li><b>'+esc(d)+'</b><span>'+esc(t)+'</span></li>').join("")+'</ul>'
  +(e.ps.length?'<h3>Davr siymolari</h3><p class="ppl">'+e.ps.map(p=>'<a href="/muzey#shaxs-'+p[0]+'">'+esc(p[1])+'</a>').join("")+'</p>':"")
  +'<h3>O‘zingizni tekshiring</h3><div id="quiz"></div>'
  +'<div class="end"><button type="button" class="btn" id="mark">'+(done[id]?"O‘zlashtirilgan ✓":"Darsni o‘zlashtirdim")+'</button>'+(D.eras[i+1]?'<button type="button" class="ghost" data-l="'+D.eras[i+1].id+'">Keyingi dars: '+esc(D.eras[i+1].t)+'</button>':"")+'</div>';
  drawQuiz(); side(); speechInit();
  $("mark").addEventListener("click",()=>{ if(done[id]) delete done[id]; else done[id]=1; store.set(done); $("mark").textContent=done[id]?"O‘zlashtirilgan ✓":"Darsni o‘zlashtirdim"; side(); });
}
function drawQuiz(){
  const ans=quiz.filter(q=>q.a!==null), ok=ans.filter(q=>q.a===q.right).length;
  $("quiz").innerHTML=quiz.map((q,i)=>'<fieldset><legend>'+(i+1)+'. '+esc(q.q)+'</legend>'+q.o.map((o,j)=>'<button type="button" data-q="'+i+'" data-o="'+j+'"'+(q.a!==null?" disabled":"")+' class="'+(q.a===null?"":o===q.right?"right":o===q.a?"wrong":"")+'">'+esc(o)+'</button>').join("")+(q.a!==null?'<p>'+(q.a===q.right?"To‘g‘ri. ":"Noto‘g‘ri. ")+esc(q.x)+'</p>':"")+'</fieldset>').join("")
    +(ans.length===quiz.length&&quiz.length?'<p class="score" role="status">Natija: '+ok+' / '+quiz.length+'</p><button type="button" class="ghost" data-again>Boshqa savollar</button>':"");
}
/* ovoz: faqat qurilmada o'zbekcha ovoz bo'lsa ko'rinadi */
const synth=window.speechSynthesis; let uz=null;
function speechInit(){ if(!synth) return; uz=synth.getVoices().find(v=>/^uz/i.test(v.lang))||null; const b=$("say"); if(b) b.hidden=!uz; }
function speechStop(){ if(synth) synth.cancel(); }
if(synth) synth.onvoiceschanged=speechInit;

document.addEventListener("click",ev=>{ const t=ev.target;
  const l=t.closest("[data-l]"); if(l){ lesson(l.dataset.l); history.replaceState(null,"","#"+cur); $("lesson").scrollIntoView({block:"start"}); $("ltitle").focus({preventScroll:true}); return; }
  const q=t.closest("[data-q]"); if(q){ const x=quiz[+q.dataset.q]; x.a=x.o[+q.dataset.o]; drawQuiz(); return; }
  if(t.closest("[data-again]")){ quiz=shuffle(D.q.filter(q=>q.e===cur)).slice(0,5).map(q=>({q:q.q,x:q.x,right:q.o[0],o:shuffle(q.o),a:null})); drawQuiz(); return; }
  if(t.closest("#say")){ if(synth.speaking){ synth.cancel(); return; } const e=D.eras.find(e=>e.id===cur); [e.s,...e.x.filter(s=>!s.startsWith("## "))].forEach(s=>{ const u=new SpeechSynthesisUtterance(s); u.voice=uz; u.lang=uz.lang; synth.speak(u); }); return; }
  const tab=t.closest("[data-tab]"); if(tab) show(tab.dataset.tab);
});
function show(name){ document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===name)); document.querySelectorAll("[data-pane]").forEach(p=>p.hidden=p.dataset.pane!==name); speechStop(); }

/* ---------- testlar ---------- */
$("tests").innerHTML=D.eras.map((e,i)=>'<li><button type="button" data-test="'+e.id+'"><b>'+esc(e.t)+'</b><span>'+D.q.filter(q=>q.e===e.id).length+' ta savol</span></button></li>').join("");
$("tests").addEventListener("click",ev=>{ const b=ev.target.closest("[data-test]"); if(!b) return; show("dars"); lesson(b.dataset.test); history.replaceState(null,"","#"+cur); $("quiz").previousElementSibling.scrollIntoView({block:"start"}); });
/* ---------- videolar ---------- */
const vli=v=>{ const e=D.eras.find(e=>e.id===v.era); return '<li><a href="https://www.youtube.com/watch?v='+encodeURIComponent(v.youtube)+'" target="_blank" rel="noopener"><b>'+esc(v.title)+'</b><span>'+esc([e&&e.t,v.author,"YouTube"].filter(Boolean).join(", "))+'</span></a></li>'; };
if(V.length) $("videos").innerHTML='<p class="note">Videolar YouTube’dagi mualliflarga tegishli, Turon xotirasi ularni tayyorlamagan.</p><h2>Mavzular bo‘yicha</h2><ul class="tiles vl">'+V.filter(v=>v.era).map(vli).join("")+'</ul><h2>To‘liq kurslar</h2><ul class="tiles vl">'+V.filter(v=>!v.era).map(vli).join("")+'</ul>';

/* ---------- o'qituvchilar ---------- */
$("t-era").innerHTML=D.eras.map(e=>'<option value="'+e.id+'">'+esc(e.t)+'</option>').join("");
function sheet(kind){
  const e=D.eras.find(e=>e.id===$("t-era").value), qs=shuffle(D.q.filter(q=>q.e===e.id));
  let h;
  if(kind==="plan"){
    h='<h3>Dars ishlanmasi: '+esc(e.t)+'</h3><p>'+esc(e.y)+'. Davomiyligi: 45 daqiqa.</p><h4>Dars maqsadi</h4><ul><li>O‘quvchi davrning vaqt chegarasini va asosiy voqealarini ayta oladi.</li><li>Voqealar orasidagi sabab va natijani tushuntiradi.</li><li>Manbaga tayanib o‘z fikrini bildiradi.</li></ul>'
     +'<h4>Darsning borishi</h4><table><tr><th>Bosqich</th><th>Vaqt</th></tr><tr><td>Tashkiliy qism va o‘tgan mavzuni eslash</td><td>5 daqiqa</td></tr><tr><td>Yangi mavzu: '+esc(e.s)+'</td><td>20 daqiqa</td></tr><tr><td>Xronologiya bilan guruhlarda ishlash</td><td>10 daqiqa</td></tr><tr><td>Mustahkamlash savollari</td><td>7 daqiqa</td></tr><tr><td>Baholash va uyga vazifa</td><td>3 daqiqa</td></tr></table>'
     +'<h4>Asosiy voqealar</h4><ul>'+e.ev.map(([d,t])=>'<li><b>'+esc(d)+'</b>: '+esc(t)+'</li>').join("")+'</ul>'
     +(e.ps.length?'<h4>Tarixiy shaxslar</h4><p>'+e.ps.map(p=>esc(p[1])).join(", ")+'</p>':"")
     +'<h4>Mustahkamlash savollari</h4><ol>'+qs.slice(0,4).map(q=>'<li>'+esc(q.q)+'</li>').join("")+'</ol><h4>Uyga vazifa</h4><p>Davrning uchta muhim voqeasini vaqt chizig‘ida tasvirlang va bittasining ahamiyatini 5–6 gap bilan yozing.</p>';
  } else {
    const key=[]; h='<h3>Test: '+esc(e.t)+'</h3><p>Ism-familiya: ______________________ &nbsp; Sinf: ______</p><ol>'+qs.slice(0,10).map(q=>{ const o=shuffle(q.o); key.push("ABCD"[o.indexOf(q.o[0])]); return '<li>'+esc(q.q)+'<div class="opts">'+o.map((x,i)=>'<span>'+"ABCD"[i]+') '+esc(x)+'</span>').join("")+'</div></li>'; }).join("")+'</ol><div class="key"><h4>Javoblar kaliti (o‘qituvchi uchun)</h4><p>'+key.map((k,i)=>(i+1)+"-"+k).join(", ")+'</p></div>';
  }
  $("sheet").innerHTML=h; $("print").hidden=false;
}
$("mkplan").addEventListener("click",()=>sheet("plan")); $("mktest").addEventListener("click",()=>sheet("test"));
$("print").addEventListener("click",()=>window.print());

const h=location.hash.slice(1); lesson(D.eras.some(e=>e.id===h)?h:D.eras[0].id);
if(["dars","test","kitob","video","ustoz"].includes(h)) show(h);
})();
