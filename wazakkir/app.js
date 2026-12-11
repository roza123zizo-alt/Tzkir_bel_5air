const app = document.getElementById("app");
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("wz:" + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("wz:" + k, JSON.stringify(v)); } catch {} }
};
const cache = {};
async function api(url) {
  if (!cache[url]) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    cache[url] = JSON.parse((await r.text()).replace(/^﻿/, ""));
  }
  return cache[url];
}
const QURAN = "https://api.alquran.cloud/v1", MP3 = "https://mp3quran.net/api/v3";
const HADITH = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions";
const today = () => new Date().toLocaleDateString("en-CA");
const box = h => `<div class="box">${h}</div>`;
const card = (href, ic, title, sub) => `<a class="card" href="${href}"><span class="ic">${ic}</span><b>${title}</b><span class="muted">${sub}</span></a>`;
let route = 0; // لتجاهل ردود الشبكة المتأخرة بعد تغيير الصفحة
async function load(el, fn) {
  const mine = route;
  el.innerHTML = '<p class="center muted">جارٍ التحميل…</p>';
  try { const html = await fn(); if (mine === route) el.innerHTML = html; return mine === route; }
  catch { if (mine === route) el.innerHTML = box('<p class="center">تعذّر التحميل. تأكد من الإنترنت ثم أعد المحاولة.</p>'); return false; }
}

const pages = {
  search(word) {
    app.innerHTML = `<h1>نتائج البحث</h1><div id="l"></div>`;
    load($("#l"), async () => {
      const r = (await api(`${QURAN}/search/${encodeURIComponent(decodeURIComponent(word))}/all/quran-simple-clean`)).data.matches;
      return r.slice(0, 100).map(m => box(`<p class="ar">${esc(m.text)}</p><a class="muted" href="#/surah/${m.surah.number}">${esc(m.surah.name)} — ${m.numberInSurah}</a>`)).join("") || box("لا توجد نتائج");
    });
  },
  surah(n) {
    app.innerHTML = `<div class="row"><a class="btn" href="#/quran">الفهرس</a><button id="t">التفسير الميسر</button></div><div id="l"></div>`;
    const show = tafsir => load($("#l"), async () => {
      const q = (await api(`${QURAN}/surah/${+n}/quran-uthmani`)).data;
      const t = tafsir && (await api(`${QURAN}/surah/${+n}/ar.muyassar`)).data.ayahs;
      return `<h1>${esc(q.name)}</h1>` + box(t
        ? q.ayahs.map((a, i) => `<p class="ar">${esc(a.text)} ﴿${a.numberInSurah}﴾</p><p class="muted">${esc(t[i].text)}</p>`).join("")
        : `<p class="ar">${q.ayahs.map(a => `${esc(a.text)} ﴿${a.numberInSurah}﴾`).join(" ")}</p>`);
    });
    let on = false;
    $("#t").onclick = () => show(on = !on);
    show(false);
  },
  hisn(id) {
    app.innerHTML = `<div class="row"><a class="btn" href="#/adhkar">كل الأبواب</a></div><div id="l"></div>`;
    load($("#l"), async () => {
      const [title, list] = Object.entries(await api(`https://www.hisnmuslim.com/api/ar/${+id}.json`))[0];
      return `<h1>${esc(title)}</h1>` + list.map(z => box(`<p class="ar">${esc(z.ARABIC_TEXT || z.Text)}</p><p class="muted">التكرار: ${+z.REPEAT || 1}</p>`)).join("");
    });
  },
  duas() {
    app.innerHTML = `<h1>الدعاء من الكتاب والسنة</h1><h2>من السنة</h2>${DATA.sunnahDuas.map(d => box(`<p class="ar">${d}</p>`)).join("")}<h2>من القرآن الكريم</h2><p class="muted center">تُعرض الآية كاملة كما في المصحف</p><div id="l"></div>`;
    load($("#l"), async () => (await Promise.all(DATA.quranDuas.map(r => api(`${QURAN}/ayah/${r}/quran-uthmani`)))).map(({data: a}) => box(`<p class="ar">﴿${esc(a.text)}﴾</p><p class="muted">${esc(a.surah.name)} — ${a.numberInSurah}</p>`)).join(""));
  },
  prayer() {
    const cities = {"القاهرة": [30.044, 31.236], "الإسكندرية": [31.2, 29.919], "المنصورة": [31.041, 31.381], "أسيوط": [27.181, 31.184], "أسوان": [24.089, 32.9], "مكة المكرمة": [21.423, 39.826], "المدينة المنورة": [24.47, 39.61]};
    app.innerHTML = `<h1>مواقيت الصلاة والقبلة</h1>${box(`<select id="c"><option value="">اختر مدينتك</option>${Object.keys(cities).map(c => `<option>${c}</option>`).join("")}</select><button id="g">استخدم موقعي</button>`)}<div id="l"></div>`;
    const show = (lat, lon) => {
      store.set("place", [lat, lon]);
      const rad = Math.PI / 180, dl = (39.8262 - lon) * rad;
      const qibla = (Math.atan2(Math.sin(dl), Math.cos(lat * rad) * Math.tan(21.4225 * rad) - Math.sin(lat * rad) * Math.cos(dl)) / rad + 360) % 360;
      load($("#l"), async () => {
        const d = new Date(), date = [d.getDate(), d.getMonth() + 1, d.getFullYear()].join("-");
        const t = (await api(`https://api.aladhan.com/v1/timings/${date}?latitude=${lat}&longitude=${lon}&method=5`)).data.timings;
        return box([["Fajr", "الفجر"], ["Sunrise", "الشروق"], ["Dhuhr", "الظهر"], ["Asr", "العصر"], ["Maghrib", "المغرب"], ["Isha", "العشاء"]].map(([k, n]) => `<div class="row" style="justify-content:space-between"><b>${n}</b><span>${esc(t[k])}</span></div>`).join("")) + box(`<p class="center">🕋 القبلة: ${qibla.toFixed(1)}° من الشمال مع عقارب الساعة</p>`);
      });
    };
    $("#c").onchange = e => e.target.value && show(...cities[e.target.value]);
    $("#g").onclick = () => navigator.geolocation?.getCurrentPosition(p => show(p.coords.latitude, p.coords.longitude), () => alert("تعذّر تحديد الموقع، اختر مدينتك"));
    const saved = store.get("place"); if (saved) show(...saved);
  },
  asma() {
    app.innerHTML = `<h1>أسماء الله الحسنى</h1><div id="l"></div>`;
    load($("#l"), async () => `<div class="grid">${(await api("https://api.aladhan.com/v1/asmaAlHusna")).data.map(a => `<div class="card center ar">${esc(a.name)}</div>`).join("")}</div>`);
  },
  hijri() {
    const f = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {day: "numeric", month: "long", year: "numeric"});
    const m = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {month: "numeric", day: "numeric"});
    const parts = d => Object.fromEntries(m.formatToParts(d).map(p => [p.type, +p.value]));
    const next = (month, day) => { for (let i = 0; i < 400; i++) { const d = new Date(Date.now() + i * 864e5), p = parts(d); if (p.month === month && p.day === day) return [i, d]; } return [0, new Date()]; };
    app.innerHTML = `<h1>التقويم الهجري ورمضان</h1>${box(`<p class="ar center">${f.format(new Date())}</p>`)}<div class="grid">${[["رمضان", 9, 1], ["عيد الفطر", 10, 1], ["يوم عرفة", 12, 9], ["عيد الأضحى", 12, 10], ["عاشوراء", 1, 10]].map(([n, mo, day]) => { const [i, d] = next(mo, day); return `<div class="card"><b>${n}</b>${i ? `بعد ${i} يومًا` : "اليوم"}<br><span class="muted">${d.toLocaleDateString("ar-EG")}</span></div>`; }).join("")}</div><p class="muted center">حساب أم القرى؛ قد يختلف يومًا حسب رؤية الهلال.</p>`;
  },
  poster() {
    app.innerHTML = `<h1>بوستر دعاء للمتوفى</h1>${box(`<input id="n" maxlength="40" placeholder="اسم المتوفى"><select id="g"><option value="">رجل</option><option value="1">امرأة</option></select><select id="t"><option value="#121433,#e9b44c,#f4f1e8">كحلي وذهبي</option><option value="#fbf7ee,#8a5a0a,#222222">رملي</option><option value="#0b0b0b,#d9c07a,#ffffff">أسود</option></select><div class="row"><button class="gold" id="m">اصنع البوستر</button></div>`)}<canvas id="cv" width="1080" height="1350" hidden></canvas><div class="row"><a class="btn" id="dl" download="dua.png" hidden>تحميل الصورة</a></div>`;
    $("#m").onclick = async () => {
      const name = $("#n").value.trim(); if (!name) return $("#n").focus();
      await document.fonts.load("40px Amiri", name).catch(() => {});
      const female = !!$("#g").value, [bg, gold, ink] = $("#t").value.split(","), cv = $("#cv"), x = cv.getContext("2d");
      x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);
      x.strokeStyle = gold; x.lineWidth = 4; x.strokeRect(40, 40, 1000, 1270); x.strokeRect(56, 56, 968, 1238);
      x.textAlign = "center"; x.direction = "rtl";
      const wrap = (text, y, size, color) => {
        x.font = `${size}px Amiri, serif`; x.fillStyle = color;
        let line = "";
        for (const w of text.split(" ")) {
          if (line && x.measureText(line + " " + w).width > 880) { x.fillText(line, 540, y); y += size * 1.9; line = w; }
          else line = line ? line + " " + w : w;
        }
        x.fillText(line, 540, y); return y + size * 1.9;
      };
      let y = wrap("ادعوا " + (female ? "لها" : "له") + " بالرحمة والمغفرة", 300, 44, ink);
      y = wrap(name, y + 30, 76, gold);
      y = wrap(female ? "رحمها الله" : "رحمه الله", y - 30, 40, ink);
      wrap(memorialDua(female), y + 50, 40, ink);
      cv.hidden = false; $("#dl").href = cv.toDataURL("image/png"); $("#dl").hidden = false;
    };
  },
  sadaqa: sadaqaWizard,
  m(data) {
    let m;
    try { m = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(data.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)))); } catch {}
    if (!m?.name) { app.innerHTML = box("الرابط غير صحيح"); return; }
    app.innerHTML = `<iframe style="height:85vh" title="صفحة الصدقة الجارية"></iframe>`;
    $("iframe").srcdoc = memorialPage({name: String(m.name), female: !!m.female, title: String(m.title || ""), page: String(m.page || "")});
  }
};

function sadaqaWizard() {
  const m = {name: "", female: false, photo: "", title: "", page: ""};
  let step = 0;
  const steps = [
    () => `<p>عن من هذه الصدقة الجارية؟</p><input id="name" maxlength="60" placeholder="الاسم" value="${esc(m.name)}"><select id="female"><option value="">رجل</option><option value="1" ${m.female ? "selected" : ""}>امرأة</option></select>`,
    () => `<p>هل توجد صورة؟ (اختياري — يمكنك التخطي)</p><input id="photo" type="file" accept="image/*">${m.photo ? `<img class="preview" src="${m.photo}" width="160"><button id="nophoto">إزالة الصورة</button>` : ""}`,
    () => `<p>العنوان الظاهر في الصفحة</p><input id="title" maxlength="100" value="${esc(m.title || memorialTitle(m))}"><p>اسم الصفحة (يظهر في تبويب المتصفح)</p><input id="page" maxlength="60" value="${esc(m.page || "صدقة جارية — " + m.name)}">`,
    () => `<p class="center">معاينة صفحتك</p><iframe title="معاينة"></iframe><div class="row"><button class="gold" id="dl">⬇ تحميل موقعك (index.html)</button><button id="link">نسخ رابط الصفحة</button></div><p class="muted">الملف يحتوي الصورة وجاهز للرفع على أي استضافة مجانية. الرابط لا يحمل الصورة، ويعمل للآخرين بعد رفع موقع «وذكّر» على الإنترنت.</p><input id="out" readonly hidden>`
  ];
  const read = () => {
    if (step === 0) { m.name = $("#name").value.trim(); m.female = !!$("#female").value; }
    if (step === 2) {
      // نحفظ العنوان فقط إن غيّره المستخدم، حتى يتبع الاسم لو رجع وعدّله
      const t = $("#title").value.trim(), p = $("#page").value.trim();
      m.title = t === memorialTitle({...m, title: ""}) ? "" : t;
      m.page = p === "صدقة جارية — " + m.name ? "" : p;
    }
  };
  const draw = () => {
    app.innerHTML = `<h1>أنشئ صفحة صدقة جارية</h1>` + box(`<p class="muted">الخطوة ${step + 1} من ${steps.length}</p><div class="bar"><i style="width:${(step + 1) / steps.length * 100}%"></i></div>${steps[step]()}<div class="row">${step ? '<button id="back">رجوع</button>' : ""}${step < 3 ? '<button class="gold" id="next">التالي</button>' : ""}</div>`);
    if (step) $("#back").onclick = () => { read(); step--; draw(); };
    if (step < 3) $("#next").onclick = () => { read(); if (!m.name) return $("#name").focus(); step++; draw(); };
    if (step === 1) {
      $("#photo").onchange = async e => {
        try {
          const img = await createImageBitmap(e.target.files[0]), k = Math.min(1, 600 / Math.max(img.width, img.height));
          const c = Object.assign(document.createElement("canvas"), {width: img.width * k, height: img.height * k});
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          m.photo = c.toDataURL("image/jpeg", .85); draw();
        } catch { alert("تعذّر قراءة الصورة، جرّب صورة JPG أو PNG"); }
      };
      if (m.photo) $("#nophoto").onclick = () => { m.photo = ""; draw(); };
    }
    if (step === 3) {
      $("iframe").srcdoc = memorialPage(m);
      $("#dl").onclick = () => {
        const url = URL.createObjectURL(new Blob([memorialPage(m)], {type: "text/html"}));
        Object.assign(document.createElement("a"), {href: url, download: "index.html"}).click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };
      $("#link").onclick = () => {
        const bytes = new TextEncoder().encode(JSON.stringify({name: m.name, female: m.female, title: m.title, page: m.page}));
        const code = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_");
        const out = $("#out"); out.value = location.href.split("#")[0] + "#/m/" + code; out.hidden = false; out.select();
        navigator.clipboard?.writeText(out.value).catch(() => {});
      };
    }
  };
  draw();
}

function router() {
  route++;
  const [name = "", ...args] = location.hash.replace(/^#\/?/, "").split("/");
  document.querySelectorAll("#nav a").forEach(l => l.classList.toggle("on", l.hash === "#/" + name));
  pages[Object.hasOwn(pages, name) ? name : ""](...args);
  scrollTo(0, 0);
}
