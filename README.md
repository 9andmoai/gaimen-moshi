# 外免切替 知識確認 無料模試 / Free practice test for foreign license conversion in Japan

**▶ https://9andmoai.github.io/gaimen-moshi/**

外国の運転免許を日本の免許に切り替える「知識確認」（2025年10月から文章問題50問・90%以上で合格）の無料模試です。
A free practice test for the knowledge test you take when converting a foreign driver's license to a Japanese one
(since October 2025: 50 written questions, pass at 90%).

- 21 languages: 日本語, English, Tiếng Việt, 中文, Português, Tagalog, नेपाली, Bahasa Indonesia, 한국어, မြန်မာ, සිංහල, Español, ไทย, ខ្មែរ, Монгол, Русский, Українська, हिन्दी, اردو, العربية, فارسی
- Mock test (50 random questions), practice mode with explanations, review of your mistakes
- Each question cites the article of the Road Traffic Act (道路交通法) it is based on
- No login, no ads, no tracking. Progress is saved only in your browser.

## ⚠️ Please note / ご注意

- These are **not official police questions**. All questions are original, written from the law (as of December 2026).
  Always check your prefectural police for the real test format and languages.
- **Translations were made with AI and have not been checked by native speakers yet.**
  公式問題ではありません。翻訳は AI によるもので、ネイティブの確認はまだです。

## Help us / 手伝ってください

Native speakers: open the **[review page](https://9andmoai.github.io/gaimen-moshi/review.html)** to see all questions side by side and send notes, or fix translations directly in the browser. See **[CONTRIBUTING.md](CONTRIBUTING.md)**.
Found a mistake? Press "Report a mistake" under any question, or [open an issue](https://github.com/9andmoai/gaimen-moshi/issues/new/choose).

## Files

| File | What |
|---|---|
| `questions.js` | Japanese source: 64 questions, answers (○/×), law articles |
| `i18n/<code>.js` | One file per language |
| `app.js`, `index.html` | The app (plain JavaScript, no build step) |
| `review.html` | Review page for translators (all questions side by side) |
| `tools/check-i18n.js` | Checks every language has every question and UI text |

Run locally: open `index.html` through any static server.
