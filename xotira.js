(function(){
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const TYPES={surat:"Eski surat",xotira:"Oilaviy xotira",hudud:"Hudud tarixi",hujjat:"Hujjat yoki xat"};
const REGIONS=["Qoraqalpog‘iston","Andijon","Buxoro","Farg‘ona","Jizzax","Xorazm","Namangan","Navoiy","Qashqadaryo","Samarqand","Sirdaryo","Surxondaryo","Toshkent viloyati","Toshkent shahri"];
let items=[], view="all", region="", type="", on=false;

REGIONS.forEach(r=>{ $("f-region").add(new Option(r,r)); $("region").add(new Option(r,r)); });
Object.entries(TYPES).forEach(([k,v])=>{ $("f-type").add(new Option(v,k)); });

function card(x){
  const meta=[x.region,x.year].filter(Boolean).join(", ");
  return '<li><button type="button" data-id="'+esc(x.id)+'">'+(x.image?'<img src="'+esc(x.image)+'" alt="" loading="lazy">':'<q>'+esc(x.story.slice(0,180))+(x.story.length>180?"…":"")+'</q>')+'<b>'+esc(x.title)+'</b><span>'+esc(meta)+'</span></button></li>';
}
function draw(){
  const s=$("search").value.trim().toLowerCase();
  const list=items.filter(x=>(!region||x.region===region)&&(!type||x.type===type)&&(!s||[x.title,x.story,x.district,x.region,x.year,x.author].join(" ").toLowerCase().includes(s)));
  if(view==="albums"){
    $("grid").hidden=true; $("empty").hidden=true; $("albums").hidden=false;
    $("albums").innerHTML=REGIONS.map(r=>{ const l=items.filter(x=>x.region===r), c=l.find(x=>x.image);
      return '<li><button type="button" data-album="'+esc(r)+'">'+(c?'<img src="'+esc(c.image)+'" alt="" loading="lazy">':'<i aria-hidden="true"></i>')+'<b>'+esc(r)+'</b><span>'+l.length+' ta yozuv</span></button></li>'; }).join("");
    return;
  }
  $("albums").hidden=true; $("grid").hidden=!list.length; $("grid").innerHTML=list.map(card).join("");
  $("empty").hidden=!!list.length;
  $("empty").innerHTML=!on?'<h2>Xotira qabul qilish hali yoqilmagan</h2><p>Tez orada bu yerda suratlar va xotiralaringizni joylashtira olasiz.</p>'
    :items.length?'<h2>Hech narsa topilmadi</h2><p>Qidiruv so‘zini yoki tanlovlarni o‘zgartiring.</p>'
    :'<h2>Birinchi xotirani siz qo‘shing</h2><p>Buvingizdan qolgan surat, mahallangiz nomi haqidagi rivoyat yoki qishlog‘ingiz tarixi.</p>';
}
function setView(v){ view=v; document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-selected",b.dataset.view===v)); draw(); }

fetch("/api/xotira").then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{ on=true; items=d.items; })
  .catch(s=>{ on=false; if(s!==503) $("status").textContent="Yozuvlarni yuklab bo‘lmadi. Sahifani yangilab ko‘ring."; })
  .finally(()=>{ $("add").disabled=!on; draw(); });

$("search").addEventListener("input",()=>setView("all"));
$("f-region").addEventListener("change",e=>{ region=e.target.value; setView("all"); });
$("f-type").addEventListener("change",e=>{ type=e.target.value; setView("all"); });
document.addEventListener("click",ev=>{
  const t=ev.target;
  const v=t.closest("[data-view]"); if(v) return setView(v.dataset.view);
  const a=t.closest("[data-album]"); if(a){ region=a.dataset.album; $("f-region").value=region; return setView("all"); }
  const c=t.closest("[data-id]"); if(c){ const x=items.find(i=>i.id===c.dataset.id);
    const msg=encodeURIComponent("Turon Xotira yozuvi bo‘yicha: "+x.title+" ("+x.id+")");
    $("one").innerHTML=(x.image?'<img src="'+esc(x.image)+'" alt="'+esc(x.title)+'">':"")+'<h2>'+esc(x.title)+'</h2><p class="meta">'+esc([TYPES[x.type],x.region,x.district,x.year].filter(Boolean).join(", "))+'</p>'
      +x.story.split(/\n+/).filter(Boolean).map(p=>'<p>'+esc(p)+'</p>').join("")
      +'<p class="meta">Yuborgan: '+esc(x.author||"ismi ko‘rsatilmagan")+'. Ma’lumot yuboruvchining so‘zi bo‘yicha.</p>'
      +'<p><a href="https://t.me/Obilov06?text='+msg+'" target="_blank" rel="noopener">Xatoni bildirish yoki olib tashlashni so‘rash</a></p>';
    $("view").showModal(); }
  if(t.closest("[data-close]")) t.closest("dialog").close();
});
$("add").addEventListener("click",()=>{ $("done").hidden=true; $("form").hidden=false; $("err").textContent=""; $("formbox").showModal(); });

/* surat brauzerda kichraytiriladi; qayta chizish EXIF ma'lumotini ham o'chiradi */
let image=null, busy=null;
$("file").addEventListener("change",()=>{
  const f=$("file").files[0]; image=null; $("preview").hidden=true; if(!f) return;
  busy=createImageBitmap(f).then(bm=>{
    const k=Math.min(1,1600/Math.max(bm.width,bm.height)), c=document.createElement("canvas");
    c.width=Math.round(bm.width*k); c.height=Math.round(bm.height*k);
    const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(bm,0,0,c.width,c.height);
    image=c.toDataURL("image/jpeg",0.85); $("preview").src=image; $("preview").hidden=false; $("err").textContent="";
  }).catch(()=>{ $("err").textContent="Bu faylni ochib bo‘lmadi. JPG yoki PNG surat tanlang."; });
});
const ERR={limit:"Juda ko‘p yuborildi. 10 daqiqadan keyin urinib ko‘ring.",full:"Navbat to‘lgan. Keyinroq urinib ko‘ring.",image:"Surat yoki hujjat uchun rasm tanlash shart.",story:"Suratsiz yozuvda kamida 30 belgilik hikoya yozing.",fields:"Sarlavha, hudud va rozilik belgisini tekshiring."};
$("form").addEventListener("submit",async ev=>{
  ev.preventDefault(); const f=ev.target, b=$("send"); b.disabled=true; b.textContent="Yuborilmoqda…"; $("err").textContent="";
  try{
    await busy;
    const data=Object.fromEntries(new FormData(f)); data.consent=f.consent.checked; data.image=image; delete data.file;
    const r=await fetch("/api/xotira",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});
    const d=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(ERR[d.error]||"Yuborilmadi. Birozdan keyin qayta urinib ko‘ring.");
    f.reset(); image=null; $("preview").hidden=true; f.hidden=true; $("done").hidden=false;
  }catch(e){ $("err").textContent=e.message==="Failed to fetch"?"Internet aloqasini tekshiring.":e.message; }
  finally{ b.disabled=false; b.textContent="Tekshiruvga yuborish"; }
});
})();
