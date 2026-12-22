# 赤霞關・破城之戰　V25.2 曠野奇襲

[線上遊玩](https://sjieng123.github.io/three-kingdom-game/)　·　[原始碼閱讀器](https://sjieng123.github.io/three-kingdom-game/reader.html)　·　[檔案與函式索引](INDEX.md)　·　[開發計畫](PLAN.md)

本專案使用 Three.js 與 WebGL 2。主分支按功能拆分 V25.2 的 JavaScript、HTML、CSS 和素材，保留原有遊戲內容與存檔格式。在閱讀器按 `/` 搜尋，在行號上按一下可取得定位連結，雙擊函式名稱可跳至定義。

## 從哪裡開始讀

| 想確認的行為 | 入口 | 接著看 |
|---|---|---|
| 選角與出戰 | [selection.js](src/menu/selection.js) 的 launch | [lifecycle.js](src/battle/lifecycle.js) 的 startMission、restart |
| 逐幀執行與輸入 | [loop.js](src/battle/loop.js) 的 frame、simulate、fight | [camera.js](src/battle/camera.js) 的 relativeMove、updateOrbit、lens |
| 地圖、尺寸與道路 | [layouts.js](src/battle/layouts.js) 的 layouts | [terrain.js](src/battle/terrain.js)、[forts.js](src/battle/forts.js) |
| 據點守軍與敵將撤兵 | [garrison.js](src/battle/garrison.js) 的 planGarrison、routOnDefeat | [logistics.js](src/battle/logistics.js) 的 warSetup、[campaign.js](src/battle/campaign.js) 的 officerLost |
| 巡邏小隊 | [patrols.js](src/battle/patrols.js) 的 patrolTick | [field-columns.js](src/battle/field-columns.js) 的 fieldRanks252、[tests/patrols.js](tests/patrols.js) |
| 軍團跨野行軍 | [navigation.js](src/battle/navigation.js) 的 openPath252 | [campaign.js](src/battle/campaign.js) 的 march、[field-columns.js](src/battle/field-columns.js) |
| 搶門與攻城 | [gates.js](src/battle/gates.js) 的 watch252、collide252、rush252 | [siege.js](src/battle/siege.js) 的 unseal、[wall-battle.js](src/battle/wall-battle.js) 的 inner25 |
| 戰鬥與技能 | [combat.js](src/battle/combat.js) 的 knock | [combos.js](src/battle/combos.js)、[abilities.js](src/battle/abilities.js)、[riding-combat.js](src/battle/riding-combat.js) |
| 戰功與存檔相容 | [saves.js](src/menu/saves.js) 的 parse18、settle18 | [weapons.js](src/menu/weapons.js)、[stable.js](src/menu/stable.js) |

### 追蹤一次搶門

1. 每個物理步驟由 fight 呼叫 watch252。warn252 比對城池歸屬、單位陣營與距離。每道門用自己的 hold、alert、open、passed 記錄狀態。
2. [terrain.js](src/battle/terrain.js) 內 alarm252 設定警戒半徑，close252 設定關門秒數。城門動畫在 [siege-view.js](src/battle/siege-view.js) 的 drawSiege。
3. 移動後 [siege-input.js](src/battle/siege-input.js) 的 frontCollision 交給 collide252 判斷牆面、門縫與移動方向。aperture252 根據開度算出可通行的半寬。
4. 成功穿過門檻後 rush252 令該門重新開啟。雙門城的 unseal 轉入 inner25，仍需突破內門。測試案例在 [terrain.js](tests/terrain.js) 與 [siege.js](tests/siege.js)。

## 本機建置

使用 Node.js 20 或以上及 npm。已在 Node.js 24 測試。在包含 package.json 的專案根目錄執行下列指令。

```sh
npm ci
npm run build
npm run debug
```

用支援 WebGL 2 的瀏覽器直接開啟 **dist/index.html** 即可離線遊玩。**dist/debug.html** 使用未壓縮的戰鬥程式，適合開啟瀏覽器開發者工具下斷點。修改 src 後重新執行對應的建置指令，再重新整理頁面。若在限制本機檔案的瀏覽器測試，可在專案目錄執行 `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` 並開啟 [本機遊戲](http://127.0.0.1:8000/)。

遊戲將進度存在瀏覽器的 localStorage。換檔名、開啟位置或網站時，請先從「武將養成」匯出 JSON 備份。測試程式使用獨立的臨時瀏覽器環境。

## 線上發布

推送到 `main` 後，[GitHub Actions](.github/workflows/pages.yml) 會執行全部測試，再以 `npm run pages` 建置網站並發布到 GitHub Pages。Pull request 也會跑同一組測試，但不發布。儲存庫的 Settings → Pages → Source 須設為 GitHub Actions。無需提交 `dist`。

本機可執行 `npm run pages`，再執行 `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/pages`。開啟 [遊戲](http://127.0.0.1:8000/) 或 [閱讀器](http://127.0.0.1:8000/reader.html)。網站版與離線單檔版一樣由 esbuild 打包戰場，差別在於圖片、字型、CSS 與腳本分檔載入，網址後附內容雜湊，更新後瀏覽器會重新下載。[lib](lib) 只存放閱讀器內嵌的 highlight.js，更新後請執行 `npm run vendor` 並提交變更。Three.js 由 node_modules 打包，不另存副本。

## 檔案與載入順序

- [src/core](src/core) 是逐步抽出的真正 ES 模組，目前有數學工具和可重現的亂數產生器。它們不依賴遊戲狀態，戰場檔案各自匯入用到的函式。亂數種子放在 `rng.seed`，測試以 `rng.fixed` 固定每場戰役的開局種子。
- [src/render/kit.js](src/render/kit.js) 是 Three.js 工具：場景、鏡頭、燈光、材質、幾何輔助、`Model` 網格建構器與色盤。建立這些物件不會碰到 GPU，所以可以提早載入。WebGL 2 的 context、渲染器與天空仍在 [rendering.js](src/battle/rendering.js)，出戰時才建立。
- [src/audio/sound.js](src/audio/sound.js) 是以 Web Audio API 合成的戰鬥音效與戰鼓。原本與按鍵、訊息、戰況初值放在同一個檔案，現在那部分改名為 [session.js](src/battle/session.js)。
- [src/state/game.js](src/state/game.js) 的 `game` 物件存放被多個戰場檔案改寫的狀態，共 136 項，例如目前城池 `game.town`、敵將 `game.general`、關卡 `game.level`、生命 `game.hp`、士氣相關的 `game.forces`。模組不能改寫匯入的變數，但可以改物件的屬性，所以這些狀態要先集中到物件上，檔案才能逐一改成模組。每個值仍在原本宣告的位置設定，初始化順序不變。未打包的原生模組測試會把 `game` 換成會檢查的版本，在值設定前就讀取會直接報錯，保留原本 `let` 的初始化順序檢查。
- [src/combat](src/combat) 存放戰鬥相關的模組。[fighter.js](src/combat/fighter.js) 的 `fighter` 物件集中玩家武將的連段、輸入緩衝、跳躍、格擋、蓄力、翻滾、完美格擋與反擊窗口、受擊與受身狀態。以前這些分散在各檔案的全域變數，以及 `art16` 和 `war19` 兩個物件裡。`art16` 現在只留招式提示、武藝譜與戰鬥統計，`war19` 只留武器、寶匣與武器特效。[rules.js](src/combat/rules.js) 定義武將的明確狀態（浮空、倒地、踉蹌、翻滾、蓄力、攻擊、格擋、空中、閒置）與狀態之間的轉換，例如受擊、受身、翻滾、舉盾、完美格擋與蓄力，所有時間與格數放在 [profiles.js](src/combat/profiles.js) 的角色參數裡，玩家的參數也以 `TIMING` 這個名稱提供給戰場程式。每條規則的最後一個參數是角色，預設為 `fighter`，所以同一套規則可以套用在任何以 `createActor(參數)` 建立的角色上。敵將也各有一個角色物件（`general.body`），翻滾與格擋走同一套規則，參數見 `OFFICER` 與 `officerProfile`：翻滾 0.55 秒且全程無敵，冷卻依兵種與難度而定，舉盾時有 6 格。名將的格擋在格數夠時完全擋下攻擊，一般敵將則是減傷，格數用完都會破防。敵將的踉蹌、浮空、倒地與受身也由 `isHurt`、`canUkemi`、`beginUkemi` 判定：踉蹌約 0.185 秒、前段可受身，被擊飛後下落到 1.4 以下或落地 0.2 秒內可受身。敵將的擊倒仍以 `knockTime`、`knockAge`、`airTime` 計時並驅動動畫與滑行，`syncKnock` 把它們同步到角色物件。[reach.js](src/combat/reach.js) 規定攻擊的高度範圍：目標的腳必須在英雄腳下上下一定距離內才會被打到，一般攻擊 2.6、無雙 8、黃忠的箭 12。城牆走道高約 9.8，所以在地面揮刀或放無雙都打不到城上的弓手，跳到相近高度或用箭才打得到。被擊飛的士兵與敵將也照這個規則判定。這些規則只讀寫角色物件，戰場檔案負責過場、單挑、騎乘等外部條件，以及音效、粒子和提示。野戰與單挑共用同一套完美格擋與反擊狀態，只是參數不同：單挑的窗口較寬（0.245 秒對 0.22 秒）、沒有冷卻、不給無敵時間，反擊是一次加倍傷害而不是反擊招式。進入與結束單挑時會清掉尚未用掉的反擊。
- [src/battle](src/battle) 的戰場檔案都是 ES 模組。每個檔案從 `src/core` 等共用模組與 [index.js](src/battle/index.js) 匯入用到的名稱，並在檔尾匯出其他檔案用到的名稱。index.js 依載入順序匯出全部戰場檔案。它在執行時，各檔案從它匯入不會提早啟動其他檔案，所以檔案依清單順序一個接一個執行，頂層程式碼的先後與原本組裝時相同。新增戰場檔案時要加進 index.js，並在 [_data/order.json](_data/order.json) 的同一位置加上檔名與說明，原始碼閱讀器依這份清單排列檔案。[單元測試](tests/unit/modules.test.mjs) 會確認兩份清單一致，且每個匯入的名稱都有檔案匯出，選單也一樣。
- [src/menu](src/menu) 的選單檔案也是 ES 模組，以 [index.js](src/menu/index.js) 依序匯出，做法與戰場相同。被多個選單檔案改寫的值放在 [src/state/menu.js](src/state/menu.js) 的 `ui` 物件：選中的武將 `ui.chosen`、武器庫是否依品質排列 `ui.quality19`，以及上次顯示武器庫的武將 `ui.lastOfficer19`。選單與戰場之間仍透過 `window.mountBattle`、`window.startMission`、`window.campaign` 溝通。
- [src/app](src/app) 以 React 繪製整個選單。[screens.jsx](src/app/screens.jsx) 在頁面的 `#front` 裡建立一棵 React 樹，包含封面、標誌、音樂按鈕與每個畫面的 `<section>`，只有目前頁面 `page` 的畫面會顯示。這棵樹在所有選單檔案執行完後，由最後載入的 [src/menu/screens.js](src/menu/screens.js) 同步掛上。畫面有標題畫面的[按鈕](src/app/Home.jsx)、[選項](src/app/Settings.jsx)、[勢力與武將選擇](src/app/Heroes.jsx)、[選關、難度與載入畫面](src/app/Missions.jsx)、[軍馬廄](src/app/Stable.jsx)，以及[武將養成](src/app/School.jsx)的天賦圖、征戰錄與存檔匯出匯入，其中包含[武器庫](src/app/Armory.jsx)與[鐵匠鋪](src/app/Shop.jsx)。
- 畫面只負責顯示，狀態與規則仍在 src/menu。畫面直接讀選單的狀態，例如 `settings`、目前的關卡 `choice`、難度 `difficulty`、選將畫面的 `realm` 與 `pickHouse`，以及 `ui`。按鈕呼叫 src/menu 的函式，例如 `show()`、`chooseRank()`、`launch()`。較大的畫面各有一個讀取狀態的函式與一組動作：軍馬廄是 `stable21()` 與 `choose21()`、`equip21()`、`release21()` 等，武器庫是 `vault19()` 與 `pick19()`、`lock19()`、`equip19()`、`sort19()`，秘武展示櫃是 `case201()` 與 `seek201()`，鐵匠鋪是 `forge20()` 與 `switch20()`、`pickStock20()`、`mark20()`、`apply20()`、`accept20()`、`dismiss20()`，養成頁是 `school18()` 與 `tab18()`、`learn18()`、`clear18()`、`write18()`、`read18()`、`load18()`、`accept18()`、`close18()`。鐵匠鋪確認時以 `ticket20` 記下當時的武器與材料，確認前再比對一次。新獲的馬在第一次檢視時標為已看過，但在這次檢視中仍顯示「新獲」。武將的立繪在每次選將時重播滑入動畫，以 `ui.picks` 計數觸發。武器與秘武的圖仍是 armory.js 與 weapons.js 產生的 SVG 字串。
- 選單程式改了畫面顯示的狀態後要呼叫 [src/state/menu.js](src/state/menu.js) 的 `changed()`，畫面透過 [store.js](src/app/store.js) 的 `useMenu()` 訂閱並重繪。掛上後 `changed()` 以 `flushSync` 同步重繪，呼叫之後的程式看到的就是更新後的畫面，例如可以直接把焦點移到新選中的按鈕。`#front` 的 `data-page` 與 `data-hero` 屬性仍由 `show()` 與 `chooseWarrior()` 設定，樣式依它們切換背景。鍵盤操作由 selection.js 掛在視窗上的處理函式負責。戰場的暫停與戰後畫面也由同一棵樹以 portal 畫進 [page.html](src/ui/page.html) 的 `#overlay` 與秘武對話框 `#unlock201`，見 [Overlay.jsx](src/app/Overlay.jsx)。戰場與選單分開打包，兩邊都會改這個畫面，所以它的狀態放在 [src/state/overlay.js](src/state/overlay.js)，存在一個全域物件上，兩份打包裡的這個模組讀寫的是同一份。內容包括畫面是否開啟、標題與統計、戰功、秘武試煉結果、戰利品、軍馬與秘武對話框。改了之後呼叫 `overlayChanged()` 同步重繪。暫停、重新出戰、下一關、畫質、選擇關卡、返回選單與武將養成這幾個按鈕要操作戰場，由戰場在掛載時把函式放進 `overlay.actions`。戰場上的其他介面仍由 page.html 的 HTML 與戰場程式繪製。
- 人物在畫面上比戰場規則裡的尺寸大 15%，倍率是 [kit.js](src/render/kit.js) 的 `FIGURE`。小兵、友軍、武將（含玩家）、單挑觀眾、城上與攻城的士兵、馬匹與影子都依此放大，騎乘的座位高度也跟著提高，所以人仍坐在馬背上。只改外觀：打擊範圍、高度判定與站位間距都不變。
- [src/render/style.js](src/render/style.js) 是可愛畫風的試作，在網址後加上 `?style=cute` 才會啟用，否則畫面與原本相同。它只改繪製方式，不改模型：所有 Lambert 與 Phong 材質的直射光分成亮暗兩階，頂點色調亮並提高飽和度，天空改成藍色漸層加白雲，霧變淡變遠，地面調亮。另外先把場景畫到一張附深度的貼圖，再以全螢幕著色器在深度曲率突變處描上深色輪廓線。這張貼圖沒有多重取樣，所以這個模式下少了反鋸齒。玩家操作的武將也改成大頭短身（`CHIBI`）：頭放大 1.6 倍，身體縮為 0.85 倍，腿縮為 0.7 倍並讓整個人站低一些，騎馬時不降低。這些都是等比例縮放，關節動作不變形，武器維持原尺寸，打擊範圍與高度判定也不變。敵將與士兵還是原本的比例。
- [scripts/assemble.mjs](scripts/assemble.mjs) 組合選單與延遲初始化的戰場。兩者都由 esbuild 從各自的 index.js 打包，選單連同 React 一起打包，除錯版以外使用 React 的正式版。戰場連同 Three.js 與共用模組包成一個函式 `window.mountBattle`，選單在第一次出戰時才呼叫它，戰場準備完成後透過 window.campaign.deploy 啟動關卡。
- [src/ui](src/ui) 包含頁面模板與樣式。assets 的參照路徑相對於專案根目錄，離線建置時會自動嵌入圖片與字型。請保留模板的佔位註解。模型、音效和多數特效由 JavaScript 產生。字型沿用 V25.2 的 WOFF 子集，新增字元可能會由系統字型補足。
- 原始函式名稱保留歷版數字後綴，方便比對。例子包括馬匹的 21、士氣的 231、戰術的 24、雙門的 25 和原野的 252。

## 自動測試

```sh
npx playwright install chromium
npm test
npm run test:unit
```

已有 Chromium 時可省略下載並將環境變數 CHROMIUM 設為瀏覽器執行檔的完整路徑。Linux 會自動檢查 /usr/bin/chromium。

`npm test` 先在 Node 執行 [tests/unit](tests/unit) 的單元測試，再開瀏覽器跑整合測試。單元測試共 22 項，直接檢查 rules.js 的狀態優先順序、受擊與受身時機、翻滾、格擋格數、完美格擋與蓄力，以及戰場與選單的模組清單與匯入的名稱，不需要瀏覽器，`npm run test:unit` 可單獨執行。[測試入口](tests/run.mjs) 逐組開啟獨立頁面。八組模擬測試固定亂數並手動推進時間，涵蓋戰鬥核心 53 項（連段與輸入緩衝、蓄力重擊與破防、格擋、完美格擋反擊、受身、翻滾、跳躍，以及單挑的格擋與反擊）、敵將叫陣 17 項、敵將翻滾、格擋與受身 33 項、攻擊高度 13 項、原野及城門 40 項、攻城 73 項、軍團戰術 61 項、士氣 55 項。之後以離線單檔版、網站版和未打包的原生模組版各走一遍[選單](tests/menu.mjs)：設定與其上下限、勢力與武將、天賦、武器庫排序、鐵匠鋪、馬廄、關卡與難度、重新載入後的存檔，以及匯出存檔、加上評價與一匹新馬後再載入時關卡卡片上的評價，以及馬廄的說明、鎖定、出戰、放歸與新馬，還有天賦的修習與退還、征戰錄、匯入損壞與正常的存檔，鐵匠鋪的選詞條、鍛造確認、強化與切換分頁，塞滿 32 把武器的武器庫的排序、選取、鎖定、裝備與分解，每一步記下畫面上各元素顯示的文字、選取狀態與停用的按鈕，必須與 [tests/menu.json](tests/menu.json) 相同。刻意改變選單顯示的內容時，以 `UPDATE_MENU=1 npm test` 重寫這份紀錄並檢查差異。[戰報巡覽](tests/results.mjs)以同樣方式檢查戰場的暫停與戰後畫面：測試頁先打開暫停畫面再繼續，接著由 [tests/results.js](tests/results.js) 設定一場在秘武試煉關卡全數達成的勝仗並結束戰役，依序檢查秘武現世、戰利品鑑定（含略過演出與 Esc 關閉）、戰報、戰後鑑馬，最後再設定一場敗仗。每一步記下戰報畫面上各元素的文字、停用的按鈕與目前焦點，必須與 [tests/results.json](tests/results.json) 相同。頁面的 `Math.random` 換成固定的序列，所以鍛出的武器與找到的馬每次都一樣。刻意改變戰報內容時，以 `UPDATE_RESULTS=1 npm test` 重寫紀錄。最後再以三種版本確認出戰、1920 × 1080 畫布和 WebGL 2，並以 `?style=cute` 的可愛畫風再確認一次。打包會把頂層的 let 和 const 改成 var，在宣告前讀取只會得到 undefined。原生模組版由瀏覽器直接載入 src 的各個模組。React 只有 CommonJS 版，所以這一版把 React 另外打包成一個模組，由 import map 指向它，JSX 檔則逐檔編譯，並使用 React 的開發版，例如列表缺少 key 的警告會讓測試失敗。這一版保留原本的規則，若某個檔案在初始化前就讀取其他檔案的變數會直接報錯。整合測試頁以另一個模組匯入戰場並附上測試，打包時把渲染迴圈停住並固定開局種子。測試不評估實機 FPS。

## 版本與授權

主分支已重新排版。如需逐位元組重建原始單檔，請下載 [v25.2-reproducible](https://github.com/SJieNg123/three-kingdom-game/archive/refs/tags/v25.2-reproducible.zip)，解壓後執行 `npm ci` 與 `npm run build`。對照版本為 [93400f4](https://github.com/SJieNg123/three-kingdom-game/tree/93400f4)。該版發行檔的 SHA-256 為 `1da231de99c2871525c5da7cafd24d57cb9ae56e18953548e1703861db68b640`。

專案授權見 [LICENSE](LICENSE)，Three.js、React、highlight.js 和 Yuji Boku 的授權見 [licenses](licenses)。本專案不含個人存檔或登入憑證。
