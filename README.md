# 雨巷守燈 / Lantern Alley

雨夜裡，巷口的燈一盞盞熄了。你提起最後一盞紙燈，走過雨巷與碼頭，在古廟迎戰吞燈石獸。

這是一款可直接在瀏覽器遊玩的 2D 動作遊戲，部署於 GitHub Pages：

**https://xieyaozhong.github.io/Trytrygame/**

標題畫面可切換 **繁中 / EN**，並選擇故事模式或九十秒攤位限時挑戰。

## 操作

| 動作 | 鍵盤 | 觸控 |
| --- | --- | --- |
| 移動 | `A` `D` 或 `←` `→` | 左下方向鍵 |
| 跳躍 | `W` `↑` 或空白鍵 | 跳 |
| 揮燈 | `J` 或 `Z` | 擊 |
| 衝刺 | `K` 或 `Shift` | 衝 |
| 燈焰 | `L` 或 `X` | 焰 |
| 暫停 | `Esc` 或 `P` | 右上「停」 |
| 重新開始 | `R` | 結算畫面按鈕 |
| 音效 | `M` | 右上「音」 |
| 音樂 | `B` | 右上「樂」 |

音樂與音效會在第一次點擊或按鍵後響起。

## 玩法

### 故事模式
- 三個關卡：雨巷夜市、河岸碼頭、古廟石階。
- 生命、體力、燈焰會顯示在畫面上方。燈焰蓄滿後可放出範圍火焰。
- 敵人出手前會出現紅光預告。古廟石獸有三相，斷臂後招式會改變。
- 清掉當前巷弄的敵人後，往右走到巷口即可進入下一關。

### 攤位限時挑戰
- 九十秒街機局，波次會逐步加密。
- 連擊提高得分倍率；燈焰蓄滿後爆發可一次掃場並獲得額外分數。
- 畫面上方顯示倒數、得分、連擊、倍率與波次。
- 結束後可輸入三字縮寫，寫入本機前十名排行榜；可一鍵再玩，閒置後會回到展示模式。

## 本機執行

這是零建置的靜態網站。在倉庫根目錄啟動任意靜態伺服器即可：

```bash
python3 -m http.server 8080
```

然後開啟 `http://127.0.0.1:8080/`。所有資源都使用相對路徑，因此也能放在 `https://xieyaozhong.github.io/Trytrygame/` 這種子路徑下。

GitHub Pages 目前從 `main` 分支根目錄發佈。合併後即可在上述網址遊玩。倉庫內也附了 `.github/workflows/deploy-pages.yml`，僅供之後改用 GitHub Actions 發佈時手動觸發，不會取代目前的分支發佈。

## English

Lantern Alley is a zero-build browser action game. Open the GitHub Pages URL above, switch the title screen to **EN**, and choose Story Mode or the 90-second Booth Challenge. Keyboard and touch controls both work. The booth board is stored locally in the browser.

## 靈感與授權

玩法氣氛、分層場景、動態光影與可玩頁面的方向，參考了 [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge)（MIT）。本作為原創角色、關卡與程式，沒有搬用該專案的角色或關卡資料。若後續改寫其規格或工具，會依 MIT 授權保留原著作權聲明。

本倉庫以 MIT 授權釋出。
