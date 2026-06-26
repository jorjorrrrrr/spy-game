<div align="center">

<img src="assets/icons/icon-192.png" width="104" alt="logo" />

# 誰是臥底 · Who is the Spy

**一款美麗、離線、跨裝置的派對推理遊戲。**
**A beautiful, offline, cross-device party game of words & deception.**

純前端 · 零安裝 · 可裝到手機主畫面 — No build step · No tracking · Installable PWA

</div>

---

## ✨ 特色 · Features

| | |
|---|---|
| 🎨 **精緻畫風** | 玻璃擬態 UI、向量插畫、流暢動畫 — Glassmorphism, vector art, smooth motion |
| 🌗 **雙主題** | 夜晚 / 早晨模式，自動跟隨系統 — Night / Morning themes, follows system |
| 🌍 **雙語** | 繁體中文 + English，一鍵切換 — Full zh-TW + English |
| 📴 **完全離線** | 可安裝為 App，無網路也能玩 — Works fully offline (installable PWA) |
| 📱 **手機優先** | 同時支援手機與電腦 — Mobile-first, also great on desktop |
| 👥 **4–15 人** | 可設定臥底與白板人數 — 4–15 players, configurable spies & blanks |
| 🗳️ **主持人投票** | 由主持人在裝置上裁定淘汰 — Host tallies & taps the eliminated player |
| 📚 **可匯入題庫** | 手動新增，或匯入 `xlsx` / `csv` — Manual entry or `xlsx`/`csv` import |
| ✏️ **自訂玩家** | 設定每位玩家名稱 — Set every player's name |
| ⏱️ **發言計時** | 可選的每位發言倒數 — Optional speaking timer |

內建 **14 個分類、雙語各 200+ 組詞** — 14 built-in categories with 200+ bilingual word pairs.

## 🎮 怎麼玩 · How to Play

1. **查看身份** — 手機輪流傳給每位玩家，偷偷看自己的詞（白板沒有詞）。
2. **輪流形容** — 依發言順序，每人用「一句話」形容自己的詞，不能直接說出來。
3. **主持人投票** — 討論後全場投票，主持人點選得票最高者淘汰並揭曉身份。
4. **勝負** — 揪出所有臥底 → 平民勝；臥底存活到與平民人數相等 → 臥底勝。

> Most players (civilians) share one word; a few spies get a similar but different word; an optional *blank* gets none. Describe, deduce, and vote out the impostors.

## 🚀 執行與部署 · Run & Deploy

**本機 · Locally** — 直接用瀏覽器開啟 `index.html` 即可遊玩（支援 `file://`）。
為了讓「安裝到主畫面 / Service Worker 離線」完整生效，建議用簡單的靜態伺服器：

```bash
# 任選一種 — pick any
python3 -m http.server 8000      # then open http://localhost:8000
npx serve .
```

**部署到 GitHub Pages · Deploy to GitHub Pages**

```bash
git init && git add -A && git commit -m "init"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

到 GitHub 倉庫的 **Settings → Pages**，將 *Source* 設為 `Deploy from a branch` → `main` / `/ (root)`。
本專案所有路徑皆為相對路徑，於 `https://<you>.github.io/<repo>/` 子路徑下可正常運作。
（也已附 `.github/workflows/pages.yml`，推上去即自動部署。）

## 📥 匯入題庫格式 · Word-bank Import Format

`csv` 或 `xlsx`，第一列為標題，欄位順序如下（可在 App 內下載範本）：

| category | wordA | wordB | language *(選填)* |
|----------|-------|-------|-------------------|
| 飲料 | 可樂 | 雪碧 | zh-TW |
| Animals | Tiger | Lion | en |

- `wordA` 為平民詞、`wordB` 為臥底詞（遊戲每局會隨機對調哪邊是臥底）。
- `language` 留空時，預設使用目前介面語言。
- 相同 `category` + `language` 的多列會自動合併為同一分類。

## 🛠️ 技術 · Tech

純 **HTML / CSS / Vanilla JS**，零相依、零建置工具。
資料以 JS 內嵌（不依賴 `fetch`，故 `file://` 亦可離線運作）；
`xlsx` 解析使用本地 vendored [SheetJS](https://sheetjs.com/)；
離線由 Service Worker (`sw.js`) + Web App Manifest 提供。

```
index.html
css/styles.css          設計系統 · 雙主題
js/  i18n · storage · wordbank · importer · game · ui · app
data/words.js           內建題庫（雙語）
vendor/xlsx.full.min.js  SheetJS（離線 xlsx）
sw.js · manifest.webmanifest
assets/icons/           App 圖示
```

## 📄 授權 · License

MIT — 詳見 [LICENSE](LICENSE)。內含的 SheetJS 採 Apache-2.0 授權。
