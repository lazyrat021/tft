# TFT Quick Comps — 聯盟戰棋陣容與裝備極速查詢工具

輕量、無廣告的 **GitHub Pages 線上版 + Windows PWA** 聯盟戰棋陣容與裝備查詢工具，專為比直接開 MetaTFT 更流暢、快速查表而設計。

## 特色功能

- **免開 localhost！直接放上 GitHub Pages 即可即時更新**：
  - 網頁端支援直接向 MetaTFT 公開 API 同步最新 Set 陣容、各段位勝率／平均名次、英雄推薦出裝與繁體中文／英文雙語資料（瀏覽器會自動快取 10 分鐘，開啟秒載）。
  - 內建 **GitHub Actions 自動部署與定時備援工作流**（每 6 小時更新一次靜態快照），就算未來遇 CORS 異動或網路受限也能自動回退，並支援手動匯入／匯出 JSON。
  - 在 Chrome / Edge 開啟你的 GitHub Pages 網址後，點一下右上角「**＋ 安裝 App**」，即可變成獨立 Windows 桌面視窗 App，永遠不用開終端機或本機伺服器！
- **極簡高速查詢介面**：
  - 按 `/` 隨時聚焦搜尋框，支援**繁體中文、英文與常見裝備簡稱**（如 `ie`、`lw`、`shojin`、`bb`、`rb`、`jhin`、`燼`）。
  - 支援依強度分級（S/A/B/C/收藏）、營運節奏（Fast 8 / Fast 9 / 賭狗 / Standard）、段位與中／英／雙語切換。
  - **手上核心裝備 & 特性道具（紋章）反查**：點選目前擁有的核心裝備（支援物理/法術/坦克/功能分類與快篩）或多件特性紋章（例如同時選 3 個特性道具），系統自動依綜合契合度排序最適合的陣容並高亮對應裝備與羈絆。
  - **強化符文分級表 & 三選一快速對比**：即時同步 MetaTFT 強化符文 S/A/B/C/D 分級表，支援銀／金／彩品質、2-1／3-2／4-2 階段與戰鬥／經濟／裝備／特性／成長／策略篩選，並支援用 `/` 分隔多關鍵字並排對比三選一。
  - **裝備合成 & 英雄推薦出裝 (BiS)** 獨立分頁，以及適合副螢幕／小視窗的「**緊湊模式**」。

---

## 部署到 GitHub Pages（免 localhost，3 步驟完成）

1. 到 [GitHub](https://github.com/new) 建立一個新的 **Public** Repository（例如命名為 `tft-quick-comps`，不要勾選 README）。
2. 在本專案資料夾開啟終端機（PowerShell / CMD），執行以下指令推送程式碼（把 `<你的GitHub帳號>` 換成你的帳號）：
   ```bash
   git remote add origin https://github.com/<你的GitHub帳號>/tft-quick-comps.git
   git push -u origin main
   ```
3. 回到 GitHub Repository 頁面：
   - 點選上方 **Settings** → 左側 **Pages**
   - 在 **Build and deployment → Source** 選擇 **GitHub Actions**
   - 幾十秒後即可打開 `https://<你的GitHub帳號>.github.io/tft-quick-comps/` 使用！
   - 若想在 Windows 當成獨立桌面程式，在該網頁點瀏覽器網址列的「**安裝應用程式**」即可固定到工作列。

---

## （選用）本機 Windows 直接執行

若仍想在離線或本機執行，也可直接雙擊：
- `start-app-window.bat`：啟動零依賴 PowerShell 本機伺服器並以 Windows 獨立視窗開啟。
- `start.bat`：啟動本機伺服器並以預設瀏覽器開啟 `http://localhost:8765`。
