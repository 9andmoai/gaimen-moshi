// 翻訳ファイルの検査: node tools/check-i18n.js
// すべての i18n/*.js に、questions.js の全問題IDと、en.js の全UIキーがあるか調べる。
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "questions.js"), "utf8"), ctx);
const QS = vm.runInContext("typeof QUESTIONS!=='undefined'?QUESTIONS:window.QUESTIONS", ctx);
const ids = QS.map(q => q.id);
const D = {};
ctx.I18N = { add: (c, d) => { D[c] = d; } };
const dir = path.join(root, "i18n");
const files = fs.readdirSync(dir).filter(f => f.endsWith(".js"));
let errors = 0;
for (const f of files) {
  try { vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx, { filename: f }); }
  catch (e) { console.log(`✗ ${f}: 構文エラー ${e.message}`); errors++; }
}
const uiKeys = Object.keys(D.en.ui);
for (const f of files) {
  const code = f.replace(/\.js$/, ""), d = D[code];
  if (!d) { console.log(`✗ ${f}: I18N.add("${code}", ...) が見つからない`); errors++; continue; }
  const p = [];
  if (!d.name) p.push("name がない");
  const missUi = uiKeys.filter(k => !(k in d.ui));
  if (missUi.length) p.push("UIキー不足: " + missUi.join(", "));
  if (Array.isArray(D.en.ui.facts) && (!Array.isArray(d.ui.facts) || d.ui.facts.length !== D.en.ui.facts.length)) p.push("facts の数が違う");
  if (code !== "ja") {
    const q = d.q || {};
    const miss = ids.filter(i => !Array.isArray(q[i]) || q[i].length !== 2 || !q[i][0] || !q[i][1]);
    if (miss.length) p.push("問題不足/不完全: " + miss.join(", "));
    const extra = Object.keys(q).map(Number).filter(i => !ids.includes(i));
    if (extra.length) p.push("存在しない問題ID: " + extra.join(", "));
  }
  if (p.length) { console.log(`✗ ${f}: ${p.join(" / ")}`); errors++; }
  else console.log(`✓ ${f} (${d.name})`);
}
const appSrc = fs.readFileSync(path.join(root, "app.js"), "utf8");
const listed = [...appSrc.matchAll(/\["([a-z]{2,3})",\s*"/g)].map(m => m[1]);
const codes = files.map(f => f.replace(/\.js$/, ""));
const notListed = codes.filter(c => !listed.includes(c)), noFile = listed.filter(c => !codes.includes(c));
if (notListed.length) { console.log("✗ app.js の LANGS にない: " + notListed.join(", ")); errors++; }
if (noFile.length) { console.log("✗ ファイルがない言語: " + noFile.join(", ")); errors++; }
console.log(errors ? `\n${errors} 件の問題` : `\nすべてOK: ${files.length} 言語`);
process.exit(errors ? 1 : 0);
