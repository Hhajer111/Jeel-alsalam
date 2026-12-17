/* محرك الاختبارات التفاعلية – التربية الإسلامية – الصف الخامس */
const ar = s => String(s).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const fm = x => ar(String(Math.round(x * 2) / 2).replace(".", "٫"));
const norm = t => (t || "").replace(/[\u064B-\u0652\u0670\u0640\u06E1\u06DF\u06E5\u06E6]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\u0621-\u064A0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const has = (t, k) => t.includes(norm(k));
const esc = s => String(s || "").replace(/[<>&]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
const TEACHER_CODE = "1234"; // رمز المعلمة لتعديل الدرجات – غيّريه قبل النشر

function openScore(it, v) {
  const t = norm(v); if (!t) return 0;
  let s = 0;
  if (it.groups) it.groups.forEach(g => {
    const ok = g.all ? g.all.every(k => has(t, k)) : g.k.some(k => has(t, k));
    if (ok) s += (g.m || 1);
  });
  if (it.anyk) { const n = it.anyk.filter(k => has(t, k)).length; s += n * (it.per || 1); }
  return Math.min(it.m, s);
}

function render(EX) {
  document.title = EX.title + " – التربية الإسلامية – الصف الخامس";
  const app = document.getElementById("app");
  let h = `<header class="top"><div class="row"><span>سلطنة عُمان<br>وزارة التعليم</span><span style="text-align:left">${EX.year || ""}</span></div>
  <h1>${EX.title}</h1><div class="sub">مادة التربية الإسلامية – الصف الخامس – الفصل الدراسي الأول</div>
  <div class="meta"><span>${EX.sub || ""}</span><span>الدرجة الكلية: ${ar(EX.total || 40)} درجة</span></div></header>
  <div class="student"><div><label>اسم الطالب/ ـة</label><input id="sname" placeholder="اكتب اسمك"></div>
  <div><label>الصف/ الشعبة</label><input id="sclass" placeholder="مثال: خامس/ ٢"></div></div>
  <div class="instructions"><b>تعليمات:</b> أجب عن جميع الأسئلة، ثم اضغط «تسليم الاختبار» لتظهر درجتك في كل سؤال مع نموذج الإجابة. الأسئلة المقالية تُصحَّح تصحيحًا مبدئيًّا حسب الكلمات المفتاحية، وللمعلمة اعتماد الدرجة أو تعديلها.</div>
  <div class="bar" id="bar"><a href="index.html" class="back">⬅ قائمة الاختبارات</a><span id="progTxt"></span></div>
  <div id="resultArea"></div><form id="exam" onsubmit="return false" autocomplete="off">`;
  const ITEMS = [];
  EX.sections.forEach((sec, si) => {
    h += `<section class="q"><div class="qhead"><h2>${sec.title}</h2><span class="mk">${fm(sec.items.reduce((a, i) => a + (i.m || 1), 0))} ${sec.items.reduce((a, i) => a + (i.m || 1), 0) <= 10 && sec.items.reduce((a, i) => a + (i.m || 1), 0) >= 3 ? "درجات" : "درجة"}</span></div>`;
    if (sec.note) h += `<div class="qdesc">${sec.note}</div>`;
    sec.items.forEach(it => {
      const id = "i" + ITEMS.length; it.id = id; it.sec = si; it.m = it.m || 1; ITEMS.push(it);
      h += `<div class="item" id="box_${id}">${it.head ? `<div class="ihead">${it.head}</div>` : ""}<div class="stem"><span class="num">${it.n || ""}</span>${it.s} <span class="mm">(${it.m == 2 ? "درجتان" : it.m == 1 ? "درجة واحدة" : fm(it.m) + " " + (it.m > 2 && it.m <= 10 ? "درجات" : "درجة")})</span></div>`;
      if (it.t === "mcq") h += `<div class="opts">${it.o.map((o, k) => `<label class="opt" id="${id}_o${k}"><input type="radio" name="${id}" value="${k}"> ${o}</label>`).join("")}</div>`;
      else if (it.t === "tf") h += `<div class="tf"><label class="opt" id="${id}_oT"><input type="radio" name="${id}" value="T"> صح ✔</label><label class="opt" id="${id}_oF"><input type="radio" name="${id}" value="F"> خطأ ✘</label></div>` + (it.fix ? `<div class="fixrow">إن كانت خطأ فصحّح ما تحته خط: <input class="txt" name="${id}_fix" placeholder="التصحيح"></div>` : "");
      else if (it.t === "fill") h += `<div><input class="txt" name="${id}" placeholder="اكتب الإجابة"></div>`;
      else if (it.t === "order") h += `<div class="ord">${it.a.map((_, p) => `<div>${ar(p + 1)}) <select name="${id}_${p}"><option value="">— اختر —</option>${it.opts.map(o => `<option>${o}</option>`).join("")}</select></div>`).join("")}</div>`;
      else if (it.t === "match") h += `<div class="ord">${it.left.map((l, p) => `<div>${l} ← <select name="${id}_${p}"><option value="">— اختر —</option>${it.opts.map(o => `<option>${o}</option>`).join("")}</select></div>`).join("")}</div>`;
      else h += `<textarea name="${id}" rows="${it.rows || 3}" placeholder="اكتب إجابتك هنا..."></textarea>`;
      h += `</div>`;
    });
    h += `</section>`;
  });
  h += `</form><div class="actions" id="actions"><button class="submit" id="submitBtn" type="button">تسليم الاختبار ✔</button></div>
  <div class="actions hidden noprint" id="after"><button class="ghost" type="button" onclick="window.print()">🖨️ طباعة النتيجة</button> <button class="ghost" type="button" onclick="location.reload()">🔄 إعادة الاختبار</button></div>`;
  app.innerHTML = h;
  const form = document.getElementById("exam");
  const val = (n) => { const e = form.querySelector(`[name="${n}"]`); if (!e) return ""; if (e.type === "radio") { const c = form.querySelector(`[name="${n}"]:checked`); return c ? c.value : ""; } return e.value.trim(); };
  const answered = it => it.t === "order" || it.t === "match" ? (it.a || it.left).some((_, p) => val(`${it.id}_${p}`)) : !!val(it.id);
  const prog = () => { const n = ITEMS.filter(answered).length; document.getElementById("progTxt").textContent = `أجبت عن ${ar(n)} من ${ar(ITEMS.length)}`; ITEMS.forEach(it => document.getElementById("box_" + it.id).classList.toggle("answered", answered(it))); return n; };
  form.addEventListener("input", prog); form.addEventListener("change", prog); prog();

  document.getElementById("submitBtn").onclick = () => {
    if (!document.getElementById("sname").value.trim()) { alert("فضلًا اكتب اسمك قبل التسليم."); return; }
    const n = prog(); if (!confirm(n < ITEMS.length ? `لم تُجب عن ${ar(ITEMS.length - n)} سؤالًا. هل تريد التسليم؟` : "هل تريد تسليم الاختبار؟")) return;
    grade();
  };
  function grade() {
    ITEMS.forEach(it => {
      let got = 0, your = "", model = it.ans || "";
      if (it.t === "mcq") { const v = val(it.id); got = v !== "" && +v === it.a ? it.m : 0; your = v !== "" ? it.o[+v] : ""; model = model || it.o[it.a];
        it.o.forEach((_, k) => { const o = document.getElementById(`${it.id}_o${k}`); if (k === it.a) o.classList.add("correct"); else if (v !== "" && +v === k) o.classList.add("wrong"); }); }
      else if (it.t === "tf") { const v = val(it.id), fx = val(it.id + "_fix"); your = v ? (v === "T" ? "صح ✔" : "خطأ ✘") + (fx ? " — التصحيح: " + esc(fx) : "") : "";
        if (it.a) got = v === "T" ? it.m : 0; else got = v === "F" && (!it.fix || it.fix.some(k => has(norm(fx), k))) ? it.m : 0;
        model = model || (it.a ? "صح ✔" : "خطأ ✘"); document.getElementById(`${it.id}_o${it.a ? "T" : "F"}`).classList.add("correct"); }
      else if (it.t === "fill") { const v = val(it.id); your = esc(v); got = v && it.acc.some(k => has(norm(v), k)) ? it.m : 0; model = model || it.acc[0]; }
      else if (it.t === "order" || it.t === "match") { const ref = it.t === "order" ? it.a : it.ra; const per = it.m / ref.length; const ys = ref.map((_, p) => val(`${it.id}_${p}`));
        got = ys.reduce((a, y, p) => a + (y === ref[p] ? per : 0), 0); your = ys.map((y, p) => (it.t === "match" ? it.left[p] + " ← " : ar(p + 1) + ") ") + (y || "—")).join("<br>");
        model = model || ref.map((r, p) => (it.t === "match" ? it.left[p] + " ← " : ar(p + 1) + ") ") + r).join("<br>"); }
      else { const v = val(it.id); your = esc(v).replace(/\n/g, "<br>"); got = openScore(it, v); }
      got = Math.round(got * 2) / 2; it.got = got;
      const box = document.getElementById("box_" + it.id); box.classList.add(got >= it.m ? "ok" : (got > 0 ? "part" : "bad"));
      const fb = document.createElement("div"); fb.className = "fb " + (got >= it.m ? "ok" : (got > 0 ? "part" : "bad"));
      fb.innerHTML = `<span class="badge" id="badge_${it.id}">الدرجة: ${fm(got)} / ${fm(it.m)}</span>
        <div><b>إجابتك:</b> ${your || "لم يُجب"}</div><div class="model"><b>✅ نموذج الإجابة:</b> ${model}</div>
        ${it.note ? `<div class="note">💡 ${it.note}</div>` : ""}${it.pg ? `<div class="pg">📖 راجع الكتاب ص ${ar(it.pg)}</div>` : ""}
        ${it.t === "open" ? `<div class="ess">⚠️ تصحيح مبدئي آلي، وتعتمده المعلمة.</div>` : ""}
        <div class="tadj hidden">تعديل المعلمة: <select data-id="${it.id}">${Array.from({ length: it.m * 2 + 1 }, (_, k) => k / 2).map(x => `<option value="${x}" ${x === got ? "selected" : ""}>${fm(x)}</option>`).join("")}</select></div>`;
      box.appendChild(fb);
    });
    form.querySelectorAll("input,select,textarea").forEach(e => e.disabled = true);
    document.getElementById("sname").readOnly = document.getElementById("sclass").readOnly = true;
    document.getElementById("actions").classList.add("hidden"); document.getElementById("after").classList.remove("hidden");
    summary(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function summary() {
    const tot = ITEMS.reduce((a, i) => a + i.got, 0), max = ITEMS.reduce((a, i) => a + i.m, 0);
    ITEMS.forEach(it => { const b = document.getElementById("badge_" + it.id); if (b) b.textContent = `الدرجة: ${fm(it.got)} / ${fm(it.m)}`; });
    const pct = Math.round(tot / max * 100);
    const g = pct >= 90 ? "ممتاز 🌟" : pct >= 80 ? "جيد جدًّا 👏" : pct >= 65 ? "جيد 👍" : pct >= 50 ? "مقبول" : "يحتاج إلى مزيد من المراجعة 📚";
    document.getElementById("resultArea").innerHTML = `<div class="result-card"><div>نتيجة: <b>${esc(document.getElementById("sname").value)}</b> ${esc(document.getElementById("sclass").value)}</div>
      <div class="big">${fm(tot)} / ${ar(max)}</div><div class="grade">${g} — ${ar(pct)}٪</div>
      <table class="sectab"><tr><th>السؤال</th><th>الدرجة</th></tr>${EX.sections.map((s, si) => { const its = ITEMS.filter(i => i.sec === si); return `<tr><td>${s.title.split(":")[0]}</td><td>${fm(its.reduce((a, i) => a + i.got, 0))} / ${fm(its.reduce((a, i) => a + i.m, 0))}</td></tr>`; }).join("")}</table>
      <div class="noprint" style="margin-top:10px"><button type="button" class="tbtn" id="tbtn">✏️ تعديل الدرجات (للمعلمة)</button></div>
      <div style="font-size:16px;color:#5f6b70;margin-top:6px">انزل للأسفل لمراجعة درجتك في كل سؤال ونموذج الإجابة.</div></div>`;
    document.getElementById("tbtn").onclick = () => { const c = prompt("أدخلي رمز المعلمة:"); if (c === null) return; if (c !== TEACHER_CODE) { alert("الرمز غير صحيح."); return; }
      document.querySelectorAll(".tadj").forEach(d => { d.classList.remove("hidden"); const s = d.querySelector("select"); s.disabled = false; s.onchange = () => { ITEMS.find(x => x.id === s.dataset.id).got = +s.value; summary(); document.querySelectorAll(".tadj").forEach(e => e.classList.remove("hidden")); }; }); };
  }
}
