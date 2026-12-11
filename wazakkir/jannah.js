/* جنتك: عالم مفتوح مرتبط بالمحاسبة وبالأذكار
   - على كل إنسان 360 صدقة (مفصل) كل يوم، والضحى تجزئ عن الكل (رواه مسلم)
   - 12 ركعة سنة رواتب في اليوم = بيت في الجنة (رواه مسلم)، يُبنى على مراحل
   - كل ذكر تضغطه يزرع شيئًا في جنتك */
const JN = {W: 2400, H: 1600, SPEED: 230, MAX_ITEMS: 500};
const HOUSE_STEPS = [ // بالترتيب: معرّف المحاسبة، الاسم، وصف مرحلة البناء
  ["fajr-s", "سنة الفجر · ركعتان", "حفر الأساس"],
  ["dhuhr-b", "سنة الظهر القبلية · 4 ركعات", "رفع الجدران"],
  ["dhuhr-s", "سنة الظهر البعدية · ركعتان", "الباب والنوافذ"],
  ["maghrib-s", "سنة المغرب · ركعتان", "السقف"],
  ["isha-s", "سنة العشاء · ركعتان", "اكتمل البيت وأُضيئ"]
];
const JN_DHIKR = [ // النوع، الذكر، المكافأة، اللون
  ["sub", "سبحان الله", "شجرة", "#2f9e44"],
  ["hamd", "الحمد لله", "شجرة", "#12886b"],
  ["tah", "لا إله إلا الله", "شجرة", "#74b816"],
  ["kab", "الله أكبر", "شجرة", "#37a14c", "#e03131"],
  ["bih", "سبحان الله وبحمده", "نخلة"],
  ["haw", "لا حول ولا قوة إلا بالله", "كنز"]
];
const jnType = Object.fromEntries(JN_DHIKR.map(d => [d[0], d]));

/* ---------- الصور (SVG) ---------- */
const svgTree = (c, fruit) => `<svg viewBox="0 0 64 84"><ellipse cx="32" cy="80" rx="18" ry="4" fill="#0003"/><rect x="28" y="46" width="8" height="34" rx="3" fill="#7a4b24"/><circle cx="32" cy="30" r="25" fill="${c}"/><circle cx="19" cy="38" r="15" fill="${c}"/><circle cx="46" cy="38" r="15" fill="${c}"/><circle cx="26" cy="22" r="9" fill="#fff2"/>${fruit ? [[22, 28], [40, 24], [32, 40], [48, 40], [16, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${fruit}"/>`).join("") : ""}</svg>`;
const svgPalm = () => `<svg viewBox="-6 -14 82 112"><ellipse cx="36" cy="92" rx="18" ry="4" fill="#0003"/><path d="M33 90 Q40 60 34 32 L40 32 Q46 60 41 90Z" fill="#8a5a2b"/><g fill="#2f9e44">${[-70, -35, 0, 35, 70].map(a => `<ellipse cx="37" cy="28" rx="6" ry="26" transform="rotate(${a} 37 28) translate(0 -20)"/>`).join("")}</g><circle cx="33" cy="34" r="4" fill="#c2791c"/><circle cx="41" cy="35" r="4" fill="#c2791c"/></svg>`;
const svgChest = () => `<svg viewBox="0 0 64 56"><ellipse cx="32" cy="52" rx="24" ry="4" fill="#0003"/><rect x="6" y="22" width="52" height="28" rx="4" fill="#8a5a2b"/><path d="M6 24 Q32 -2 58 24Z" fill="#a06a35"/><rect x="6" y="30" width="52" height="5" fill="#e9b44c"/><rect x="28" y="26" width="8" height="12" rx="2" fill="#f5d36a"/><circle cx="20" cy="14" r="3" fill="#ffe27a"/><circle cx="32" cy="9" r="3.4" fill="#7ee0ff"/><circle cx="44" cy="14" r="3" fill="#ff8aa0"/></svg>`;
const svgOf = t => t === "bih" ? svgPalm() : t === "haw" ? svgChest() : svgTree(jnType[t][3], jnType[t][4]);
const svgHouse = n => `<svg viewBox="0 0 150 130"><ellipse cx="75" cy="120" rx="68" ry="9" fill="#0003"/>
${n >= 5 ? '<circle cx="75" cy="70" r="60" fill="#ffe27a" opacity=".22"/>' : ""}
<rect x="14" y="104" width="122" height="14" rx="3" fill="#9aa0a6"/>${n === 1 ? [30, 55, 80, 105].map(x => `<rect x="${x}" y="98" width="5" height="10" fill="#7a4b24"/>`).join("") : ""}
${n >= 2 ? `<rect x="26" y="${n >= 3 ? 52 : 80}" width="98" height="${n >= 3 ? 52 : 24}" fill="#f1e3c0"/>` : ""}
${n >= 3 ? '<rect x="66" y="74" width="20" height="30" rx="3" fill="#7a4b24"/><rect x="36" y="64" width="18" height="18" rx="2" fill="#7ee0ff"/><rect x="96" y="64" width="18" height="18" rx="2" fill="#7ee0ff"/>' : ""}
${n >= 4 ? '<path d="M16 54 L75 8 L134 54Z" fill="#c2411d"/>' : ""}
${n >= 5 ? '<rect x="36" y="64" width="18" height="18" rx="2" fill="#ffe27a"/><rect x="96" y="64" width="18" height="18" rx="2" fill="#ffe27a"/><path d="M75 8 V-4" stroke="#7a4b24" stroke-width="2"/><path d="M75 -4 L92 2 L75 8Z" fill="#12b648"/><circle cx="22" cy="112" r="4" fill="#ff6b81"/><circle cx="132" cy="112" r="4" fill="#ffd43b"/><circle cx="44" cy="114" r="3.4" fill="#fff"/>' : ""}
</svg>`;
const svgMe = () => `<svg viewBox="0 0 40 70"><ellipse cx="20" cy="66" rx="14" ry="3.5" fill="#0004"/><path d="M8 66 L10 30 Q20 24 30 30 L32 66Z" fill="#fff"/><circle cx="20" cy="18" r="10" fill="#e0b48a"/><path d="M10 15 Q20 2 30 15 Q20 10 10 15Z" fill="#fff"/><rect x="10" y="12" width="20" height="4" rx="2" fill="#fff"/></svg>`;

/* ---------- الحساب ---------- */
const SUNNAH_IDS = HOUSE_STEPS.map(s => s[0]);
function jnWeight(id) {
  if (SUNNAH_IDS.includes(id)) return 10;
  if (id.endsWith("-j")) return 20;
  if (id.endsWith("-a")) return 10;
  return {morning: 20, evening: 20, wake: 5, qiyam: 30, "night-wird": 30, witr: 10, hifz: 20, tilawa: 30, fast: 60}[id] ?? (/^(fitra|ghusl|tib|siwak|early|kahf|salah100)$/.test(id) ? 10 : 5);
}
const jnTaps = date => store.get("jn:taps:" + date, {});
function sadaqa(date) {
  const rec = dayRecord(date), taps = Object.values(jnTaps(date)).reduce((a, b) => a + b, 0);
  if (rec.duha) return {n: 360, duha: true, taps};
  const n = Object.keys(rec).reduce((s, id) => s + jnWeight(id), 0) + taps;
  return {n: Math.min(360, n), duha: false, taps};
}
const houseStage = date => HOUSE_STEPS.filter(s => dayRecord(date)[s[0]]).length;
function allHouses() { // [{date, stage}] — الأيام السابقة لا تظهر إلا مكتملة
  const dates = new Set([dayKey()]);
  try { for (let i = 0; i < localStorage.length; i++) { const m = /^wz:acc:(\d{4}-\d\d-\d\d)$/.exec(localStorage.key(i)); if (m) dates.add(m[1]); } } catch {}
  return [...dates].sort().map(date => ({date, stage: houseStage(date)})).filter(h => h.stage >= 5 || (h.date === dayKey() && h.stage >= 1));
}
function housePos(date, index) {
  const all = store.get("jn:pos", {});
  if (!all[date]) { all[date] = {x: 700 + (index % 5) * 300, y: 520 + Math.floor(index / 5) * 260}; store.set("jn:pos", all); }
  return all[date];
}
function jnToast(msg) {
  const t = Object.assign(document.createElement("div"), {className: "jn-toast", textContent: msg});
  document.body.append(t); setTimeout(() => t.remove(), 4200);
}

/* ---------- الصفحة ---------- */
let jnLoop = 0;
pages.jannah = function () {
  const token = ++jnLoop, today0 = dayKey();
  const items = store.get("jn:items", []);
  const me = {x: JN.W / 2, y: 900, ...store.get("jn:me", {})};
  const cam = {x: 0, y: 0}, keys = new Set();
  let target = null, edit = false, selected = null, moving = false, drag = null;

  app.innerHTML = `<h1>جنتك 🌿</h1>
  <div class="jn-stats"><div><b id="sS">0</b><span>صدقة اليوم / 360</span></div><div><b id="sH">0</b><span>بيوت</span></div><div><b id="sT">0</b><span>أشجار ونخيل</span></div><div><b id="sC">0</b><span>كنوز</span></div></div>
  ${box(`<div class="row" style="justify-content:space-between"><b>على كل مفصل منك صدقة كل يوم</b><b id="sP">0%</b></div><div class="bar"><i id="sB"></i></div><p class="muted" id="sN"></p>`)}
  <div class="row"><button id="ed">✋ تحريك الأشياء</button><button id="home">🏠 بيت اليوم</button><span class="muted">تحرّك بالأسهم أو WASD أو اضغط على الأرض</span></div>
  <div id="vp" class="jn-vp"><div id="world" class="jn-world" style="width:${JN.W}px;height:${JN.H}px"></div></div>
  <div id="sel" class="row" hidden><span class="muted">المحدد:</span><button id="del">🗑 إزالة</button></div>
  <h2 class="center">🌱 تطوير جنتك</h2>
  <p class="center muted">اضغط الذكر بعد أن تقوله فيُزرع لك في جنتك، ثم حرّكه كما تشاء</p>
  <div class="jn-dh">${JN_DHIKR.map(([t, txt, what]) => `<button data-p="${t}"><span class="jn-ic">${svgOf(t)}</span><b>${txt}</b><small>${what} · <span data-n="${t}">0</span> اليوم</small></button>`).join("")}</div>
  <h2 class="center">🏠 بيت اليوم</h2>
  <div id="hs"></div>`;

  const world = $("#world"), vp = $("#vp");
  // أرض خضراء وزينة ثابتة (عشب وزهور) بنمط محدد مسبقًا
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  world.innerHTML = Array.from({length: 120}, () => `<i class="jn-deco" style="left:${rnd() * JN.W | 0}px;top:${rnd() * JN.H | 0}px">${["🌼", "🌸", "🌿", "☘️", "🌷"][rnd() * 5 | 0]}</i>`).join("");

  const el = {}; // عناصر العالم
  const put = (key, x, y, html, cls = "") => {
    let n = el[key];
    if (!n) { n = el[key] = Object.assign(document.createElement("div"), {className: "it " + cls}); n.dataset.k = key; world.append(n); }
    if (html !== undefined && n._h !== html) { n.innerHTML = n._h = html; }
    n.style.left = x + "px"; n.style.top = y + "px"; n.style.zIndex = Math.round(y);
    return n;
  };
  const drawItems = () => {
    items.forEach(it => { const n = put("i" + it.id, it.x, it.y, svgOf(it.t), "obj " + it.t); n.title = jnType[it.t][1]; });
  };
  const drawHouses = () => allHouses().forEach((h, i) => {
    const p = housePos(h.date, i), n = put("h" + h.date, p.x, p.y, svgHouse(h.stage) + `<small>${h.date === today0 ? "بيت اليوم" : h.date}</small>`, "obj house");
    n.title = h.stage >= 5 ? "بيت في الجنة" : `قيد البناء: ${HOUSE_STEPS[h.stage - 1][2]}`;
  });
  const drawMe = () => { const n = put("me", me.x, me.y, svgMe(), "me"); n.classList.toggle("walk", moving); };

  const stats = () => {
    const s = sadaqa(today0), taps = jnTaps(today0), pct = Math.round(s.n / 360 * 100);
    $("#sS").textContent = s.n; $("#sP").textContent = pct + "%"; $("#sB").style.width = pct + "%";
    $("#sH").textContent = allHouses().filter(h => h.stage >= 5).length;
    $("#sT").textContent = items.filter(i => i.t !== "haw").length; $("#sC").textContent = items.filter(i => i.t === "haw").length;
    $("#sN").textContent = s.duha ? "☀️ صلّيتَ الضحى فأجزأت عنك الـ360 كلها — رواه مسلم" : s.n >= 360 ? "✅ تمّت صدقة مفاصلك الـ360، تقبّل الله" : `باقي ${360 - s.n} صدقة. وركعتا الضحى تجزئان عنها كلها`;
    JN_DHIKR.forEach(([t]) => $(`[data-n="${t}"]`).textContent = taps[t] || 0);
  };
  const steps = () => {
    const rec = dayRecord(today0), st = houseStage(today0);
    $("#hs").innerHTML = box(`<div class="center">${svgHouse(Math.max(1, st)).replace("<svg", '<svg style="width:150px;opacity:' + (st ? 1 : .35) + '"')}</div><p class="center muted">${st >= 5 ? "🎉 «من صلى اثنتي عشرة ركعة في يوم وليلة بُني له بيت في الجنة» — رواه مسلم" : "صلِّ السنن الرواتب (12 ركعة) فيُبنى بيتك مرحلة بعد مرحلة"}</p>
    <div class="tiles">${HOUSE_STEPS.map(([id, t, what]) => `<div class="tile ${rec[id] ? "done" : ""}"><button data-h="${id}" aria-pressed="${!!rec[id]}">${t}<small>${what}</small></button></div>`).join("")}</div>
    <div class="tiles"><div class="tile ${rec.duha ? "done" : ""}"><button data-h="duha" aria-pressed="${!!rec.duha}">☀️ صلاة الضحى<small>تدفع الـ360 كلها</small></button></div></div>
    <p class="center"><a class="btn" href="#/account">المحاسبة الكاملة ←</a></p>`);
    $$("[data-h]").forEach(b => b.onclick = () => {
      const id = b.dataset.h, before = sadaqa(today0).n;
      markDay(today0, id, !dayRecord(today0)[id]);
      drawHouses(); stats(); steps();
      if (before < 360 && sadaqa(today0).n >= 360) jnToast(sadaqa(today0).duha ? "☀️ الضحى تجزئ عن الـ360 صدقة كلها" : "✅ تمّت صدقة مفاصلك الـ360");
      if (houseStage(today0) >= 5 && dayRecord(today0)[id]) jnToast("🏠 اكتمل بيتك في الجنة، بارك الله فيك");
      centerOnHouse(false);
    });
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const centerCam = () => { cam.x = clamp(me.x - vp.clientWidth / 2, 0, JN.W - vp.clientWidth); cam.y = clamp(me.y - vp.clientHeight / 2, 0, JN.H - vp.clientHeight); world.style.transform = `translate(${-cam.x}px,${-cam.y}px)`; };
  function centerOnHouse(walk = true) { const h = el["h" + today0]; if (walk && h) { target = {x: +h.style.left.slice(0, -2) + 40, y: +h.style.top.slice(0, -2) + 150}; } }

  /* الحركة */
  let last = performance.now();
  const frame = now => {
    if (token !== jnLoop || !document.getElementById("world")) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    let dx = (keys.has("ArrowRight") || keys.has("d") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("a") ? 1 : 0);
    let dy = (keys.has("ArrowDown") || keys.has("s") ? 1 : 0) - (keys.has("ArrowUp") || keys.has("w") ? 1 : 0);
    if (dx || dy) target = null;
    else if (target) {
      const ex = target.x - me.x, ey = target.y - me.y, d = Math.hypot(ex, ey);
      if (d < 6) target = null; else { dx = ex / d; dy = ey / d; }
    }
    const was = moving; moving = !!(dx || dy);
    if (moving) {
      const k = dx && dy && !target ? Math.SQRT1_2 : 1;
      me.x = clamp(me.x + dx * k * JN.SPEED * dt, 20, JN.W - 20); me.y = clamp(me.y + dy * k * JN.SPEED * dt, 60, JN.H - 10);
      if (dx) el.me && (el.me.dataset.f = dx < 0 ? "l" : "r");
      drawMe(); centerCam();
    } else if (was) { drawMe(); store.set("jn:me", {x: me.x, y: me.y}); }
    requestAnimationFrame(frame);
  };
  const onKey = (down, e) => {
    if (token !== jnLoop || !document.getElementById("world") || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(k)) return;
    e.preventDefault(); down ? keys.add(k) : keys.delete(k);
  };
  window.addEventListener("keydown", e => onKey(true, e));
  window.addEventListener("keyup", e => onKey(false, e));

  /* الضغط على الأرض للمشي + سحب الأشياء في وضع التحريك */
  const wpos = e => { const r = vp.getBoundingClientRect(); return {x: e.clientX - r.left + cam.x, y: e.clientY - r.top + cam.y}; };
  const select = key => { selected = key; $$(".it.sel").forEach(n => n.classList.remove("sel")); const n = key && el[key]; if (n) n.classList.add("sel"); $("#sel").hidden = !(key && key[0] === "i"); };
  vp.addEventListener("pointerdown", e => {
    const node = e.target.closest(".obj");
    if (edit && node) {
      const p = wpos(e); drag = {n: node, dx: p.x - parseFloat(node.style.left), dy: p.y - parseFloat(node.style.top)};
      select(node.dataset.k); vp.setPointerCapture(e.pointerId); return;
    }
    if (edit) { select(null); return; }
    target = wpos(e);
  });
  vp.addEventListener("pointermove", e => {
    if (!drag) return;
    const p = wpos(e), k = drag.n.dataset.k;
    put(k, clamp(p.x - drag.dx, 0, JN.W - 40), clamp(p.y - drag.dy, 40, JN.H - 10));
  });
  const drop = () => {
    if (!drag) return;
    const k = drag.n.dataset.k, x = parseFloat(drag.n.style.left), y = parseFloat(drag.n.style.top); drag = null;
    if (k[0] === "i") { const it = items.find(i => "i" + i.id === k); if (it) { it.x = x; it.y = y; store.set("jn:items", items); } }
    else { const all = store.get("jn:pos", {}); all[k.slice(1)] = {x, y}; store.set("jn:pos", all); }
  };
  vp.addEventListener("pointerup", drop); vp.addEventListener("pointercancel", drop);
  $("#ed").onclick = () => { edit = !edit; $("#ed").classList.toggle("gold", edit); $("#ed").textContent = edit ? "✅ انتهيت من التحريك" : "✋ تحريك الأشياء"; vp.classList.toggle("edit", edit); if (!edit) select(null); };
  $("#home").onclick = () => centerOnHouse();
  $("#del").onclick = () => {
    const i = items.findIndex(x => "i" + x.id === selected);
    if (i < 0) return; el[selected]?.remove(); delete el[selected]; items.splice(i, 1); store.set("jn:items", items); select(null); stats();
  };

  /* الزراعة: كل ذكر = صدقة واحدة + شيء جديد في جنتك */
  $$("[data-p]").forEach(b => b.onclick = () => {
    const t = b.dataset.p, before = sadaqa(today0).n;
    const taps = jnTaps(today0); taps[t] = (taps[t] || 0) + 1; store.set("jn:taps:" + today0, taps);
    if (items.length < JN.MAX_ITEMS) {
      const id = (items.reduce((m, i) => Math.max(m, i.id), 0)) + 1;
      const it = {id, t, x: clamp(me.x + (Math.random() - .5) * 220, 20, JN.W - 60), y: clamp(me.y + 30 + Math.random() * 90, 60, JN.H - 10)};
      items.push(it); store.set("jn:items", items);
      put("i" + id, it.x, it.y, svgOf(t), "obj grow " + t).title = jnType[t][1];
    } else jnToast("جنتك امتلأت، وما زالت تسبيحاتك تُحسب صدقة");
    stats();
    if (before < 360 && sadaqa(today0).n >= 360) jnToast("✅ تمّت صدقة مفاصلك الـ360");
  });

  drawItems(); drawHouses(); drawMe(); stats(); steps();
  // ابدأ قرب بيت اليوم إن لم يكن لك موضع محفوظ
  if (!store.get("jn:me", null) && el["h" + today0]) { me.x = parseFloat(el["h" + today0].style.left) + 40; me.y = parseFloat(el["h" + today0].style.top) + 170; drawMe(); }
  requestAnimationFrame(() => { centerCam(); });
  requestAnimationFrame(frame);
};

/* ملخص جنتك أسفل صفحة المحاسبة */
{
  const acc = pages.account;
  pages.account = function (date) {
    acc(date);
    if (date && date !== dayKey() && /^\d{4}/.test(date)) return;
    const s = sadaqa(dayKey()), st = houseStage(dayKey());
    app.insertAdjacentHTML("beforeend", box(`<a href="#/jannah"><b>🌿 جنتك</b><div class="bar"><i style="width:${Math.round(s.n / 360 * 100)}%"></i></div><p class="muted">صدقة اليوم ${s.n} / 360 · بيتك ${st >= 5 ? "اكتمل" : st ? "مرحلة " + st + " من 5" : "لم يبدأ"} — ادخل جنتك ←</p></a>`));
  };
}

router(); // أعد التوجيه بعد تسجيل صفحة جنتك
