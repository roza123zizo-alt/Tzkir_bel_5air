// يولّد صفحة صدقة جارية مستقلة (ملف HTML واحد) — تُستخدم أيضًا للمعاينة
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const memorialDua = f => f
 ? "اللَّهُمَّ اغْفِرْ لَهَا وَارْحَمْهَا، وَعَافِهَا وَاعْفُ عَنْهَا، وَأَكْرِمْ نُزُلَهَا، وَوَسِّعْ مُدْخَلَهَا، وَاغْسِلْهَا بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّهَا مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ، وَأَدْخِلْهَا الْجَنَّةَ، وَأَعِذْهَا مِنْ عَذَابِ الْقَبْرِ وَعَذَابِ النَّارِ"
 : "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّهِ مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ، وَأَدْخِلْهُ الْجَنَّةَ، وَأَعِذْهُ مِنْ عَذَابِ الْقَبْرِ وَعَذَابِ النَّارِ";
const memorialTitle = m => m.title || `صدقة جارية عن ${m.name} ${m.female ? "رحمها" : "رحمه"} الله`;

function memorialPage(m) {
  const title = esc(memorialTitle(m));
  const key = JSON.stringify("sadaqa:" + m.name).replace(/</g, "\\u003c");
  const photo = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.photo || "") ? `<img src="${m.photo}" alt="${esc(m.name)}">` : "";
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(m.page || memorialTitle(m))}</title>
<link href="https://fonts.googleapis.com/css2?family=Amiri&family=Reem+Kufi:wght@600&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box}body{margin:0;background:#121433;color:#f4f1e8;font-family:Amiri,serif;text-align:center;line-height:2}
main{max-width:680px;margin:auto;padding:24px 14px}h1,h2{font-family:'Reem Kufi',sans-serif;color:#e9b44c;line-height:1.6}
section{background:#1c1f4a;border:1px solid #34386e;border-radius:18px;padding:16px;margin:14px 0;font-size:21px}
img{width:190px;height:190px;object-fit:cover;border-radius:50%;border:5px solid #e9b44c}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:8px}
button,a.b{font:18px Amiri,serif;color:#f4f1e8;background:transparent;border:1px solid #e9b44c;border-radius:12px;padding:6px 10px;cursor:pointer;text-decoration:none}
button.on{background:#e9b44c;color:#1b1600}</style></head><body><main>
${photo}<h1>${title}</h1>
<section>${memorialDua(m.female)}</section>
<section>﴿وَقُلْ رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا﴾ [الإسراء: 24]</section>
<h2>سبّح واستغفر ${m.female ? "لها" : "له"}</h2><div class="g" id="c"></div>
<h2>ختمة ${m.female ? "لها" : "له"}</h2><p>اضغط على الجزء بعد قراءته (التقدّم محفوظ على جهازك فقط)</p><div class="g" id="j"></div>
<p><a class="b" href="https://quran.com" target="_blank" rel="noopener">اقرأ القرآن</a> <button id="s">شارك الصفحة</button></p>
<p>﴿وَذَكِّرْ فَإِنَّ الذِّكْرَىٰ تَنفَعُ الْمُؤْمِنِينَ﴾</p></main>
<script>
var K=${key},d={c:[0,0,0],j:[]};try{d=JSON.parse(localStorage.getItem(K))||d}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}}
function btn(box,fn){var b=document.createElement("button");b.onclick=function(){fn(b);save()};document.getElementById(box).appendChild(b);return b}
["سبحان الله وبحمده","أستغفر الله","اللهم صل على محمد"].forEach(function(t,i){var b=btn("c",function(){d.c[i]++;b.textContent=t+" ("+d.c[i]+")"});b.textContent=t+" ("+d.c[i]+")"});
for(let n=1;n<=30;n++){let b=btn("j",function(){var i=d.j.indexOf(n);i<0?d.j.push(n):d.j.splice(i,1);b.classList.toggle("on")});b.textContent="الجزء "+n;if(d.j.indexOf(n)>=0)b.className="on"}
document.getElementById("s").onclick=function(){if(navigator.share)navigator.share({title:document.title,url:location.href}).catch(function(){});else navigator.clipboard.writeText(location.href).then(function(){alert("تم نسخ الرابط")})};
<\/script></body></html>`;
}
