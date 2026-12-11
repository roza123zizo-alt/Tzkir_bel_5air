/* المشغل */
const bar = document.getElementById("bar"), player = document.getElementById("player");
let onEnd = null, playId = 0;
function play(url, title, next) {
  playId++;
  bar.hidden = false; document.getElementById("barTitle").textContent = title || "";
  onEnd = next || null; player.src = url; player.play().catch(() => {});
}
player.onended = () => onEnd && onEnd();
document.getElementById("barClose").onclick = () => { playId++; onEnd = null; player.pause(); player.removeAttribute("src"); player.load(); bar.hidden = true; };

/* الشرارة: أيام متتالية */
const dayKey = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return d.toLocaleDateString("en-CA"); };
const streak = k => { const s = store.get("streak:" + k, {last: "", n: 0}); return {last: s.last, n: s.last === dayKey() || s.last === dayKey(1) ? s.n : 0, today: s.last === dayKey()}; };
const FIRE = '<svg viewBox="0 0 40 52" aria-hidden="true"><path fill="#ff7a1a" d="M20 1c3 11 18 17 18 32a18 18 0 0 1-36 0c0-7 3-12 8-16 0 5 2 8 5 9C13 16 18 9 20 1z"/><path fill="#ffd23f" d="M20 25c2 7 10 9 10 17a10 9 0 0 1-20 0c0-6 7-9 10-17z"/></svg>';
const flame = (k, label) => { const s = streak(k); return `<div class="flame ${s.today ? "lit" : ""}">${FIRE}<div><b>${s.n}</b> <span class="muted">يوم</span><br><span class="muted">${label}</span></div></div>`; };
function ignite(k) {
  const s = streak(k);
  if (s.today) return;
  store.set("streak:" + k, {last: dayKey(), n: s.n + 1});
  const p = Object.assign(document.createElement("div"), {id: "party"});
  p.innerHTML = `${FIRE}<h1>${s.n + 1} يوم متتالي!</h1><p>أحسنت، تقبّل الله منك. لا تقطع وردك غدًا</p><button class="gold">متابعة</button>`;
  p.querySelector("button").onclick = () => p.remove();
  document.body.append(p);
}

/* المصحف والورد */
const khatma = () => ({perDay: 4, page: 0, day: "", target: 0, ...store.get("khatma", {})});
// ورد اليوم يثبت طوال اليوم حتى لا يتحرك بعد إتمامه
function wird() {
  const k = khatma();
  if (k.day !== dayKey()) { k.day = dayKey(); k.from = Math.min(604, k.page + 1); k.target = Math.min(604, k.page + k.perDay); store.set("khatma", k); }
  return k;
}
const RECITERS = [["ar.alafasy", "مشاري العفاسي", 128], ["ar.husary", "محمود خليل الحصري", 128], ["ar.minshawi", "محمد صديق المنشاوي", 128], ["ar.abdulbasit", "عبد الباسط عبد الصمد", 192], ["ar.sudais", "عبد الرحمن السديس", 192], ["ar.shuraim", "سعود الشريم", 128], ["ar.ajamy", "أحمد العجمي", 128], ["ar.hudhaify", "علي الحذيفي", 128], ["ar.muhammadayoub", "محمد أيوب", 128], ["ar.muhammadjibreel", "محمد جبريل", 128]];
// مرتبة حسب وفاة المفسّر
const TAFSIRS = [["ar-tafsir-al-tabari", "الطبري (ت 310هـ)"], ["ar-tafsir-al-baghawi", "البغوي (ت 516هـ)"], ["ar-tafseer-al-qurtubi", "القرطبي (ت 671هـ)"], ["ar-tafsir-ibn-kathir", "ابن كثير (ت 774هـ)"], ["ar-tafsir-al-jalalayn", "الجلالين"], ["ar-tafseer-al-saddi", "السعدي (ت 1376هـ)"], ["tafsir-ibn-uthaymeen", "ابن عثيمين (ت 1421هـ)"], ["ar-tafsir-muyassar", "الميسر (معاصر)"]];
async function tafsirOf(slug, surah) {
  const d = await api(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${slug}/${surah}.json`);
  return new Map((Array.isArray(d) ? d : d.ayahs).filter(x => (x.text || "").trim()).map(x => [+x.ayah, x.text.trim()]));
}
// بعض التفاسير تشرح عدة آيات معًا: نعرض الشرح المشترك ونذكر من أي آية يبدأ
function tafsirHtml(map, v) {
  let at = v;
  while (at > 0 && !map.has(at)) at--;
  if (!at) return '<p class="muted">لا يوجد شرح لهذه الآية في هذا المصدر، اختر تفسيرًا آخر.</p>';
  const note = at < v ? `<p class="muted">الشرح مجموع مع الآية ${at}</p>` : "";
  return note + map.get(at).split(/\n+/).map(p => `<p class="tp">${esc(p)}</p>`).join("");
}
const pageData = async p => (await api(`${QURAN}/page/${p}/quran-uthmani`)).data.ayahs;
const options = (list, sel) => list.map(([v, t]) => `<option value="${v}" ${v === sel ? "selected" : ""}>${t}</option>`).join("");
let playing = 0; // رقم الآية الجاري تلاوتها

async function playAyah(page, num) {
  const mine = ++playId;
  let ayahs;
  try { ayahs = await pageData(page); } catch { alert("تعذّر تحميل الآيات، تأكد من الإنترنت"); return; }
  if (mine !== playId) return; // المستخدم أغلق المشغل أو شغّل شيئًا آخر
  const i = Math.max(0, ayahs.findIndex(a => a.number === num)), a = ayahs[i];
  const [ed, name, rate] = RECITERS.find(r => r[0] === store.get("reciter")) || RECITERS[0];
  playing = a.number;
  const mark = () => $$(".ay,[data-n]").forEach(e => e.classList.toggle("on", +e.dataset.n === playing));
  const sel = $("#ay");
  if (sel && location.hash === "#/mushaf/" + page) sel.value = a.number;
  mark();
  play(`https://cdn.islamic.network/quran/audio/${rate}/${ed}/${a.number}.mp3`, `${name} — ${DATA.surahs[a.surah.number - 1]} ${a.numberInSurah}`, () => {
    if (!store.get("continue", true)) return;
    if (i + 1 < ayahs.length) return playAyah(page, ayahs[i + 1].number);
    if (page >= 604) return;
    if (location.hash === "#/mushaf/" + page) location.hash = "#/mushaf/" + (page + 1);
    playAyah(page + 1, a.number + 1);
  });
}

function mushaf(n) {
  const page = Math.min(604, Math.max(1, Math.round(+n) || store.get("lastPage", 1)));
  if (location.hash !== "#/mushaf/" + page) history.replaceState(null, "", "#/mushaf/" + page);
  store.set("lastPage", page);
  const k = wird(), done = k.page >= k.target;
  const surah = DATA.surahPages.reduce((found, p, i) => p <= page ? i : found, 0);
  app.innerHTML = `<div class="row"><a class="btn" href="#/quran">الفهرس</a><select id="sr" style="width:auto">${DATA.surahs.map((s, i) => `<option value="${DATA.surahPages[i]}" ${i === surah ? "selected" : ""}>${i + 1}. ${s}</option>`).join("")}</select><input id="pg" type="number" min="1" max="604" value="${page}" style="width:90px" aria-label="رقم الصفحة"></div>
  <p class="center muted">${done ? "✅ أتممت ورد اليوم" : `ورد اليوم: من صفحة ${k.from} إلى ${k.target}`} · موضعك محفوظ</p>
  <div class="mushaf"><img id="img" alt="صفحة ${page} من مصحف المدينة" src="https://cdn.jsdelivr.net/gh/abarizqon/quran-pages-images@main/madani-hd/page${String(page).padStart(3, "0")}.png"><div id="txt"></div></div>
  <div class="row"><button id="prev">السابقة →</button><span>${page} / 604</span><button id="next" class="gold">← التالية</button></div>
  ${!done && page >= k.target ? '<div class="row"><button class="gold" id="fin">🔥 أتممت ورد اليوم</button></div>' : ""}
  ${box(`<label>القارئ</label><select id="rc">${options(RECITERS, store.get("reciter"))}</select><label>الآية</label><select id="ay"><option>جارٍ التحميل…</option></select><label><input type="checkbox" id="cont" style="width:auto" ${store.get("continue", true) ? "checked" : ""}> استمر في القراءة إلى النهاية</label><div class="row"><button class="gold" id="listen">▶ استمع من هذه الآية</button><button id="tf">📘 تفسير</button></div><div id="tafsir"></div>`)}`;
  const go = p => location.hash = "#/mushaf/" + Math.min(604, Math.max(1, p));
  $("#sr").onchange = e => go(+e.target.value);
  $("#pg").onchange = e => go(+e.target.value);
  $("#prev").onclick = () => go(page - 1);
  $("#next").onclick = () => go(page + 1);
  if ($("#fin")) $("#fin").onclick = () => { const s = wird(); s.page = Math.max(s.page, s.target); store.set("khatma", s); ignite("quran"); mushaf(page); };
  $("#rc").onchange = e => { store.set("reciter", e.target.value); if (!bar.hidden && playing && !player.paused) playAyah(page, +$("#ay").value); };
  $("#cont").onchange = e => store.set("continue", e.target.checked);
  let list = [];
  const mine = route;
  pageData(page).then(a => {
    if (mine !== route || !$("#ay")) return;
    list = a;
    $("#ay").innerHTML = a.map(x => `<option value="${x.number}">${DATA.surahs[x.surah.number - 1]} — آية ${x.numberInSurah}</option>`).join("");
    if (a.some(x => x.number === playing)) $("#ay").value = playing;
  }).catch(() => { if (mine === route && $("#ay")) $("#ay").innerHTML = "<option value=''>تعذّر تحميل الآيات</option>"; });
  // لو لم تُحمَّل صورة الصفحة نعرض النص
  $("#img").onerror = async () => {
    $("#img").hidden = true;
    const el = $("#txt");
    try { el.innerHTML = `<p class="ar">${(await pageData(page)).map(x => `<span class="ay" data-n="${x.number}">${esc(x.text)} ﴿${x.numberInSurah}﴾</span>`).join(" ")}</p>`; }
    catch { el.textContent = "تعذّر تحميل الصفحة، تأكد من الإنترنت"; }
  };
  $("#listen").onclick = () => { const num = +$("#ay").value; if (num) playAyah(page, num); };
  $("#tf").onclick = () => {
    const a = list.find(x => x.number === +$("#ay").value);
    if (!a) return;
    const s = a.surah.number, v = a.numberInSurah;
    $("#tafsir").innerHTML = `<label>اختر التفسير</label><select id="ts">${options(TAFSIRS, store.get("tafsir"))}</select><label><input type="checkbox" id="all" style="width:auto"> تفسير الصفحة كاملة بالترتيب</label><p class="ar">﴿${esc(a.text)}﴾</p><div id="tt"></div><a class="btn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(`تفسير سورة ${DATA.surahs[s - 1]} آية ${v} الشيخ مصطفى العدوي`)}">▶ شرح الشيخ مصطفى العدوي (يوتيوب)</a>`;
    const show = () => load($("#tt"), async () => {
      const slug = $("#ts").value;
      if (!$("#all").checked) return tafsirHtml(await tafsirOf(slug, s), v);
      const parts = [];
      for (const x of list) parts.push(`<p class="ar">﴿${esc(x.text)}﴾ <span class="muted">${DATA.surahs[x.surah.number - 1]} ${x.numberInSurah}</span></p>${tafsirHtml(await tafsirOf(slug, x.surah.number), x.numberInSurah)}`);
      return parts.join("<hr>");
    });
    $("#all").onchange = show;
    $("#ts").onchange = e => { store.set("tafsir", e.target.value); show(); };
    show();
  };
}

/* التلاوات: ندمج الأسماء المكررة */
const norm = s => s.replace(/[ً-ٟـ\s]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
function unique(list) {
  const map = new Map();
  for (const r of list) {
    const key = norm(r.name);
    if (!map.has(key)) map.set(key, {...r, moshaf: [...(r.moshaf || [])]});
    else map.get(key).moshaf.push(...(r.moshaf || []));
  }
  return [...map.values()];
}

/* الفيديو داخل الموقع */
function embedUrl(url) {
  try {
    const u = new URL(url);
    if (!/(^|\.)youtube\.com$|^youtu\.be$/.test(u.hostname)) return "";
    const ok = s => /^[\w-]+$/.test(s || "") ? s : "";
    const list = ok(u.searchParams.get("list"));
    if (list) return `https://www.youtube.com/embed/videoseries?list=${list}`;
    const v = ok(u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v"));
    return v ? `https://www.youtube.com/embed/${v}` : "";
  } catch { return ""; }
}

/* وردي من الذكر */
function dhikrWird() {
  const w = {day: dayKey(), items: [], ...store.get("dhikrWird", {})};
  if (w.day !== dayKey()) { w.day = dayKey(); w.items.forEach(i => i.n = 0); }
  return w;
}

Object.assign(pages, {
  "": function () {
    const progress = store.get("shuruh", {});
    const total = DATA.shuruh.reduce((s, x) => s + x[3], 0), seen = DATA.shuruh.reduce((s, x) => s + (progress[x[0]]?.n || 0), 0);
    const k = wird();
    app.innerHTML = `<div class="flames">${flame("quran", "ورد القرآن")}${flame("dhikr", "ورد الذكر")}${flame("account", "المحاسبة")}</div>
    <div class="hero"><h1>وذكّر</h1><p class="verse">﴿وَذَكِّرْ فَإِنَّ الذِّكْرَىٰ تَنفَعُ الْمُؤْمِنِينَ﴾</p><div class="row"><a class="btn gold" href="#/mushaf/${k.page >= k.target ? store.get("lastPage", 1) : k.from}">📖 ورد اليوم</a><a class="btn" href="#/mywird">📿 وردي من الذكر</a><a class="btn" href="#/sadaqa">صفحة صدقة جارية</a></div></div>
    ${box(`<b>رحلتك في طلب العلم</b><div class="bar"><i style="width:${seen / total * 100}%"></i></div><a class="muted" href="#/shuruh">${seen} من ${total} درسًا — تابع ←</a>`)}<div id="aya"></div>
    <div class="grid">${[["mushaf", "📖", "مصحف المدينة", "قراءة واستماع وتفسير"], ["quran", "🔎", "فهرس السور", "والبحث"], ["khatma", "🔥", "ختمتي", "وردك اليومي"], ["adhkar", "📿", "الأذكار", "النوم وبعد الصلاة وغيرها"], ["mywird", "🎯", "وردي من الذكر", "أنت تحدده"], ["account", "📋", "محاسبة النفس", "أعمال يومك"], ["bot", "✈️", "بوت تيليجرام", "ينشر الورد والأذكار"], ["tasbeeh", "⭕", "السبحة", "عامة"], ["duas", "🤲", "الأدعية", "من الكتاب والسنة"], ["sunnah", "📚", "السنة النبوية", "كتب الحديث"], ["shuruh", "🎓", "شروحات السنة", "مشاهدة ومتابعة"], ["prayer", "🕌", "المواقيت والقبلة", "حسب مدينتك"], ["recitations", "🎧", "التلاوات", "استماع للقرّاء"], ["radio", "📻", "الإذاعات", "بث مباشر"], ["asma", "✨", "أسماء الله الحسنى", ""], ["hijri", "🗓️", "التقويم ورمضان", "المناسبات"], ["sadaqa", "🌱", "صدقة جارية", "صفحة باسم من تحب"], ["poster", "🖼️", "بوستر دعاء", "صورة للمشاركة"]].map(([p, ...r]) => card("#/" + p, ...r)).join("")}</div>`;
    const day = Math.floor(Date.now() / 864e5) % 6236 + 1;
    load($("#aya"), async () => { const a = (await api(`${QURAN}/ayah/${day}/quran-uthmani`)).data; return box(`<p class="muted center">آية اليوم</p><p class="ar center">﴿${esc(a.text)}﴾</p><p class="muted center">${esc(a.surah.name)} — ${a.numberInSurah}</p>`); });
  },
  mushaf,
  quran() {
    app.innerHTML = `<h1>القرآن الكريم</h1><div class="row"><a class="btn gold" href="#/mushaf">📖 تابع من صفحة ${store.get("lastPage", 1)}</a></div>${box('<form id="f" class="row"><input id="q" placeholder="ابحث عن كلمة في القرآن" required><button class="gold">بحث</button></form>')}<div class="grid">${DATA.surahs.map((s, i) => card("#/mushaf/" + DATA.surahPages[i], i + 1, "سورة " + s, "صفحة " + DATA.surahPages[i])).join("")}</div>`;
    $("#f").onsubmit = e => { e.preventDefault(); location.hash = "#/search/" + encodeURIComponent($("#q").value.trim()); };
  },
  khatma() {
    const k = wird(), done = k.page >= k.target;
    app.innerHTML = `<h1>ختمتي</h1><div class="flames">${flame("quran", "ورد القرآن")}</div>` + box(`<p>وردك اليومي (صفحات)</p><select id="d">${[1, 2, 4, 5, 10, 20].map(n => `<option ${n === k.perDay ? "selected" : ""}>${n}</option>`).join("")}</select><div class="bar"><i style="width:${k.page / 604 * 100}%"></i></div><p>${k.page >= 604 ? "✅ اكتملت الختمة، تقبّل الله" : `قرأت ${k.page} من 604 صفحة`}</p><p>${done ? "✅ أتممت ورد اليوم" : `ورد اليوم: صفحة ${k.from} إلى ${k.target}`}</p><div class="row">${done ? "" : `<a class="btn gold" href="#/mushaf/${k.from}">اقرأ في المصحف</a>`}<button id="r">ختمة جديدة</button></div>`);
    $("#d").onchange = e => { const s = khatma(); s.perDay = +e.target.value; if (s.page < s.target) s.day = ""; store.set("khatma", s); pages.khatma(); };
    $("#r").onclick = () => { if (confirm("بدء ختمة جديدة؟")) { store.set("khatma", {perDay: khatma().perDay}); pages.khatma(); } };
  },
  adhkar() {
    app.innerHTML = `<h1>الأذكار</h1><div class="grid">${card("#/read/sleep", "🛌", "أذكار النوم", "مع العدّاد")}${card("#/read/prayer", "🕌", "أذكار بعد الصلاة", "مع العدّاد")}${card("#/read/morning", "☀️", "أذكار الصباح", "مع العدّاد")}${card("#/read/evening", "🌙", "أذكار المساء", "مع العدّاد")}</div><h2>أبواب حصن المسلم</h2><div id="l"></div>`;
    load($("#l"), async () => `<div class="grid">${Object.values(await api("https://www.hisnmuslim.com/api/ar/husn_ar.json"))[0].map(c => card("#/hisn/" + c.ID, "📖", esc(c.TITLE), "")).join("")}</div>`);
  },
  read(kind) {
    const names = {sleep: "أذكار النوم", prayer: "الأذكار بعد الصلاة", morning: "أذكار الصباح", evening: "أذكار المساء"};
    if (!Object.hasOwn(names, kind)) kind = "morning";
    const list = DATA.adhkar[kind];
    let i = 0, left = list[0].count;
    const draw = () => {
      app.innerHTML = `<h1>${names[kind]}</h1>` + box(`<p class="muted">${i + 1} من ${list.length}</p><div class="bar"><i style="width:${(i + 1) / list.length * 100}%"></i></div><p class="ar center" id="z">${esc(list[i].text)}</p><button class="big" id="c">${left || "✓"}</button><div class="row"><button id="p">السابق</button><button id="n">التالي</button></div>`);
      const go = d => { i = Math.max(0, Math.min(list.length - 1, i + d)); left = list[i].count; draw(); };
      $("#c").onclick = () => { if (left) left--; if (!left && i < list.length - 1) go(1); else draw(); };
      $("#p").onclick = () => go(-1);
      $("#n").onclick = () => go(1);
      const at = i, ref = list[i].ref, el = $("#z");
      if (ref) api(`${QURAN}/ayah/${ref}/quran-uthmani`).then(r => { if (at === i) el.textContent = r.data.text; }).catch(() => {});
    };
    draw();
  },
  tasbeeh() {
    let n = 0;
    app.innerHTML = `<h1>السبحة العامة</h1><p class="center muted">سبّح بما شئت</p><button class="big" id="c"></button><p class="center" id="t"></p><div class="row"><button id="r">تصفير العدّاد</button><a class="btn" href="#/mywird">وردي من الذكر</a></div>`;
    const draw = () => { $("#c").textContent = n; $("#t").textContent = "مجموع تسبيحاتك: " + store.get("total", 0); };
    $("#c").onclick = () => { n++; store.set("total", store.get("total", 0) + 1); draw(); };
    $("#r").onclick = () => { n = 0; draw(); };
    draw();
  },
  mywird() {
    const w = dhikrWird();
    app.innerHTML = `<h1>وردي من الذكر</h1><div class="flames">${flame("dhikr", "ورد الذكر")}</div><div class="grid">${["morning", "evening"].map(k => `<button class="card" data-az="${k}"><b>${k === "morning" ? "☀️ أذكار الصباح" : "🌙 أذكار المساء"}</b><span class="muted">${dayRecord(dayKey())[k] ? "✅ تمت اليوم" : "من وردك — اضغط للقراءة"}</span></button>`).join("")}</div><br>` + w.items.map((it, i) => box(`<p class="ar center">${esc(it.text)}</p><div class="bar"><i style="width:${Math.min(100, it.n / it.target * 100)}%"></i></div><p class="center">${it.n} / ${it.target} ${it.n >= it.target ? "✅" : ""}</p><div class="row"><button class="gold" data-add="${i}" style="min-width:60%;padding:18px">+1</button><button data-del="${i}">حذف</button></div>`)).join("") + box(`<b>أضف إلى وردك</b><form id="f"><input id="x" maxlength="200" placeholder="الذكر، مثل: سبحان الله وبحمده" required><input id="g" type="number" min="1" max="100000" placeholder="العدد المطلوب يوميًا" required><button class="gold">إضافة</button></form>`);
    const save = () => { store.set("dhikrWird", w); const y = scrollY; pages.mywird(); scrollTo(0, y); };
    $$("[data-add]").forEach(b => b.onclick = () => {
      w.items[b.dataset.add].n++;
      store.set("dhikrWird", w);
      if (w.items.every(it => it.n >= it.target)) ignite("dhikr");
      save();
    });
    $$("[data-az]").forEach(b => b.onclick = () => {
      const k = b.dataset.az;
      openAdhkar(k === "morning" ? "أذكار الصباح" : "أذكار المساء", async () => DATA.adhkar[k], () => { markDay(dayKey(), k, true); ignite("dhikr"); pages.mywird(); });
    });
    $$("[data-del]").forEach(b => b.onclick = () => { w.items.splice(b.dataset.del, 1); save(); });
    $("#f").onsubmit = e => { e.preventDefault(); const text = $("#x").value.trim(), target = Math.round(+$("#g").value); if (text && target > 0) { w.items.push({text, target, n: 0}); save(); } };
  },
  recitations() {
    app.innerHTML = `<h1>التلاوات</h1>${box('<input id="q" placeholder="ابحث عن قارئ">')}<div id="s"></div><div id="l" class="grid"></div>`;
    let list = [];
    load($("#l"), async () => { list = unique((await api(MP3 + "/reciters?language=ar")).reciters); return list.map((r, i) => `<button class="card" data-i="${i}">${esc(r.name)}</button>`).join(""); }).then(ok => {
      if (!ok) return;
      $("#q").oninput = e => $$("[data-i]").forEach(b => b.hidden = !norm(b.textContent).includes(norm(e.target.value)));
      const open = (r, m) => {
        const moshaf = r.moshaf[m], surahs = moshaf.surah_list.split(",").map(Number);
        $("#s").innerHTML = box(`<div class="row" style="justify-content:space-between"><b>${esc(r.name)}</b><button id="x">✕</button></div>${r.moshaf.length > 1 ? `<select id="m">${r.moshaf.map((x, i) => `<option value="${i}" ${i === m ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>` : ""}<div class="juz">${surahs.map(n => `<button data-s="${n}">${DATA.surahs[n - 1]}</button>`).join("")}</div>`);
        const start = i => {
          const n = surahs[i];
          play(moshaf.server + String(n).padStart(3, "0") + ".mp3", `${r.name} — سورة ${DATA.surahs[n - 1]}`, () => i + 1 < surahs.length && start(i + 1));
        };
        $$("[data-s]").forEach(b => b.onclick = () => start(surahs.indexOf(+b.dataset.s)));
        $("#x").onclick = () => $("#s").innerHTML = "";
        if ($("#m")) $("#m").onchange = e => open(r, +e.target.value);
      };
      $$("[data-i]").forEach(b => b.onclick = () => { open(list[b.dataset.i], 0); scrollTo(0, 0); });
    });
  },
  radio() {
    app.innerHTML = `<h1>الإذاعات</h1><div id="l" class="grid"></div>`;
    load($("#l"), async () => unique((await api(MP3 + "/radios?language=ar")).radios).map(r => `<button class="card" data-u="${esc(r.url)}">▶ ${esc(r.name)}</button>`).join(""))
      .then(ok => ok && $$("[data-u]").forEach(b => b.onclick = () => play(b.dataset.u, b.textContent.slice(2))));
  },
  shuruh() {
    const progress = store.get("shuruh", {});
    const done = DATA.shuruh.filter(([id, , , total]) => progress[id]?.n >= total).length;
    app.innerHTML = `<h1>شروحات كتب السنة والعلم</h1><p class="center muted">اكتمل ${done} من ${DATA.shuruh.length}</p>` + (location.protocol === "file:" ? box('⚠️ لتشغيل الفيديو داخل الموقع افتحه بملف «تشغيل.bat» أو بعد رفعه على الإنترنت.') : "") + DATA.shuruh.map(([id, book, sheikh, total, url, note]) => {
      const p = progress[id] || {n: 0}, pct = Math.floor(p.n / total * 100);
      const yt = url || "https://www.youtube.com/results?search_query=" + encodeURIComponent(`شرح ${book} ${sheikh}`);
      return box(`<b>${book}</b> <span class="muted">— الشيخ ${sheikh}</span><div class="bar"><i style="width:${pct}%"></i></div><p>${p.n >= total ? "✅ اكتمل الشرح، بارك الله فيك" : `${p.n} من ${total} درسًا · ${pct}%`}</p>${note && note !== "القائمة" ? `<p class="muted">الفيديو المتاح: ${note}</p>` : ""}<div class="row" data-id="${id}" data-total="${total}">${url ? `<button class="gold" data-play="${esc(embedUrl(url))}">▶ شاهد هنا</button>` : ""}<a class="btn" href="${esc(yt)}" target="_blank" rel="noopener">يوتيوب ↗</a><button data-a="next">أنهيت درسًا ✓</button><button data-a="set">وصلت إلى…</button></div><div class="v"></div>`);
    }).join("");
    $$("[data-play]").forEach(b => b.onclick = () => {
      const v = b.closest(".box").querySelector(".v"), open = v.firstChild;
      $$(".v").forEach(x => x.innerHTML = "");
      if (!open) v.innerHTML = `<iframe class="video" src="${esc(b.dataset.play)}" title="الدرس" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    });
    $$("[data-a]").forEach(b => b.onclick = () => {
      const {id, total} = b.parentElement.dataset;
      const all = store.get("shuruh", {}), p = all[id] || {n: 0};
      if (b.dataset.a === "next") p.n++;
      else { const v = prompt("رقم آخر درس أنهيته", p.n); if (v === null) return; p.n = Math.round(+v) || 0; }
      p.n = Math.max(0, Math.min(+total, p.n));
      all[id] = p; store.set("shuruh", all);
      const y = scrollY; pages.shuruh(); scrollTo(0, y);
    });
  }
});

document.getElementById("nav").innerHTML = [["", "الرئيسية"], ["mushaf", "المصحف"], ["quran", "السور"], ["adhkar", "الأذكار"], ["mywird", "وردي"], ["account", "المحاسبة"], ["jannah", "جنتك"], ["sunnah", "السنة"], ["shuruh", "الشروحات"], ["recitations", "التلاوات"], ["prayer", "المواقيت"], ["sadaqa", "صدقة جارية"], ["bot", "البوت"]].map(([k, t]) => `<a href="#/${k}">${t}</a>`).join("");
document.documentElement.classList.toggle("light", store.get("light", false));
document.getElementById("theme").onclick = () => store.set("light", document.documentElement.classList.toggle("light"));
