# 交接快照（kidney-health 網站）

新 session 打「接續」時讀這一節。只寫事實與已做的決定；未驗證的標「未驗證」。不寫憑證。

## 現況快照（2026-11-30 · v1.1.38 審查三項 · s:0985b0）

- 接續自下一節（s:cc1af0）；網站與各子系統的細節、決策都在下一節，這節只記這段對話做的事。
- **網站 v1.1.38（build 20261129.3）已上線**：e85d839，GitHub Pages built、線上 `version.js` 與新提示文字都確認過；HANDOFF 紀錄 f2f95b5 已 push。worktree 乾淨。
- 處理下一節「審查留著沒做」三項（使用者授權「依你建議」）：
  - `.recipe-actions` 三顆按鈕 emoji 加 `aria-hidden`（無障礙名稱實測不含 emoji）。
  - 相近食譜分流不刪：`potato-chicken-w` 只收雞胸（標題維持「香煎雞肉佐馬鈴薯」）、雞腿歸 `rosemary-chicken-potato-w`；`bokchoy-mushroom` 只收杏鮑菇（改名「杏鮑菇炒青江菜」，份量「約 1 大根」）、香菇歸 `shiitake-greens`。`what-to-eat-recipes.test.mjs` 加回歸測試（換回舊版食譜檔會失敗，已驗）。
  - AI 提示水果規則：`/水果/` 分類或挑食材目錄 fruit 分組 → 清單標「水果，」；相機分類少「類」字會補；第 1 條汆燙排除水果；第 2 條允許少許檸檬汁；第 7 條水果不汆燙不當配菜、鳳梨蘋果幾小片點綴、高鉀／需限量水果不入菜（理由「高鉀水果不入菜，也要少吃」）。
- 驗證：7 支測試、check-version、長者閱讀 37 項、本機 Chrome 攔 AI 請求看提示（手動「只用名稱」的葡萄、香蕉、青江菜標記正確）都過。Codex 3 條、Gemini 10 條已逐條核對，成立的都修了。
- **未驗證**：真實 AI 是否照水果規則出食譜（建議線上挑「葡萄＋青江菜」讓 AI 設計一次看）。
- 未處理（使用者已知）：相機通稱「雞肉」＋清腿資料列 `keyOf` 仍認成雞胸（既有）；清單全是水果時 AI 沒主食材；雞胸每面煎 3–4 分鐘可能偏老（原步驟）。
- 本機檢查腳本（不在 repo）：`check_v138.mjs`、`check_v138b.mjs` 在這段對話的 scratchpad；用的 playwright-core 也在暫存資料夾，重開機可能被清。

## 現況快照（2026-11-29 · 長者閱讀上線 · s:cc1af0）

- 發布 checkout：`worktrees/kidney-portal-cloudflare-entry`（main）。網站 **v1.1.38（build 20261129.3）11-29 深夜 push 上線**（e85d839；GitHub Pages 建置 built、線上 version.js 已確認）。純靜態站，GitHub Pages；版本來源 `version.js`，`node scripts/check-version.mjs` 檢查；7 支 `*.test.mjs` 全過。
- **今天吃甚麼？** v1.1.27–1.1.32 這兩天的改動：
  - 98 道常備食譜（Gemini 寫 40 道、Codex 審內容 19 項已修）；念／下載／分享固定一列，手機分享附食譜 PNG。
  - AI 食譜的「沒有放進這道菜的食材」會濾掉材料裡已有的（`R.filterNotUsed`）。
  - 搜尋：`R.matchFood` 找不到時去掉「冷凍／新鮮／有機…」再找，仍無則用字依序出現當候選（不自動選）；挑食材搜尋框直接列出「🔎 食藥署資料庫」卡片可勾選。打錯字、同音字仍找不到。
  - 煮菜動畫：掀蓋 → 每樣可用食材在左上方放大特寫、周圍一圈金光 → 往前拋物線落進鍋 → 蓋蓋（v1.1.33，時長不變）；不建議食材不下鍋；尊重減少動態。
  - AI 食譜等 >10 秒顯示「改用備用 AI，最久約 1 分鐘」。
- **v1.1.38（11-29 深夜上線）處理先前審查留下的三項**：`.recipe-actions` 三顆按鈕 emoji 加 aria-hidden；相近食譜改成分流不刪（`potato-chicken-w` 只收雞胸、標題維持「香煎雞肉」，雞腿歸 `rosemary-chicken-potato-w`；`bokchoy-mushroom` 只收杏鮑菇、改名「杏鮑菇炒青江菜」，香菇歸 `shiitake-greens`；有回歸測試）；AI 提示加水果規則（`/水果/` 分類或挑食材目錄 fruit 分組標「水果，」、相機分類少「類」字會補上；第 1 條汆燙排除水果；第 7 條水果不汆燙不當配菜、只有鳳梨蘋果幾小片點綴、高鉀／需限量水果不入菜且理由寫「也要少吃」；第 2 條允許少許檸檬汁）。Codex 3 條、Gemini 10 條審查已核對，成立的都修了。瀏覽器實測（攔 AI 請求看提示）、長者閱讀 37 項、7 支測試都通過。**AI 實際是否照水果規則產生食譜未驗證**（要看線上真實回應）。未處理：相機通稱「雞肉」配上清腿資料列時 `keyOf` 仍認成雞胸（舊版就有，同下方「已知未處理」）；清單全是水果時 AI 沒有主食材可用；`potato-chicken-w` 雞胸煎 3–4 分鐘／面可能偏久（原步驟，Gemini 提出，未改）。
- gemini-proxy Worker：**線上已部署 fa42912**（使用者 11-16 從 Dashboard 貼上，兩把 secret 已設）。順序：免費 `GEMINI_API_KEY`（2.5 → 3.5 → 3.1 flash-lite）→ 付費 `GEMINI_PAID_API_KEY`（AI Pro 每月 $10 抵用；新專案不能用 2.5，從 3.5 開始）→ Workers AI → Z.ai。實測兩次都是 `gemini:gemini-3.5-flash-lite`：免費 2.5 先失敗，使用者判斷是當日額度滿了。用 `?model=nope` 回白名單錯誤（不是 `Model not allowed`）可確認不是 Antigravity 舊版。Antigravity 在 `kidney-health/` 主目錄的未提交改動（每 IP 限流，用 Cache API 計數、各機房分開算）11-16 已備份成 `D:/Projects/Kidneyhealth/drafts/antigravity-gemini-proxy-ratelimit.patch` 後還原；以後以發布 worktree 為準。限流靠 Google 端：付費專案在 AI Studio 設 Monthly spend cap NT$300（Experimental，約 10 分鐘延遲可能小幅超支；11-16 截圖確認，已用 NT$0.09），`gemini-3.5-flash-lite` 與 `gemini-3.1-flash-lite` 都已手動設 RPM 15／RPD 1,000（使用者 11-16 設）；免費金鑰在 AI Studio 顯示 Free。Worker 在 workers.dev，Cloudflare WAF 限流規則管不到，不用再提。
- Workers AI 11-15（UTC 日）額度用光的原因：Claude／Codex／Antigravity 當天都沒呼叫，剩真實網站流量（Gemini 429 才會落到它）或手動跑 Mixmodel `cf_image.py`；要看 Dashboard → AI → Workers AI 的分模型用量才能定案（flux 開頭＝生圖，gemma／llama＝這支 Worker）。
- 多代理協作：11-16 Antigravity 改了過期的 `kidney-health/` 主目錄、沒 commit 就部署，Claude 看不到。已在 Kidneyhealth repo 的 `AGENTS.md` 加「Multi-agent coordination」五條（只在本 worktree 改、commit 寫清楚、架構／金鑰／部署改動記一行在本檔、只部署已 commit 的程式、只 add 明確檔名），bdce6a7 已 push；使用者也直接把同樣內容貼給 Gemini。Antigravity 會不會自動讀 `AGENTS.md` 未驗證。
- **磷分級＋萬用菜單（v1.1.34 已上線 11-20）**：草稿 worktree `worktrees/kh-wte-template` 可移除（分支已併入 main）。
  - 磷：沿用磷掃描器分級（<100 低、100–250 中、>250 高）。食材清單「每 100 g 含鉀 X mg、磷 Y mg〔低磷〕」、衛教卡多一行磷；肉魚蛋豆（且蛋白質 ≥5 g）提醒照份量吃、少吃磷酸鹽加工品；火腿、香腸、丸子、可樂等（`isPhosphateAdditive`）一律提醒盡量少吃。
  - 判定標籤都帶鉀字（使用者要求，避免和磷混淆）：低鉀可吃、中鉀適量、⚠ 高鉀限量、低鉀可用、⚠ 高鉀少量、? 鉀無資料。
  - 萬用菜單（使用者定名，程式裡叫 template）：只依鉀分級（低＝洗淨直接下鍋、中＝先汆燙、高＝汆燙且份量減半），`TEMPLATE_VEG` 22 樣菜×（炒蛋、燒豆腐、豬／雞胸／雞腿／牛肉片）＝132 道；招牌菜全留且同組食材優先、重複組合自動略過；使用者實際那一筆鉀分級比菜單高（如水耕青江菜 377）就不出。徽章「🧩 萬用菜單」。按「換一道」後捲到新食譜開頭（平滑捲動真手機未驗證）。
  - 標記結構（11-19 晚定案）：清單每筆有 `name`（使用者打的字／AI 辨識名，AI 食譜與禁用警示靠它比對）和 `dbName`（選定的食藥署資料列）；判斷一律以 `dbName` 為準。`keyOf`（what-to-eat-recipes.js）依序：加工品（`isPhosphateAdditive`）→ null；名稱／`BY_DB`／去括號（「X平均值」只對正式名稱）；青椒擋紅黃橙、豬肉擋 `里肌肉…`（食藥署 I04 是雞）；`BY_DB` 登記的直接採用；肉／魚／蛋／豆再查資料列類別（海鮮只收魚貝類，所以冷凍魷魚圈走 AI）與品名動物字。
  - **使用者 11-19 決定**：選定那筆比目錄那筆高鉀（`BASE_LEVEL`，indexDb 建）時，常備食譜照出、該蔬果份量加註「（鉀較高，用量減半）」、腎友重點第一條提醒、原步驟沒汆燙就接在切法後面補汆燙；肉魚蛋豆不減半；鉀未知不標。不改交 AI（AI 食譜無法逐道審）。萬用菜單：鉀未知或比菜單高就不出。
  - 頁面流程：`cookNow()`（原 cookBtn 處理器）、`recook(fromMode)`、`listVer`／`errVer`；舊 AI 請求或動畫回來時 `cook` 已換就丟掉，不動遮罩與按鈕；切換模式遇清單改過只提示再按一次（不自動呼叫 AI）。
  - 驗證：7 支 `*.test.mjs`＋`check-version` 全過；Codex 唯讀審查十一輪，全部已修。十審：所有作廢路徑共用 `cancelCooking()`＋`job` 計數；keyOf 每個分組都查資料列類別。十一審（7 條皆成立）：煮菜中清單變了（renderList）或切換模式就 `stopCooking()` 作廢並請再按一次；「讓 AI 設計」「回到常備食譜」也先比對清單版本；AI 提示附「食藥署品名」；keyOf 搜尋詞類別不符時改用選定資料列重認一次（甘藷→甘藷葉＝地瓜葉，顏色檢查沿用原名）；取消時收掉鍋身動畫；AI 90 秒逾時。瀏覽器實測（攔截 fetch 控制回應時機）通過：首次等 AI 切模式、動畫中刪一樣、等 AI 時刪光、改清單後按讓 AI 設計（改為重新配菜、沒送舊清單）、提示帶品名、90 秒逾時、減半註記、換一道。未修：同一分組內選錯資料列（搜高麗菜選牛蒡）仍以搜尋詞為準；鍋身動畫取消沒在畫面上目視；換一道平滑捲動與真手機未驗證。
  - 11-20 依 Claude 建議定案（使用者授權「依你建議」）：缺鉀資料列 53 筆維持排除（32 種油、14 種茶飲、糖蜂蜜等，放進來候選清單會顯示 NaN、搜豬油香油配對會變）；`isProteinRich` 改成只算肉魚蛋豆（≥5 g）、豆製品看品名不設門檻（嫩豆腐 4.9 g 也算，壽司／阿給不算）、加工肉魚品名有肉魚字且 ≥15 g（堅果點心除外），乳品、麵條、小米、堅果不再顯示「要吃夠」；魚鬆、肉酥加進磷酸鹽加工品；`TEMPLATE_VEG` 份量不改（都不超過同菜招牌食譜，高鉀再減半；營養師未確認）。Codex 十二審已修。
  - 已知未處理：同一分組內選錯資料列（搜高麗菜選牛蒡）keyOf 仍以搜尋詞為準；麵筋、麵腸算蛋白質；佃煮黑豆、豌豆仁罐頭不算。
  - 真手機未驗證：相機、分享、下載、朗讀、新動畫、換一道平滑捲動、AI 90 秒逾時。
- **今天吃甚麼 長者閱讀（v1.1.36→1.1.37，11-29 上線）**：
  - 頁首「🔎 字放大」切換整頁 125%（`html.kh-big`，localStorage `kh-wte-bigtext`，`<head>` 內聯腳本提前套用）；點一下食材列、食譜標題／步驟／材料、說明文字等單塊放大（`.zoom-on`，CSS `zoom:1.3`，大字模式 1.15；再點恢復；按鈕、選字不觸發；`ZOOM_SEL` 在檔尾 IIFE）。
  - 按鈕字級都 ≥1rem；刪除鍵「🗑️ 刪除」；`#modeSeg` 改 `aria-checked`；相機提示改「📋 挑食材」；挑食材名稱最多兩行；320／360 寬大字＋放大無左右溢出。
  - v1.1.37：使用者要求拿掉「字放大」下方的說明文字（看不清楚？點一下那一行…），只剩按鈕。
  - 使用者決定：「中鉀適量」綠色徽章維持不改（徽章是判定、圓點才是鉀分級）。
  - 驗證：Gemini 審三輪（程式兩輪＋手機截圖），Codex 審 4 條修 2（未修：重繪後 `zoomed` 暫留舊節點，無影響；modeSeg 方向鍵為既有問題；鍵盤無法聚焦放大區塊）；7 支 `*.test.mjs`＋check-version 全過；手動檢查 `scripts/check-what-to-eat-elder.mjs` 37 項本機與線上都過（repo 不加依賴，需自備 playwright-core，見檔頭）。
  - **未驗證**：iPhone Safari／Android 實機的 CSS `zoom` 排版與捲動；Firefox <126 沒有 `zoom`（只是不放大）。
- 真手機上的分享、下載、朗讀、相機、新動畫、挑食材資料庫列**都未驗證**。

## 已做的決定

- 原則不花錢：不儲值 OpenRouter；額度全用完時畫面顯示「目前額度用完，請等待重置」。11-16 使用者改用 Google AI Pro 每月 $10 Gemini API 抵用額度，排在免費 key 之後、Workers AI 之前（會計費專案；已設 AI Studio 每月 NT$300 支出上限，到了停用）。
- 不做「多個 Google 帳號的 API key 輪流打」（違反 Google APIs 條款 §2(d)，額度依專案計算）。同一把 key 換不同模型是合規的。
- 不爬 Google Lens／Gemini 網頁版（沒有 API、條款禁止自動存取）。
- 使用者打「C&P」＝ commit＋push；共用工作區，只 add 明確檔名。
- 實質程式或衛教內容在請使用者 C&P 前，先背景交 Codex 唯讀審查（2026-11-13 起）。
- 豆腐 ⬜、豆干 🟫、雞胸 🐔、冬瓜 🥒（使用者指定）。食譜要多用 Gemini 擴充，不要主線自己想（11-14）。
- 2026-12-03（Claude，v1.1.39）：三個實驗版工具頁 potassium-scanner、phosphorus-scanner、what-to-eat 決定不收錄：移出 sitemap、加 `noindex, follow`，頁面保留可開；依據 GSC「已找到未收錄」匯出核對。之後要收錄得先補內容並拿掉 noindex。

## 待辦

1. 使用者用真手機跑一次相機、分享、下載、朗讀，以及「字放大」與點一下放大（iOS Safari／Android Chrome 的 `zoom` 排版）。
2. 迷宮飯聯名：已給建議（授權門檻高；先累積 GA4 數據、一頁企劃、致敬食譜樣稿不上線）；使用者還沒決定要不要查授權窗口或擬企劃。
3. 11-17 額度重置後再測一次：`X-Provider-Used` 應是 `gemini`（免費 2.5）。仍失敗就把 2.5 從免費清單拿掉；常常一早就滿則代表流量大，留意付費額度用量。
4. 看 Dashboard 的 Workers AI 分模型用量，定案 11-15 是誰用光（全專案只有這支 Worker 與 Mixmodel `cf_image.py` 會呼叫）。
5. 線上挑「葡萄＋青江菜」（或香蕉）按「讓 AI 設計」，確認 AI 沒把水果汆燙入菜、not_used 理由照第 7 條（v1.1.38 水果規則，未驗證）。
