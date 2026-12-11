/* كتب الحديث بأسماء الأبواب */
const BOOKS = {bukhari: ["صحيح البخاري", "the_9_books"], muslim: ["صحيح مسلم", "the_9_books"], abudawud: ["سنن أبي داود", "the_9_books"], tirmidhi: ["جامع الترمذي", "the_9_books"], nasai: ["سنن النسائي", "the_9_books"], ibnmajah: ["سنن ابن ماجه", "the_9_books"], malik: ["موطأ مالك", "the_9_books"], nawawi40: ["الأربعون النووية", "forties"], qudsi40: ["الأربعون القدسية", "forties"]};
async function bookData(key) {
  const path = `db/by_book/${BOOKS[key][1]}/${key}.json`;
  try { return await api(`https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@main/${path}`); }
  catch { return api(`https://raw.githubusercontent.com/AhmedBaset/hadith-json/main/${path}`); }
}
pages.sunnah = function (book, chapter, pageNo) {
  if (!Object.hasOwn(BOOKS, book)) {
    app.innerHTML = `<h1>السنة النبوية</h1><div class="row"><a class="btn gold" href="#/shuruh">شروحات كتب السنة</a></div><div class="grid">${Object.entries(BOOKS).map(([k, v]) => card(`#/sunnah/${k}`, "📚", v[0], "")).join("")}</div>`;
    return;
  }
  app.innerHTML = `<h1>${BOOKS[book][0]}</h1><div class="row"><a class="btn" href="#/sunnah">الكتب</a>${chapter ? `<a class="btn" href="#/sunnah/${book}">الأبواب</a>` : ""}</div><div id="l"></div>`;
  load($("#l"), async () => {
    const data = await bookData(book);
    const chapters = data.chapters.length ? data.chapters : [{id: 0, arabic: BOOKS[book][0]}];
    if (chapter === undefined) return `<div class="grid">${chapters.map(c => card(`#/sunnah/${book}/${c.id}`, "📗", esc(c.arabic), data.hadiths.filter(h => !data.chapters.length || h.chapterId === c.id).length + " حديثًا")).join("")}</div>`;
    const c = chapters.find(x => String(x.id) === chapter) || chapters[0];
    const all = data.hadiths.filter(h => !data.chapters.length || h.chapterId === c.id);
    const total = Math.max(1, Math.ceil(all.length / 30)), n = Math.min(total, Math.max(1, +pageNo || 1));
    const nav = total > 1 ? `<div class="row">${n > 1 ? `<a class="btn" href="#/sunnah/${book}/${c.id}/${n - 1}">السابق</a>` : ""}<span>${n} / ${total}</span>${n < total ? `<a class="btn gold" href="#/sunnah/${book}/${c.id}/${n + 1}">التالي</a>` : ""}</div>` : "";
    return `<h2 class="center">${esc(c.arabic)}</h2>` + all.slice((n - 1) * 30, n * 30).map(h => box(`<p class="muted">حديث ${esc(h.idInBook ?? h.id)}</p><p class="ar">${esc(h.arabic)}</p>`)).join("") + nav;
  });
};

/* نافذة الأذكار مع العدّادات */
async function openAdhkar(title, getItems, onDone) {
  document.querySelector("dialog")?.remove();
  const d = document.createElement("dialog");
  d.innerHTML = `<div class="row" style="justify-content:space-between"><h2>${esc(title)}</h2><button data-x aria-label="إغلاق">✕</button></div><div data-body><p class="center muted">جارٍ التحميل…</p></div>`;
  d.querySelector("[data-x]").onclick = () => d.close();
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
  const body = d.querySelector("[data-body]");
  let items;
  try { items = await getItems(); if (!items.length) throw 0; }
  catch { body.innerHTML = '<p class="center">تعذّر تحميل هذه الأذكار، تأكد من الإنترنت.</p>'; return; }
  const left = items.map(z => z.count);
  body.innerHTML = items.map((z, i) => `<button class="zk" data-z="${i}"><span class="badge">0 / ${z.count}</span><span class="ar">${esc(z.text)}</span></button>`).join("");
  body.querySelectorAll("[data-z]").forEach(b => b.onclick = () => {
    const i = +b.dataset.z;
    if (!left[i]) return;
    left[i]--;
    b.querySelector(".badge").textContent = `${items[i].count - left[i]} / ${items[i].count}`;
    if (!left[i]) b.classList.add("done");
    if (left.every(x => !x)) { d.close(); onDone && onDone(); }
  });
  // آيات تُجلب من المصحف
  items.forEach((z, i) => z.ref && api(`${QURAN}/ayah/${z.ref}/quran-uthmani`).then(r => body.querySelector(`[data-z="${i}"] .ar`).textContent = r.data.text).catch(() => {}));
}
// أبواب حصن المسلم التي يحتوي عنوانها على إحدى الكلمات
async function hisnItems(words) {
  const index = Object.values(await api("https://www.hisnmuslim.com/api/ar/husn_ar.json"))[0];
  const chapters = index.filter(c => words.some(w => norm(c.TITLE).includes(norm(w))));
  const lists = await Promise.all(chapters.map(c => api(`https://www.hisnmuslim.com/api/ar/${+c.ID}.json`)));
  return lists.flatMap(l => Object.values(l)[0]).map(z => ({text: z.ARABIC_TEXT || z.Text, count: +z.REPEAT || 1}));
}

/* المحاسبة */
const dayRecord = date => store.get("acc:" + date, {});
function markDay(date, id, value) { const r = dayRecord(date); if (value) r[id] = true; else delete r[id]; store.set("acc:" + date, r); }
const local = k => async () => DATA.adhkar[k];
const hisn = (...w) => () => hisnItems(w);
// [المعرّف، الاسم، النقاط، الأذكار إن وجدت]
const prayerItems = (p, after) => [[p + "-j", "الجماعة الأولى", 2], [p + "-a", "أذكار بعد الصلاة", 2, local("prayer")], ...(after ? [[p + "-s", "السنة البعدية", 2]] : [])];
const SECTIONS = [
  ["الفجر", [["wake", "أذكار الاستيقاظ", 2, local("wake")], ["fajr-s", "سنة الفجر", 2], ["fajr-j", "الجماعة الأولى", 2], ["fajr-a", "أذكار بعد الصلاة", 2, local("prayer")], ["morning", "أذكار الصباح", 2, local("morning")], ["duha", "صلاة الضحى", 2]]],
  ["الظهر", [["dhuhr-b", "السنة القبلية", 2], ...prayerItems("dhuhr", true)]],
  ["العصر", [...prayerItems("asr", false), ["evening", "أذكار المساء", 2, local("evening")]]],
  ["المغرب", prayerItems("maghrib", true)],
  ["العشاء", prayerItems("isha", true)],
  ["قيام الليل والوتر", [["qiyam", "ركعتان قيام ليل", 4], ["night-wird", "ورد الليل", 4], ["witr", "الوتر", 1]]],
  ["القرآن والصيام", [["hifz", "حفظ نصف صفحة", 2], ["tilawa", "ورد التلاوة", 2], ["fast", "صيام تطوع", 2]]],
  ["أذكار متنوعة", [["khala", "الخلاء", 2, hisn("الخلاء")], ["thawb", "لبس الثوب وخلعه", 2, hisn("الثوب")], ["wudu", "الوضوء", 2, hisn("الوضوء")], ["home", "دخول المنزل والخروج", 2, hisn("المنزل")], ["masjid", "دخول المسجد والخروج", 2, hisn("دخول المسجد", "الخروج من المسجد")], ["walk", "المشي إلى المسجد", 2, hisn("الذهاب إلى المسجد")], ["food", "الأكل والشرب", 2, hisn("الطعام")], ["ride", "الركوب", 2, hisn("الركوب")], ["sleep", "قبل النوم", 2, local("sleep")]]]
];
const FRIDAY = ["أعمال الجمعة", [["fitra", "سنن الفطرة", 1], ["ghusl", "غسل الجمعة", 1], ["tib", "الطيب", 1], ["siwak", "السواك", 1], ["early", "التبكير للمسجد", 1], ["kahf", "سورة الكهف", 1], ["salah100", "الصلاة على النبي 100 مرة", 1]]];

pages.account = function (date) {
  if (!/^\d{4}-\d\d-\d\d$/.test(date || "")) date = dayKey();
  const sections = new Date(date + "T12:00").getDay() === 5 ? [...SECTIONS, FRIDAY] : SECTIONS;
  const rec = dayRecord(date), items = sections.flatMap(s => s[1]);
  const pct = Math.round(items.reduce((s, x) => s + (rec[x[0]] ? x[2] : 0), 0) / items.reduce((s, x) => s + x[2], 0) * 100);
  app.innerHTML = `<h1>محاسبة النفس</h1><div class="flames">${flame("account", "المحاسبة")}</div><div class="row"><input id="day" type="date" value="${date}" max="${dayKey()}" style="width:auto" aria-label="اليوم"></div>
  ${box(`<div class="row" style="justify-content:space-between"><b>إجمالي التقدم</b><b>${pct}%</b></div><div class="bar"><i style="width:${pct}%"></i></div><p class="muted">تشتعل الشرارة عند بلوغ 80% في اليوم</p>`)}` + sections.map(([name, list]) => box(`<b>${name}</b><div class="tiles">${list.map(([id, t, pts, adh]) => `<div class="tile ${rec[id] ? "done" : ""}"><button data-t="${id}" aria-pressed="${!!rec[id]}">${t}<small>${pts}</small></button>${adh ? `<button class="q" data-q="${id}" aria-label="عرض ${t}">؟</button>` : ""}</div>`).join("")}</div>`)).join("");
  const redraw = () => { const y = scrollY; pages.account(date); scrollTo(0, y); };
  const set = (id, value) => {
    markDay(date, id, value);
    const now = dayRecord(date);
    const score = items.reduce((s, x) => s + (now[x[0]] ? x[2] : 0), 0) / items.reduce((s, x) => s + x[2], 0);
    if (date === dayKey() && score >= .8) ignite("account");
    redraw();
  };
  $("#day").onchange = e => e.target.value && (location.hash = "#/account/" + e.target.value);
  $$("[data-t]").forEach(b => b.onclick = () => set(b.dataset.t, !rec[b.dataset.t]));
  $$("[data-q]").forEach(b => b.onclick = () => {
    const [id, title, , get] = items.find(x => x[0] === b.dataset.q);
    openAdhkar(title, get, () => set(id, true));
  });
};

const botName = /^[A-Za-z0-9_]{5,32}$/.test(window.BOT_USERNAME || "") ? window.BOT_USERNAME : "";
pages.bot = function () {
  const link = "https://t.me/" + botName;
  app.innerHTML = `<h1>بوت تيليجرام</h1>` + box(`<p class="center">ينشر في مجموعتك أو قناتك تلقائيًا: ورد القرآن، وأذكار الصباح والمساء، وأذكارًا متنوعة، وآيات وأحاديث.</p>${botName
    ? `<div class="row"><a class="btn gold" href="${link}" target="_blank" rel="noopener">✈️ افتح البوت</a><a class="btn" href="${link}?startchannel&admin=post_messages" target="_blank" rel="noopener">➕ أضف إلى قناة</a><a class="btn" href="${link}?startgroup=on" target="_blank" rel="noopener">👥 أضف إلى مجموعة</a></div><p class="muted center">لوحة التحكم داخل البوت: زر «⚙️ لوحة التحكم».</p>`
    : '<p class="center">لتفعيل الأزرار شغّل البوت مرة واحدة ثم حدّث الصفحة.</p>'}`);
};
// بطاقة البوت وروابطه تفتح تيليجرام مباشرة
document.addEventListener("click", e => {
  if (botName && e.target.closest('a[href="#/bot"]')) { e.preventDefault(); window.open("https://t.me/" + botName, "_blank", "noopener"); }
});

addEventListener("hashchange", () => { document.querySelector("dialog")?.remove(); router(); });
router();
