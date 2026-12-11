# futrdcu

《受詛咒的王城》：單頁文字探索遊戲，入口為 `index.html`。

## 啟動

需要 Python 3，不需要安裝第三方套件或執行建置。

```bash
cd /workspace/futrdcu
python3 -m http.server 3000 --bind 0.0.0.0
```

在瀏覽器開啟伺服器的 3000 埠即可遊玩。按 `Ctrl+C` 停止伺服器。
本機下載專案後，請改為先切換到自己的專案目錄。

## 遊戲與存檔

點擊「開始探索」進入遊戲；首次取得武器或進入賜福時會顯示教學。
存檔使用瀏覽器的 localStorage，不同瀏覽器或網站來源不共用存檔。

## 場景圖片

`images/grace.jpg` 已包含在專案中，為發現賜福時顯示的原始 JPEG 素材，會等比例縮放並置中。

`images/beast.png` 尚未提供，可稍後補上。

缺少圖片時會顯示提示，文字探索仍可進行。

## GitHub Pages 發布

在 GitHub 專案中依序開啟 **Settings → Pages**：

1. 在 **Build and deployment** 的 **Source** 選擇 **Deploy from a branch**。
2. 在 **Branch** 選擇 **main**，資料夾選擇 **/(root)**，按 **Save**。
3. 到 **Actions** 確認 Pages 部署成功，回到 **Settings → Pages** 按 **Visit site**。

預期遊戲網址為 https://113103015.github.io/futrdcu/ ，以 GitHub 實際顯示的網址為準。
首次部署可能需要數分鐘；成功後即可用手機瀏覽器開啟。
後續更新推送到 `main` 後會自動重新部署。

若修改經由 Pull Request 提交，先將 Pull Request 合併至 `main` 再等待部署。
若看不到 Pages 的分支發布選項，請確認自己的專案管理權限，以及帳號方案是否支援該儲存庫的可見性。

## 第二階段存檔格式與行為

- `saveVersion: 2`，使用 `eldenRingGameSaveV2`。`currentNode` 是繼續遊戲的位置；`lastGraceNode` 是死亡復活點，尚未啟動賜福時為 `null`，死亡回到起點。
- 每次切換場景、閱讀記憶或裝備時儲存完整進度。死亡只改變位置，不回滾物品、裝備、數值與獎勵紀錄。開始新旅途會在進入起點時取代新版進度。
- `visitedNodes` 記錄已領取探索獎勵的場景；`completedEvents` 記錄一次性事件（例如 `memory:old_pendant`）。未來可使用 `hasCompletedEvent(id)` 查詢、`completeEvent(id)` 首次完成時回傳 `true`；事件及獎勵修改完成後呼叫 `saveGame()` 一起儲存。
- 無版本號的 `eldenRingGameSave` 會先原樣備份至 `eldenRingGameSaveBackupV1`（已有備份則保留），成功後才寫入新版鍵。原始舊鍵不改動。背包物件（含 `isUnread`）、裝備、探索度、武力與既有教學標記均保留。
- 舊存檔沒有造訪歷史，無法精準還原。轉換保留原探索度，將目前既有的所有探索獎勵場景視為已結算，避免再領；因此尚未探索場景的探索加分也會被保守略過。物品與尚未閱讀的記憶仍能正常取得。無獨立賜福紀錄時，起點／檢查身上視為尚無賜福，其餘舊場景推定已經過 `grace_1`。
- 新版鍵存在時只讀新版，切回舊程式造成的舊鍵變動不會再合併，避免獎勵重算。損壞或未知版本的新版存檔不會自動覆寫。備份／轉換失敗時不提供該存檔的繼續遊戲功能，保留原資料；無法儲存時會顯示提示。
- 存檔仍依賴同一網站來源的 localStorage；更換裝置、清除網站資料或使用不同來源不會自動轉移。

## 本地瀏覽器回歸測試

`tests/save-state.cjs` 需要 Node.js、Playwright 與 Chromium；不屬於遊戲執行依賴，不需要修改前端架構。已有 Playwright 的環境可執行：

```bash
node tests/save-state.cjs
```

若模組或瀏覽器不在預設位置，可指定 `PLAYWRIGHT_MODULE`（模組完整路徑）及 `CHROMIUM_PATH`。腳本會在本機 3100 埠啟動暫時伺服器，以獨立的無頭瀏覽器測試，不會使用個人瀏覽器存檔。

涵蓋新遊戲、教學、背包與裝備、記憶獎勵、重複探索、實際戰鬥按鈕失敗復活、重新整理、舊存檔轉換及備份、舊版鍵隔離、儲存失敗及損壞／未來版本保護、Pages 子路徑圖片。部分狀態組合透過頁面內遊戲函式設定；不等同完整人工遊玩測試。`images/beast.png` 的既有 404 會獨立回報。

### 守靈犬擊敗狀態回歸測試

```bash
node tests/boss-state.cjs
```

使用相同的 Playwright／Chromium 設定，暫時伺服器使用本機 3101 埠。一般遊戲流程以瀏覽器實際點擊驗證：初遇、戰敗再挑戰、裝備後獲勝、回賜福再探索、重新整理後繼續，以及新旅途重新挑戰。另包含舊戰鬥回呼、重複勝利入口、歷史存檔補旗標的自動測試。

守靈犬首次勝利記錄 `completedEvents` 的 `boss:guardian_hound:defeated`，連同獎勵一起存檔；再次進入長廊改為戰鬥後的敘述，不再進入戰鬥或領取勝利獎勵。新遊戲清除此事件。既有 V2 或無版本號存檔，依地下室鑰匙或目前 `win` 場景補回擊敗旗標，保留其他事件與數值；不會憑 `visitedNodes` 推定勝利，因為舊存檔遷移可能預先結算所有場景探索度。仍沿用 V2 格式與既有備份流程。
