/* محرك الامتحانات التفاعلية – الرياضيات – الصف الخامس */
const ar = s => String(s).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const fm = x => ar(String(Math.round(x * 2) / 2).replace(".", "٫"));
const esc = s => String(s ?? "").replace(/[<>&]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
const TEACHER_CODE = "1234"; // رمز المعلمة لتعديل الدرجات
const marksTxt = m => m == 1 ? "درجة واحدة" : m == 2 ? "درجتان" : fm(m) + (m > 2 && m <= 10 ? " درجات" : " درجة");
/* توحيد الإجابة: أرقام عربية ← إنجليزية، الفاصلة العشرية، حذف المسافات */
const nz = t => String(t ?? "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
  .replace(/[٫,،]/g, ".").replace(/[٬\s\u200f\u200e\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[\u064B-\u0652]/g, "").replace(/[−–]/g, "-").toLowerCase();
const numv = t => { const s = nz(t).replace(/(ريال|ريالات|ريالا|بيسه|سم2|سم²|سم|كغم|غم|كم|م|ساعه|دقيقه|درجه|°|ْ)$/g, ""); return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; };
function same(v, acc) {
  const a = nz(v); if (!a) return false;
  return [].concat(acc).some(x => { const b = nz(x); if (a === b) return true; const p = numv(v), q = numv(x); return !isNaN(p) && !isNaN(q) && Math.abs(p - q) < 1e-9; });
}

function render(EX) {
  document.title = EX.title + " – الرياضيات – الصف الخامس";
  const app = document.getElementById("app");
  const ITEMS = []; const byN = {};
  EX.items.forEach(it => { it.m = it.m || 1; byN[it.n] = it; });
  let h = `<header class="top"><div class="row"><span>سلطنة عُمان<br>وزارة التعليم</span><span style="text-align:left">${EX.year || ""}</span></div>
  <h1>${EX.title}</h1><div class="sub">مادة الرياضيات – الصف الخامس – الفصل الدراسي الأول</div>
  <div class="meta"><span>${EX.sub || ""}</span><span>الدرجة الكلية: ${ar(EX.total || 40)} درجة</span></div></header>
  <div class="student"><div><label>اسم الطالب/ ـة</label><input id="sname" placeholder="اكتب اسمك"></div>
  <div><label>الصف/ الشعبة</label><input id="sclass" placeholder="مثال: خامس/ ٢"></div></div>
  <div class="instructions"><b>تعليمات:</b> اقرأ السؤال في ورقة الامتحان، واكتب إجابتك أو اخترها في البطاقة التي تحت الصفحة. استخدم الورقة والقلم للحل والرسم. بعد «تسليم الاختبار» تظهر درجتك في كل سؤال والإجابة الصحيحة ونموذج الإجابة الرسمي. أسئلة الرسم والتبرير تقيّمها بنفسك أو تعتمدها المعلمة.</div>
  <div class="bar" id="bar"><a href="index.html" class="back">⬅ قائمة الاختبارات</a><span id="progTxt"></span></div>
  <div id="resultArea"></div><form id="exam" onsubmit="return false" autocomplete="off">`;
  EX.pages.forEach((pg, pi) => {
    h += `<section class="q"><div class="qhead"><h2>صفحة ${ar(pi + 1)}</h2><span class="mk">الأسئلة ${ar(pg.q[0])} – ${ar(pg.q[pg.q.length - 1])}</span></div>
    <a href="${pg.img}" target="_blank" class="pimg"><img src="${pg.img}" alt="صفحة ${pi + 1} من الامتحان" loading="lazy"></a><div class="zoomhint">اضغط على الصفحة لتكبيرها</div>`;
    pg.q.forEach(n => {
      const it = byN[n]; if (!it) return; const id = "i" + ITEMS.length; it.id = id; ITEMS.push(it);
      h += `<div class="item" id="box_${id}"><div class="stem"><span class="num">${ar(n)}</span>${it.s || ""} <span class="mm">(${marksTxt(it.m)})</span></div>`;
      if (it.self) h += `<div class="selfnote">✍️ حلّ هذا السؤال في ورقتك${it.hint ? " – " + it.hint : ""}، وبعد التسليم قارن إجابتك بالنموذج.</div><textarea rows="2" name="${id}_t" placeholder="يمكنك كتابة إجابتك هنا (اختياري)"></textarea>`;
      (it.p || []).forEach((p, k) => {
        const nm = `${id}_${k}`;
        h += `<div class="part">${p.l ? `<span class="pl">${p.l}</span>` : ""}`;
        if (p.t === "sel") h += `<div class="opts${p.o.length > 4 || p.o.some(o => String(o).length > 16) ? " one" : ""}">${p.o.map((o, j) => `<label class="opt" id="${nm}_o${j}"><input type="radio" name="${nm}" value="${j}"> ${o}</label>`).join("")}</div>`;
        else if (p.t === "tf") h += `<div class="tf"><label class="opt" id="${nm}_oT"><input type="radio" name="${nm}" value="T"> صواب ✔</label><label class="opt" id="${nm}_oF"><input type="radio" name="${nm}" value="F"> خطأ ✘</label></div>`;
        else h += `<input class="txt" name="${nm}" inputmode="${p.kb === "t" ? "text" : "decimal"}" placeholder="${p.ph || "اكتب الإجابة"}">${p.u ? ` <span class="unit">${p.u}</span>` : ""}`;
        h += `</div>`;
      });
      h += `<div class="fbx" id="fb_${id}"></div></div>`;
    });
    h += `</section>`;
  });
  h += `</form><div class="actions"><button class="submit" id="sub">تسليم الاختبار ✔</button> <button class="ghost noprint" onclick="location.reload()">إعادة المحاولة</button></div>
  ${(EX.key||[]).length?`<section class="q hidden" id="keyArea"><div class="qhead"><h2>نموذج الإجابة الرسمي</h2></div>${(EX.key || []).map(k => `<a href="${k}" target="_blank" class="pimg"><img src="${k}" loading="lazy" alt="نموذج الإجابة"></a>`).join("")}</section>`:""}`;
  app.innerHTML = h;
  const F = document.getElementById("exam");
  const val = nm => { const e = F.elements[nm]; if (!e) return ""; return e.value !== undefined ? e.value : ""; };
  const prog = () => { let n = 0; ITEMS.forEach(it => { const any = (it.p || []).some((p, k) => val(`${it.id}_${k}`)) || (it.self && val(it.id + "_t")); if (any) n++; document.getElementById("box_" + it.id).classList.toggle("answered", !!any); }); document.getElementById("progTxt").textContent = `أجبت عن ${ar(n)} من ${ar(ITEMS.length)}`; };
  F.addEventListener("input", prog); F.addEventListener("change", prog); prog();
  let done = false;
  (function(){const f=document.createElement("button");f.id="fab";f.className="fab noprint";f.type="button";f.textContent="تسليم الاختبار ✔";f.onclick=()=>document.getElementById("sub").click();document.body.appendChild(f);
   const t=document.createElement("button");t.type="button";t.className="topsub noprint";t.textContent="تسليم ✔";t.onclick=()=>document.getElementById("sub").click();const b=document.querySelector(".bar");if(b)b.appendChild(t);})();
  document.getElementById("sub").addEventListener("click",()=>setTimeout(()=>{if(document.querySelector(".result-card")){document.querySelectorAll("#fab,.topsub").forEach(x=>x.style.display="none")}},300));
  document.getElementById("sub").onclick = () => {
    if (done) return; const empty = ITEMS.filter(it => !it.self && !(it.p || []).every((p, k) => val(`${it.id}_${k}`)));
    if (empty.length && !confirm(`لم تُكمل ${ar(empty.length)} من الأسئلة. هل تريد التسليم الآن؟`)) return;
    done = true; grade();
  };
  function grade() {
    ITEMS.forEach(it => {
      let c = 0; const P = it.p || [];
      P.forEach((p, k) => {
        const nm = `${it.id}_${k}`, v = val(nm); let ok = false;
        if (p.t === "sel") { ok = v !== "" && +v === p.a; p.o.forEach((_, j) => { const el = document.getElementById(`${nm}_o${j}`); if (j === p.a) el.classList.add("correct"); else if (String(j) === v) el.classList.add("wrong"); }); }
        else if (p.t === "tf") { ok = v === (p.a ? "T" : "F"); const ce = document.getElementById(`${nm}_o${p.a ? "T" : "F"}`); ce.classList.add("correct"); if (v && !ok) document.getElementById(`${nm}_o${v}`).classList.add("wrong"); }
        else { ok = same(v, p.a); const el = F.elements[nm]; el.classList.add(ok ? "okin" : "badin"); if (!ok) el.insertAdjacentHTML("afterend", ` <span class="corr">✔ ${esc([].concat(p.a)[0])}</span>`); }
        if (ok) c++;
      });
      let s = 0;
      if (it.self) s = 0;
      else if (it.sc) s = it.sc[c] ?? 0;
      else if (it.each) s = Math.round(c * it.m / P.length * 2) / 2;
      else s = c === P.length ? it.m : 0;
      it.score = s; it.auto = s;
    });
    ITEMS.forEach(fb); total(); {const ka=document.getElementById("keyArea"); if(ka) ka.classList.remove("hidden");}
    F.querySelectorAll("input,textarea").forEach(e => e.disabled = true);
    document.getElementById("resultArea").scrollIntoView({ behavior: "smooth" });
  }
  function fb(it) {
    const box = document.getElementById("box_" + it.id), d = document.getElementById("fb_" + it.id);
    const cls = it.self && it.selfSet === undefined ? "part" : it.score >= it.m ? "ok" : it.score > 0 ? "part" : "bad";
    box.classList.remove("ok", "bad", "part"); box.classList.add(cls);
    let opts = ""; for (let x = 0; x <= it.m; x += 0.5) opts += `<option value="${x}" ${x === it.score ? "selected" : ""}>${fm(x)}</option>`;
    d.className = "fb " + cls;
    d.innerHTML = `<span class="badge">${it.self && it.selfSet === undefined ? "قيّم إجابتك" : fm(it.score) + " / " + fm(it.m)}</span>
      <div class="model"><b>الإجابة النموذجية:</b> ${it.ans || ""}</div>${it.note ? `<div class="note">📌 ${it.note}</div>` : ""}
      ${it.self ? `<div class="tadj">قارن إجابتك بالنموذج، ثم اختر درجتك: <select data-self="${it.id}">${it.selfSet === undefined ? `<option value="" selected>—</option>` : ""}${opts}</select></div>`
        : `<div class="tadj noprint"><button class="tbtn" data-t="${it.id}" type="button">تعديل الدرجة (للمعلمة)</button><span class="hidden" id="ts_${it.id}"> <select data-teach="${it.id}">${opts}</select></span></div>`}`;
    const ss = d.querySelector("[data-self]"); if (ss) ss.onchange = e => { if (e.target.value === "") return; it.score = +e.target.value; it.selfSet = true; fb(it); total(); };
    const tb = d.querySelector("[data-t]"); if (tb) tb.onclick = () => { if (prompt("أدخلي رمز المعلمة:") === TEACHER_CODE) document.getElementById("ts_" + it.id).classList.remove("hidden"); else alert("الرمز غير صحيح"); };
    const ts = d.querySelector("[data-teach]"); if (ts) ts.onchange = e => { it.score = +e.target.value; fb(it); total(); };
  }
  function total() {
    const tot = ITEMS.reduce((a, i) => a + i.score, 0), max = ITEMS.reduce((a, i) => a + i.m, 0), pend = ITEMS.filter(i => i.self && i.selfSet === undefined).length;
    const pc = tot / max * 100, g = pc >= 90 ? "ممتاز 🌟" : pc >= 80 ? "جيد جدًّا 👏" : pc >= 65 ? "جيد 👍" : pc >= 50 ? "مقبول" : "يحتاج إلى مراجعة 📚";
    const name = document.getElementById("sname").value;
    document.getElementById("resultArea").innerHTML = `<div class="result-card">${name ? `<div>${esc(name)}</div>` : ""}<div class="big">${fm(tot)} / ${fm(max)}</div><div class="grade">${g}</div>
     ${pend ? `<div class="note">⏳ بقي ${ar(pend)} من أسئلة الرسم والتبرير: قيّمها بنفسك من نموذج الإجابة لتكتمل درجتك.</div>` : ""}<div class="noprint" style="margin-top:8px"><button class="ghost" onclick="window.print()">🖨️ طباعة النتيجة</button></div></div>`;
  }
}
