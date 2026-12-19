(function () {
  var MOCK_N = 50, PASS = 45;
  var REPO = "https://github.com/9andmoai/gaimen-moshi";
  // 公式の知識確認と同じ20言語＋日本語。翻訳ファイルは i18n/<code>.js
  var LANGS = [
    ["ja", "日本語"], ["en", "English"], ["vi", "Tiếng Việt"], ["zh", "中文（简体）"],
    ["pt", "Português"], ["tl", "Tagalog"], ["ne", "नेपाली"], ["id", "Bahasa Indonesia"],
    ["ko", "한국어"], ["my", "မြန်မာ"], ["si", "සිංහල"], ["es", "Español"],
    ["th", "ไทย"], ["km", "ខ្មែរ"], ["mn", "Монгол"], ["ru", "Русский"],
    ["uk", "Українська"], ["hi", "हिन्दी"], ["ur", "اردو"], ["ar", "العربية"], ["fa", "فارسی"]
  ];
  var RTL = { ar: 1, fa: 1, ur: 1 };

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var D = {};               // 読み込んだ言語データ
  var lang = "ja", showJa = store.get("gm_showja", false);
  var wrongIds = store.get("gm_wrong", []);
  var S = null;

  window.I18N = { add: function (code, data) { D[code] = data; } };

  function load(code, cb) {
    if (D[code]) return cb();
    var s = document.createElement("script");
    s.src = "i18n/" + code + ".js";
    s.onload = cb;
    s.onerror = cb;
    document.head.appendChild(s);
  }
  function guessLang() {
    var saved = store.get("gm_lang", null);
    if (saved) return saved;
    var navs = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < navs.length; i++) {
      var n = String(navs[i]).toLowerCase();
      if (n === "fil" || n.indexOf("fil-") === 0) return "tl";
      n = n.slice(0, 2);
      for (var j = 0; j < LANGS.length; j++) if (LANGS[j][0] === n) return n;
    }
    return "en";
  }
  function $(id) { return document.getElementById(id); }
  function ui(k) {
    var d = D[lang] && D[lang].ui && D[lang].ui[k];
    return d !== undefined ? d : D.en.ui[k];
  }
  function byId(id) { for (var i = 0; i < QUESTIONS.length; i++) if (QUESTIONS[i].id === id) return QUESTIONS[i]; }
  function tq(q) { // [問題文, 解説]（翻訳がなければ英語）
    if (lang === "ja") return [q.q, q.e];
    var t = (D[lang] && D[lang].q && D[lang].q[q.id]) || D.en.q[q.id];
    return t;
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function show(id) { ["home", "quiz", "result"].forEach(function (s) { $(s).classList.toggle("hide", s !== id); }); window.scrollTo(0, 0); }
  function mark(b) { return b ? "○" : "×"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function langName(c) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === c) return LANGS[i][1]; return c; }

  function reportUrl(q) {
    var p = "template=mistake.yml&title=" + encodeURIComponent("[Q" + q.id + "][" + lang + "] ") +
      "&qid=" + q.id + "&language=" + encodeURIComponent(lang);
    return REPO + "/issues/new?" + p;
  }

  function setLang(code) {
    load("en", function () {
      load(code, function () {
        lang = D[code] || code === "ja" ? code : "en";
        store.set("gm_lang", lang);
        renderStatic();
        if (S && !$("quiz").classList.contains("hide")) renderQ();
        if (!$("result").classList.contains("hide")) renderResult();
      });
    });
  }

  function renderStatic() {
    var html = document.documentElement;
    html.lang = lang === "tl" ? "fil" : lang;
    html.dir = RTL[lang] ? "rtl" : "ltr";
    var sel = $("langsel");
    if (!sel.options.length) {
      LANGS.forEach(function (l) { var o = document.createElement("option"); o.value = l[0]; o.textContent = l[1]; sel.appendChild(o); });
      sel.onchange = function () { setLang(this.value); };
    }
    sel.value = lang;
    $("t-title").textContent = ui("title");
    $("t-lead").textContent = ui("lead");
    $("t-facts").innerHTML = ui("facts").map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
    $("b-mock").textContent = ui("mock");
    $("b-practice").textContent = ui("practice");
    $("b-review").textContent = ui("review") + " (" + wrongIds.length + ")";
    $("t-showja").textContent = ui("showja");
    $("showja").checked = showJa;
    $("showja").parentNode.style.display = lang === "ja" ? "none" : "flex";
    var reviewed = lang === "ja" || (D[lang] && D[lang].reviewed);
    $("t-notice").innerHTML = "<b>" + esc(ui("noticeHead")) + "</b> " + esc(ui("notice")) +
      (reviewed ? "" : "<br><br>" + esc(ui("unreviewed")) + ' <a href="review.html?lang=' + encodeURIComponent(lang) + '">' + esc(ui("help")) + "</a>");
    $("b-quit").textContent = ui("quit");
    $("b-again").textContent = ui("again");
    $("b-home").textContent = ui("home");
    $("t-footer").innerHTML = esc(ui("footer")) + ' · <a href="about.html">' + esc(ui("about")) + "</a>";
  }

  function start(mode) {
    var pool;
    if (mode === "mock") pool = shuffle(QUESTIONS).slice(0, MOCK_N);
    else if (mode === "practice") pool = shuffle(QUESTIONS);
    else {
      pool = shuffle(wrongIds.map(byId).filter(Boolean));
      if (!pool.length) { alert(ui("noReview")); return; }
    }
    S = { mode: mode, qs: pool, i: 0, answers: [], picked: null, revealed: false };
    show("quiz");
    renderQ();
  }

  function renderQ() {
    var q = S.qs[S.i], t = tq(q);
    $("qcount").textContent = (S.i + 1) + " / " + S.qs.length;
    $("qmode").textContent = ui(S.mode + "Label");
    $("qbar").style.width = (S.i / S.qs.length * 100) + "%";
    $("qtext").textContent = t[0];
    $("qja").textContent = (showJa && lang !== "ja") ? q.q : "";
    $("b-o").className = S.picked === true ? "sel" : "";
    $("b-x").className = S.picked === false ? "sel" : "";
    $("b-o").disabled = $("b-x").disabled = S.revealed;
    $("fb").innerHTML = S.revealed ? feedback(q, S.picked) : "";
    $("b-next").textContent = S.i === S.qs.length - 1 ? ui("finish") : ui("next");
    $("b-next").disabled = S.picked === null;
  }

  function explain(q) {
    var t = tq(q);
    return esc(t[1]) + '<div class="ref">' + esc(q.ref) + " · Q" + q.id +
      ' · <a target="_blank" rel="noopener" href="' + reportUrl(q) + '">' + esc(ui("report")) + "</a></div>";
  }
  function feedback(q, picked) {
    var ok = picked === q.a;
    return '<div class="fb ' + (ok ? "ok" : "ng") + '"><b>' + esc(ok ? ui("correct") : ui("wrong")) + "</b>　" +
      esc(ui("answer")) + ": " + mark(q.a) + "<br>" + explain(q) + "</div>";
  }

  function pick(v) {
    if (S.revealed) return;
    S.picked = v;
    if (S.mode !== "mock") S.revealed = true;
    renderQ();
  }

  function next() {
    if (S.picked === null) return;
    var q = S.qs[S.i];
    S.answers.push({ id: q.id, picked: S.picked, ok: S.picked === q.a });
    updateWrong(q.id, S.picked === q.a);
    S.i++; S.picked = null; S.revealed = false;
    if (S.i >= S.qs.length) { show("result"); renderResult(); renderStatic(); }
    else renderQ();
  }

  function updateWrong(id, ok) {
    var k = wrongIds.indexOf(id);
    if (ok && k >= 0) wrongIds.splice(k, 1);
    if (!ok && k < 0) wrongIds.push(id);
    store.set("gm_wrong", wrongIds);
  }

  function renderResult() {
    var n = S.answers.length, c = S.answers.filter(function (a) { return a.ok; }).length;
    $("rscore").textContent = c + " / " + n;
    if (S.mode === "mock") {
      var p = c >= PASS;
      $("rscore").className = "big " + (p ? "pass" : "fail");
      $("rmsg").textContent = p ? ui("pass") : ui("fail");
    } else { $("rscore").className = "big"; $("rmsg").textContent = ""; }
    var wrong = S.answers.filter(function (a) { return !a.ok; });
    $("rlist").innerHTML = wrong.map(function (a) {
      var q = byId(a.id);
      return '<div class="item"><div><b>' + esc(tq(q)[0]) + "</b></div>" +
        ((showJa && lang !== "ja") ? '<div class="qja">' + esc(q.q) + "</div>" : "") +
        "<div>" + esc(ui("your")) + ": " + mark(a.picked) + "　" + esc(ui("answer")) + ": " + mark(q.a) + "</div>" +
        "<div>" + explain(q) + "</div></div>";
    }).join("");
    $("rlist").style.display = wrong.length ? "block" : "none";
  }

  $("b-mock").onclick = function () { start("mock"); };
  $("b-practice").onclick = function () { start("practice"); };
  $("b-review").onclick = function () { start("review"); };
  $("b-o").onclick = function () { pick(true); };
  $("b-x").onclick = function () { pick(false); };
  $("b-next").onclick = next;
  $("b-quit").onclick = function () { S = null; renderStatic(); show("home"); };
  $("b-again").onclick = function () { start(S.mode); };
  $("b-home").onclick = function () { renderStatic(); show("home"); };
  $("showja").onchange = function () { showJa = this.checked; store.set("gm_showja", showJa); };

  load("ja", function () { setLang(guessLang()); });
})();
