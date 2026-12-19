# How to contribute / 参加のしかた

This is a free practice test for people converting a foreign driver's license in Japan.
Most translations were written with AI and **have not been checked by native speakers yet**.
Your help makes them safe to study with.

外国の運転免許を日本の免許に切り替える人のための無料模試です。
多くの翻訳は AI で作ったもので、**まだネイティブの確認を受けていません**。

---

## 1. Report a mistake (no account skills needed) / 間違いを知らせる

On the quiz page, press **"Report a mistake"** under the explanation.
A form opens with the question number and language already filled in.
You need a free GitHub account. You can write in any language.

問題の解説の下にある「間違いを報告」を押すと、問題番号と言語が入った報告フォームが開きます。

## 2. Review a whole language (easiest) / 言語全体をまとめて確認する

Open **https://9andmoai.github.io/gaimen-moshi/review.html** and choose your language.
All 64 questions are shown side by side (Japanese original, English, your language).
Write a note under any question, then press **Copy my notes** and send them to us any way you like,
or press **Send on GitHub**. No coding needed.

全64問を日本語・英語・翻訳で並べた確認ページです。メモを書いてまとめて送れます。

## 2b. Fix a translation in your browser / ブラウザで翻訳を直す

1. Open the file for your language: `i18n/<code>.js` (for example `i18n/vi.js`).
2. Press the **pencil icon** (Edit this file).
   GitHub makes your own copy (a "fork") automatically.
3. Change only the text inside the quotes `"..."`.
   Each line looks like this: `12: ["question", "explanation"],`
4. Press **Commit changes** → **Propose changes** → **Create pull request**.
5. An automatic check runs. If it shows ✓, a maintainer will review and merge it.

1. 自分の言語のファイル `i18n/<コード>.js` を開く
2. 鉛筆アイコンを押す（GitHub が自動でコピー＝フォークを作る）
3. `"..."` の中の文だけを直す
4. 「Commit changes」→「Propose changes」→「Create pull request」
5. 自動チェックが ✓ なら、管理者が確認して取り込みます

### Rules for translations / 翻訳のルール

- The Japanese text in `questions.js` is the source. Translate its meaning; do not add or remove conditions.
  The test is true/false, so one missing word ("except…", "only…") can flip the answer.
- Keep numbers exactly: 5 m, 10 m, 30 m, 3 seconds, under 6 years old, 50 km/h, etc.
- Use the same word for the same Japanese term in every question:
  - 徐行 = "slowly enough to stop immediately" (not a fixed speed)
  - 横断歩道 = pedestrian crossing
  - 停止位置 = stopping position
- Do not change `a` (the answer) or `ref` (the law article) in a translation PR.
  If you think the answer or the law is wrong, open a "Report a mistake" issue with a source.

## 3. Mark a language as reviewed / 「確認済み」にする

When a native speaker has checked **all** of the UI text and questions 1–64,
open a **Translation review** issue, or change `reviewed: false` to `reviewed: true`
in the same pull request. The "not checked yet" notice then disappears for that language.

ネイティブが UI と全64問を確認したら、`reviewed: false` を `true` にできます。

## 4. Add a new language / 新しい言語を追加する

1. Copy `i18n/en.js` to `i18n/<code>.js` (use the ISO 639-1 code, e.g. `bn`).
2. Change the first line to `I18N.add("<code>", {` and set `name` to the language's own name.
3. Translate `ui` and all 64 questions. Keep `reviewed: false` unless a native speaker checked it.
4. Add one line to the `LANGS` list at the top of `app.js`: `["<code>", "<name>"]`.
   For right-to-left scripts, also add the code to `RTL`.
5. Run the check (below) and open a pull request.

## 5. Check your work / チェック

```
node tools/check-i18n.js
```

It checks that every language file has every question number and every UI key.
The same check runs automatically on every pull request.

## 6. Changing questions or laws / 問題・条文を変える

Changes to `questions.js` (answers, explanations, law articles) need a primary source:
the article on e-Gov (laws.e-gov.go.jp) or a prefectural police page.
Write the source in the pull request. These changes are reviewed more strictly.

## Privacy

Do not post personal information (name, address, license number, residence card) in issues or pull requests.
Everything on GitHub is public.
