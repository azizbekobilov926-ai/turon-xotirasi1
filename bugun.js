// Tarix taqvimi ma’lumotlari
// [oy, kun, yil (0 = an’ana), toifa, sarlavha, matn, sahifa havolasi (shart emas)]
// Yangi voqea qo‘shish uchun shu ro‘yxatga bitta qator qo‘shing.
window.VOQEALAR = [
  [1, 3, 1501, "Shaxs", "Alisher Navoiy vafot etdi", "Hirotda buyuk shoir va davlat arbobi olamdan o‘tdi. U turkiy tilni yuksak adabiyot tiliga aylantirgan siymo sifatida xotirlanadi.", "/alisher-navoiy"],
  [1, 20, 1875, "Shaxs", "Mahmudxo‘ja Behbudiy tug‘ildi", "Samarqand yaqinida tug‘ilgan Behbudiy jadidchilik harakatining yetakchilaridan biri, birinchi o‘zbek dramasi «Padarkush» muallifi.", "/shaxs/behbudiy"],
  [2, 9, 1441, "Shaxs", "Alisher Navoiy tug‘ildi", "Hirotda dunyoga kelgan Navoiy keyinchalik «Xamsa» va «Muhokamat ul-lug‘atayn» kabi asarlarni yaratdi.", "/alisher-navoiy"],
  [2, 14, 1483, "Shaxs", "Zahiriddin Muhammad Bobur tug‘ildi", "Andijonda tug‘ilgan Bobur Farg‘ona taxtidan Hindistondagi Boburiylar davlatigacha yo‘l bosdi va «Boburnoma»ni yozdi.", "/shaxs/bobur"],
  [2, 18, 1405, "Davlat", "Amir Temur vafot etdi", "Xitoy yurishi chog‘ida O‘trorda vafot etdi. Jasadi Samarqanddagi Go‘ri Amir maqbarasiga qo‘yildi.", "/amir-temur"],
  [3, 2, 1992, "Davlat", "O‘zbekiston BMTga a’zo bo‘ldi", "Mustaqil O‘zbekiston Birlashgan Millatlar Tashkilotiga a’zo bo‘lib qabul qilindi."],
  [3, 19, 1075, "Shaxs", "Mahmud az-Zamaxshariy tug‘ildi", "Xorazmning Zamaxshar qishlog‘ida tug‘ilgan alloma tafsir, grammatika va lug‘atshunoslikda mashhur asarlar yaratdi.", "/shaxs/zamaxshariy"],
  [3, 21, 0, "An’ana", "Navro‘z — bahor bayrami", "Bahorning kelishi, tabiat uyg‘onishi bayrami Markaziy Osiyoda ming yillar davomida nishonlanadi. Bugun O‘zbekistonda rasmiy bayram."],
  [3, 22, 1394, "Shaxs", "Mirzo Ulug‘bek tug‘ildi", "Sultoniya shahrida tug‘ilgan Temuriy hukmdor va olim keyinchalik Samarqandda rasadxona qurdirdi.", "/ulugbek"],
  [3, 25, 1919, "Shaxs", "Mahmudxo‘ja Behbudiy qatl etildi", "Jadidlar yetakchisi Qarshida amirlik amaldorlari tomonidan qatl etildi.", "/shaxs/behbudiy"],
  [4, 9, 1336, "Shaxs", "Amir Temur tug‘ildi", "Kesh (Shahrisabz) yaqinida tug‘ilgan Temur Movarounnahrda markazlashgan saltanatga asos soldi. Bu an’anaviy sana.", "/amir-temur"],
  [4, 10, 1894, "Adabiyot", "Abdulla Qodiriy tug‘ildi", "Toshkentda tug‘ilgan yozuvchi o‘zbek romanchiligi asoschisi, «O‘tkan kunlar» muallifi.", "/shaxs/qodiriy"],
  [4, 15, 1395, "Jang", "Terek bo‘yidagi jang", "Amir Temur Terek daryosi bo‘yida Oltin O‘rda xoni To‘xtamishni mag‘lub etdi.", "/amir-temur"],
  [4, 21, 1526, "Jang", "Panipat jangi", "Bobur Panipat yonida Dehli sultoni Ibrohim Lodiyni yengdi. Bu g‘alaba Hindistonda Boburiylar davlatiga yo‘l ochdi.", "/shaxs/bobur"],
  [4, 26, 1966, "Voqea", "Toshkent zilzilasi", "Toshkentda kuchli zilzila bo‘ldi. Shaharni qayta qurishda ko‘plab respublikalar qatnashdi."],
  [5, 25, 1903, "Shaxs", "Shoir Muqimiy vafot etdi", "Qo‘qonda o‘zbek adabiyotida hajv va lirikaning yorqin vakili Muqimiy olamdan o‘tdi.", "/shaxs/muqimiy"],
  [7, 1, 1994, "Davlat", "So‘m yagona to‘lov vositasiga aylandi", "Mustaqillikdan keyin joriy etilgan milliy valyuta — so‘m — O‘zbekistonda yagona qonuniy to‘lov vositasi bo‘ldi."],
  [7, 2, 1992, "Davlat", "Davlat gerbi qabul qilindi", "O‘zbekiston Respublikasi Davlat gerbi tasdiqlandi."],
  [7, 20, 1402, "Jang", "Anqara jangi", "Amir Temur qo‘shini Anqara yaqinida Usmonli sultoni Boyazid Yildirim qo‘shinini mag‘lub etdi.", "/amir-temur"],
  [8, 25, 1934, "Shaxs", "Abdulla Avloniy vafot etdi", "Pedagog va adib, «Turkiy guliston yoxud axloq» asari muallifi Toshkentda olamdan o‘tdi.", "/shaxs/avloniy"],
  [8, 31, 1991, "Davlat", "Mustaqillik e’lon qilindi", "O‘zbekiston Respublikasi davlat mustaqilligini e’lon qildi."],
  [9, 1, 1991, "Davlat", "Mustaqillik kuni", "O‘zbekiston mustaqilligi 31-avgustda e’lon qilingan. 1-sentabr Mustaqillik kuni deb belgilangan va har yili nishonlanadi."],
  [9, 4, 973, "Shaxs", "Abu Rayhon Beruniy tug‘ildi", "Xorazmda tug‘ilgan qomusiy olim astronomiya, matematika, geografiya va tarix bo‘yicha ulkan meros qoldirdi.", "/shaxs/beruniy"],
  [10, 4, 1938, "Adabiyot", "Qatag‘on qurbonlari", "Abdulla Qodiriy, Cho‘lpon va Fitrat Toshkentda otib tashlandi. Mustaqillik yillarida ularning nomi va asarlari xalqqa to‘liq qaytarildi.", "/shaxs/qodiriy"],
  [10, 21, 1989, "Til", "O‘zbek tiliga davlat tili maqomi berildi", "1989-yilgi qonun o‘zbek tilini davlat tili deb belgiladi. Shu kun Til kuni sifatida nishonlanadi."],
  [10, 27, 1449, "Shaxs", "Mirzo Ulug‘bek o‘ldirildi", "Samarqand yaqinida fitna qurboni bo‘ldi. Uning ilmiy merosi — «Ziji Ko‘ragoniy» — bugun ham dunyo olimlarini o‘ziga jalb etadi.", "/ulugbek"],
  [10, 27, 1924, "Davlat", "O‘zbekiston SSR tuzildi", "Markaziy Osiyoda milliy-hududiy chegaralanish natijasida O‘zbekiston Sovet Sotsialistik Respublikasi tashkil etildi."],
  [11, 4, 1943, "Ilm", "Fanlar akademiyasi ochildi", "Toshkentda O‘zbekiston Fanlar akademiyasi ish boshladi."],
  [11, 6, 1977, "Voqea", "Toshkent metrosi ishga tushdi", "Markaziy Osiyodagi birinchi metroning dastlabki yo‘nalishi yo‘lovchilarni qabul qila boshladi."],
  [11, 18, 1991, "Davlat", "Davlat bayrog‘i qabul qilindi", "Mustaqil O‘zbekistonning davlat bayrog‘i tasdiqlandi."],
  [11, 27, 1917, "Davlat", "Turkiston muxtoriyati e’lon qilindi", "Qo‘qonda Turkiston muxtoriyati e’lon qilindi. 1918-yil fevralida u kuch bilan tugatildi."],
  [12, 8, 1992, "Davlat", "Konstitutsiya qabul qilindi", "O‘zbekiston Respublikasining Konstitutsiyasi qabul qilindi. Shu kun Konstitutsiya kuni sifatida nishonlanadi."],
  [12, 10, 1992, "Davlat", "Davlat madhiyasi qabul qilindi", "«O‘zbekiston Respublikasining Davlat madhiyasi» tasdiqlandi."],
  [12, 14, 1874, "Shaxs", "Ogahiy vafot etdi", "Xivalik shoir, tarixchi va tarjimon Muhammad Rizo Ogahiy olamdan o‘tdi.", "/shaxs/ogahiy"],
  [12, 17, 1809, "Shaxs", "Ogahiy tug‘ildi", "Xiva yaqinidagi Qiyot qishlog‘ida bo‘lajak shoir, tarixchi va tarjimon dunyoga keldi.", "/shaxs/ogahiy"],
  [12, 26, 1530, "Shaxs", "Zahiriddin Muhammad Bobur vafot etdi", "Boburiylar saltanati asoschisi Agrada vafot etdi. U o‘z xotiralari — «Boburnoma» bilan jahon adabiyotida qoldi.", "/shaxs/bobur"],
  [12, 29, 1991, "Davlat", "Mustaqillik referendumi", "Referendumda ovoz berganlarning mutlaq ko‘pchiligi O‘zbekiston mustaqilligini qo‘llab-quvvatladi."]
];
(function () {
  if (!document.getElementById("bt-cal")) return;
  var E = window.VOQEALAR;
  var MONTHS = ["yanvar","fevral","mart","aprel","may","iyun","iyul","avgust","sentabr","oktabr","noyabr","dekabr"];
  var DOW = ["Du","Se","Ch","Pa","Ju","Sh","Ya"];

  // ---------- YORDAMCHI ----------
  var $ = function (id) { return document.getElementById(id); };
  var now = new Date();
  var today = { m: now.getMonth() + 1, d: now.getDate() };
  var sel = { m: today.m, d: today.d };
  var view = { m: today.m };

  function daysIn(m) { return new Date(2024, m, 0).getDate(); } // 2024 — kabisa yil, 29-fevral ham ko'rinadi
  function eventsOn(m, d) { return E.filter(function (e) { return e[0] === m && e[1] === d; }); }
  function shift(s, n) { var t = new Date(2024, s.m - 1, s.d + n); return { m: t.getMonth() + 1, d: t.getDate() }; }
  function nearest(s) {
    for (var i = 1; i <= 366; i++) { var t = shift(s, i); var ev = eventsOn(t.m, t.d); if (ev.length) return { date: t, ev: ev[0], days: i }; }
    return null;
  }
  function plural(n) { return n + " kun"; }
  function yearsAgo(y) { return y ? (now.getFullYear() - y) + " yil avval" : ""; }

  // ---------- KETMA-KET KUNLAR (qaytib kelish sababi) ----------
  function streak() {
    try {
      var k = function (d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
      var last = localStorage.getItem("bt_last"), n = parseInt(localStorage.getItem("bt_streak") || "0", 10) || 0;
      var y = new Date(now); y.setDate(y.getDate() - 1);
      if (last !== k(now)) { n = (last === k(y)) ? n + 1 : 1; localStorage.setItem("bt_last", k(now)); localStorage.setItem("bt_streak", String(n)); }
      return n;
    } catch (e) { return 0; }
  }
  var streakN = streak();

  // ---------- CHIZISH ----------
  function render() {
    $("bt-num").textContent = sel.d;
    $("bt-month").textContent = MONTHS[sel.m - 1];
    $("bt-streak").textContent = streakN > 1 ? "Ketma-ket " + streakN + "-kun siz bilan" : "";
    $("bt-mlabel").textContent = MONTHS[view.m - 1];

    // kalendar
    var cal = $("bt-cal"), h = "";
    DOW.forEach(function (w) { h += '<div style="text-align:center;font-size:12px;color:var(--bt-mute)">' + w + "</div>"; });
    var first = new Date(2024, view.m - 1, 1).getDay(); // 0=yakshanba
    var offset = (first + 6) % 7; // dushanbadan boshlash
    for (var i = 0; i < offset; i++) h += "<span></span>";
    for (var d = 1; d <= daysIn(view.m); d++) {
      var cls = "bt-day" + (eventsOn(view.m, d).length ? " has" : "") + (view.m === today.m && d === today.d ? " now" : "") + (view.m === sel.m && d === sel.d ? " sel" : "");
      h += '<button class="' + cls + '" data-d="' + d + '" aria-label="' + d + "-" + MONTHS[view.m - 1] + '"' + (cls.indexOf("sel") > -1 ? ' aria-current="date"' : "") + ">" + d + "</button>";
    }
    cal.innerHTML = h;

    // voqealar
    var ev = eventsOn(sel.m, sel.d), out = "";
    if (ev.length) {
      ev.forEach(function (e) {
        out += '<article class="bt-card"><p class="bt-year">' + (e[2] || "An’ana") + '</p><p class="bt-cat">' + e[3] + "</p><h3>" + e[4] + '</h3><p class="bt-text">' + e[5] + "</p>" +
          (e[2] ? '<p class="bt-ago">' + yearsAgo(e[2]) + "</p>" : "") + (e[6] ? '<a class="bt-more" href="' + e[6] + '">Batafsil →</a>' : "") + "</article>";
      });
    } else {
      var n = nearest(sel);
      out = '<div class="bt-empty"><h3>Bu sanada yozuvga olingan voqea yo‘q</h3>' +
        (n ? "<p>Eng yaqin voqea — " + n.date.d + "-" + MONTHS[n.date.m - 1] + " (" + plural(n.days) + " keyin): " + n.ev[4] + ".</p>" +
          '<button class="bt-btn" id="bt-jump">Shu kunga o‘tish</button>' : "") + "</div>";
    }
    $("bt-events").innerHTML = out;
    var j = $("bt-jump");
    if (j) j.onclick = function () { var n2 = nearest(sel); sel = n2.date; view.m = sel.m; render(); };
  }

  // ---------- HODISALAR ----------
  $("bt-cal").addEventListener("click", function (e) {
    var b = e.target.closest(".bt-day"); if (!b) return;
    sel = { m: view.m, d: +b.dataset.d }; render();
    var f = document.querySelector('#bt-cal .bt-day.sel'); if (f) f.focus();
  });
  $("bt-prev").onclick = function () { sel = shift(sel, -1); view.m = sel.m; render(); };
  $("bt-next").onclick = function () { sel = shift(sel, 1); view.m = sel.m; render(); };
  $("bt-today").onclick = function () { sel = { m: today.m, d: today.d }; view.m = today.m; render(); };
  $("bt-mprev").onclick = function () { view.m = view.m === 1 ? 12 : view.m - 1; render(); };
  $("bt-mnext").onclick = function () { view.m = view.m === 12 ? 1 : view.m + 1; render(); };
  $("bt-share").onclick = function () {
    var ev = eventsOn(sel.m, sel.d)[0];
    var text = sel.d + "-" + MONTHS[sel.m - 1] + (ev ? (ev[2] ? ", " + ev[2] + "-yil" : "") + ": " + ev[4] : " — Bugun tarixda");
    var url = location.href.split("#")[0] + "#bugun";
    var toast = function (s) { $("bt-toast").textContent = s; setTimeout(function () { $("bt-toast").textContent = ""; }, 2500); };
    if (navigator.share) { navigator.share({ title: "Turon xotirasi", text: text, url: url }).catch(function () {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(text + " — " + url).then(function () { toast("Havola nusxalandi"); }, function () { toast("Nusxalab bo‘lmadi"); }); }
    else { toast("Brauzer ulashishni qo‘llamaydi"); }
  };

  render();

  // to‘liq ro‘yxat (faqat /bugun sahifasida)
  var all = $("bt-all");
  if (all) {
    var list = "";
    MONTHS.forEach(function (name, i) {
      var rows = E.filter(function (e) { return e[0] === i + 1; });
      if (!rows.length) return;
      list += "<h2>" + name.charAt(0).toUpperCase() + name.slice(1) + "</h2><ul class='dates'>" + rows.map(function (e) {
        return '<li><span class="mono">' + e[1] + "-" + name + "</span><span>" + (e[2] ? e[2] + "-yil: " : "") + e[4] + (e[6] ? ' <a href="' + e[6] + '">Batafsil</a>' : "") + "</span></li>";
      }).join("") + "</ul>";
    });
    all.innerHTML = list;
  }
})();
