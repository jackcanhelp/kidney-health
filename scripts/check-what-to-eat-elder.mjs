// 「今天吃甚麼」長者閱讀功能的實機操作檢查(手動跑,不在 *.test.mjs 裡):手機 360 寬 + 觸控,真的點下去量結果。
// repo 不放依賴,要跑時:
//   1. 在 repo 外任一資料夾 `npm i playwright-core`(不下載瀏覽器,用本機 Chrome)
//   2. 在 repo 根目錄開靜態伺服器:python -m http.server 8541 --bind 127.0.0.1
//   3. PLAYWRIGHT_CORE=<那個資料夾>/node_modules/playwright-core/index.mjs node scripts/check-what-to-eat-elder.mjs
// 可選:CHROME_PATH(預設 Windows Chrome 路徑)、WTE_URL、WTE_SHOTS(截圖資料夾,預設系統暫存)。不打線上 AI 與統計。
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
const pwSpec = process.env.PLAYWRIGHT_CORE || 'playwright-core';
const { chromium } = await import(isAbsolute(pwSpec) ? pathToFileURL(pwSpec).href : pwSpec).catch(e => {
  console.error('載入 playwright-core 失敗,請照檔頭步驟設 PLAYWRIGHT_CORE:', e.message); process.exit(2);
});
const URL_ = process.env.WTE_URL || 'http://127.0.0.1:8541/what-to-eat.html';
const OUT = (process.env.WTE_SHOTS || join(tmpdir(), 'wte-elder-shots')) + '/';
mkdirSync(OUT, { recursive: true });
const results = []; const check = (name, ok, info = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  ' + info : ''}`); };

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-TW' });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', e => errors.push(String(e)));
await page.route(/gemini|workers\.dev|googletagmanager|google-analytics/, r => r.abort());   // 不打線上 AI 與統計
await page.goto(URL_, { waitUntil: 'load' });
await page.evaluate(() => localStorage.removeItem('kh-wte-bigtext')); await page.reload({ waitUntil: 'load' });
await page.screenshot({ path: OUT + '01-default-top.png' });

// 按鈕字級:所有看得到的按鈕至少 16px(拍照快門是圖示鈕,沒有字)
const btnSizes = await page.$$eval('button', bs => bs.filter(b => b.offsetParent && b.textContent.trim()).map(b => [b.textContent.trim().slice(0, 10), parseFloat(getComputedStyle(b).fontSize)]));
const small = btnSizes.filter(([, s]) => s < 16);
check('看得到的按鈕字級都 ≥16px', small.length === 0, small.length ? JSON.stringify(small) : `共 ${btnSizes.length} 顆`);

// 用挑食材加三樣進清單
await page.tap('#typeBtn');
await page.waitForSelector('.pk-card');
const cards = await page.$$('.pk-card');
for (const c of cards.slice(0, 3)) await c.tap();
await page.tap('#pickerAdd');
await page.waitForSelector('#list .item');
const items = await page.$$('#list .item');
check('清單出現食材列', items.length >= 2, `${items.length} 列`);

// 刪除鍵有文字;模式單選用 aria-checked 且選中樣式有套上;相機提示文案與按鈕一致
check('刪除鍵顯示「刪除」字樣', (await page.locator('#list .item .del').first().textContent()).includes('刪除'));
await page.tap('#modeSeg button[data-mode="dialysis"]');
const ms = await page.$$eval('#modeSeg button', bs => bs.map(b => [b.dataset.mode, b.getAttribute('aria-checked'), b.hasAttribute('aria-pressed'), getComputedStyle(b).fontWeight]));
check('模式單選 aria-checked 切換、選中加粗', ms[1][1] === 'true' && ms[0][1] === 'false' && !ms[0][2] && ms[1][3] === '700' && ms[0][3] !== '700', JSON.stringify(ms));
await page.tap('#modeSeg button[data-mode="predialysis"]');
check('相機提示不再寫「打字輸入」', !(await page.locator('#camPlaceholder').textContent()).includes('打字輸入'), await page.locator('#camPlaceholder').textContent());

// A:點一下食材列(點名稱,不是按鈕)→ 放大
const nameOf = i => page.locator('#list .item').nth(i).locator('.item-name');
const box0 = await page.locator('#list .item').nth(0).boundingBox();
await nameOf(0).tap();
const z0 = await page.locator('#list .item').nth(0).evaluate(e => [e.classList.contains('zoom-on'), getComputedStyle(e).zoom]);
const box1 = await page.locator('#list .item').nth(0).boundingBox();
check('點食材列 → 該列放大', z0[0] && box1.height > box0.height * 1.2, `zoom=${z0[1]} 高 ${box0.height.toFixed(0)}→${box1.height.toFixed(0)}`);
await page.screenshot({ path: OUT + '02-item-zoomed.png' });

// 點第二列 → 第一列恢復、第二列放大(一次只放大一塊)
await nameOf(1).tap();
const z1 = await page.$$eval('#list .item', es => es.map(e => e.classList.contains('zoom-on')));
check('點另一列 → 只有新那列放大', !z1[0] && z1[1], JSON.stringify(z1));
// 再點同一列 → 恢復
await nameOf(1).tap();
check('再點同一列 → 恢復', await page.$$eval('.zoom-on', es => es.length) === 0);

// 點列裡的按鈕(修改)→ 不放大,原功能照常(開修改視窗)
const editBtn = page.locator('#list .item').nth(0).locator('.item-actions button').first();
await editBtn.tap();
const afterBtn = await page.$$eval('.zoom-on', es => es.length);
const sheetOpen = await page.evaluate(() => { const bg = document.getElementById('sheetBg'); return getComputedStyle(bg).display !== 'none' && getComputedStyle(bg).visibility !== 'hidden'; });
check('點列裡的按鈕 → 不放大、按鈕功能照常', afterBtn === 0 && sheetOpen, `zoom 數=${afterBtn} 視窗開=${sheetOpen}`);
if (sheetOpen) await page.tap('#sheetClose');

// 點說明文字區塊 → 放大;點空白處 → 恢復
await page.locator('#modeHint').evaluate(e => { if (!e.textContent.trim()) e.textContent = '(測試)'; });
await page.locator('.hint').last().tap();
check('點說明文字 → 放大', await page.locator('.hint').last().evaluate(e => e.classList.contains('zoom-on')));
await page.locator('section h2').first().tap();
check('點非目標(標題)→ 恢復', await page.$$eval('.zoom-on', es => es.length) === 0);
check('放大後沒有左右捲動', await page.evaluate(() => document.documentElement.scrollWidth <= 361));

// C:大字模式
await page.evaluate(() => scrollTo(0, 0));
await page.tap('#bigTextBtn');
const big = await page.evaluate(() => [document.documentElement.classList.contains('kh-big'), getComputedStyle(document.documentElement).fontSize, document.getElementById('bigTextBtn').getAttribute('aria-pressed'), document.getElementById('bigTextBtn').textContent]);
check('按字放大 → 整頁 125%', big[0] && big[1] === '20px' && big[2] === 'true', JSON.stringify(big));
await page.screenshot({ path: OUT + '03-big-top.png' });
check('大字模式沒有左右捲動(360 寬)', await page.evaluate(() => document.documentElement.scrollWidth <= 361), String(await page.evaluate(() => document.documentElement.scrollWidth)));
await page.locator('#list').scrollIntoViewIfNeeded();
await page.screenshot({ path: OUT + '04-big-list.png' });
await nameOf(0).tap();
await page.screenshot({ path: OUT + '05-big-item-zoomed.png' });
check('大字模式下點列仍會放大', await page.locator('#list .item').nth(0).evaluate(e => e.classList.contains('zoom-on')));
check('大字+點選放大後沒有左右捲動', await page.evaluate(() => document.documentElement.scrollWidth <= 361), String(await page.evaluate(() => document.documentElement.scrollWidth)));
check('大字模式下點選放大倍率降為 1.15', await page.locator('#list .item').nth(0).evaluate(e => getComputedStyle(e).zoom) === '1.15');

// 大字模式下相機兩側按鈕不斷字:單行高度(跟按鈕字級比)
const sideH = await page.$$eval('.side-btn', bs => bs.map(b => [b.getBoundingClientRect().height, parseFloat(getComputedStyle(b).fontSize)]));
check('大字模式相機側鈕單行不斷字', sideH.every(([h, fs]) => h < fs * 3), JSON.stringify(sideH));

// 已放大某列時按「字放大」→ 先取消點選放大,不疊加
await page.locator('#list .item').nth(0).evaluate(e => e.classList.contains('zoom-on') || e.querySelector('.item-name').click());
await page.evaluate(() => scrollTo(0, 0)); await page.tap('#bigTextBtn');
check('切換字放大時取消點選放大', await page.$$eval('.zoom-on', es => es.length) === 0);
await page.tap('#bigTextBtn');   // 回到大字

// 選取文字後的 click 不放大
await page.locator('#list .item .item-k').first().evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); getSelection().removeAllRanges(); getSelection().addRange(r); e.click(); });
check('有選取文字時點擊不放大', await page.$$eval('.zoom-on', es => es.length) === 0);
await page.evaluate(() => getSelection().removeAllRanges());

// 食譜區(常備食譜,本機產生、不打 AI):步驟、重點、衛教清單都能點選放大;點食譜按鈕不放大;大字下不溢出
await page.tap('#cookBtn');
const gotRecipe = await page.waitForSelector('#recipe .steps li', { timeout: 15000 }).then(() => true, () => false);
check('按怎麼煮 → 出現常備食譜步驟', gotRecipe);
if (gotRecipe) {
  check('大字模式食譜區沒有左右捲動', await page.evaluate(() => document.documentElement.scrollWidth <= 361), String(await page.evaluate(() => document.documentElement.scrollWidth)));
  for (const sel of ['#recipe .steps li', '#recipe .ing-list li', '#edu li', '#recipe .tips li']) {
    if (!(await page.$(sel))) { check(`(略過)${sel} 不存在`, true); continue; }
    await page.locator(sel).first().tap();
    const zo = await page.locator(sel).first().evaluate(e => e.classList.contains('zoom-on'));
    check(`點 ${sel} → 放大`, zo);
    check(`點 ${sel} 後沒有左右捲動`, await page.evaluate(() => document.documentElement.scrollWidth <= 361), String(await page.evaluate(() => document.documentElement.scrollWidth)));
  }
  await page.locator('#recipe .recipe-title').tap();
  check('點食譜標題 → 放大', await page.locator('#recipe .recipe-title').evaluate(e => e.classList.contains('zoom-on')));
  await page.locator('#recipe .recipe-title').tap();
  await page.locator('#recipe .steps li').first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: OUT + '07-big-recipe-zoomed.png' });
  await page.locator('#recipe .steps li').first().tap();   // 收回
  const toolBtn = page.locator('#recipe .recipe-tools button').first();
  if (await toolBtn.count()) {
    const tb = await toolBtn.evaluate(b => b.getBoundingClientRect().right);
    check('食譜工具列按鈕在螢幕內', tb <= 361, String(tb));
  }
}

// 刪除鍵真的刪掉一列
const before = await page.$$eval('#list .item', es => es.length);
await page.locator('#list .item .del').last().tap();
check('按刪除 → 少一列', await page.$$eval('#list .item', es => es.length) === before - 1, `${before}→${await page.$$eval('#list .item', es => es.length)}`);

// 重新整理後記得大字;再按一次恢復且記住
await page.reload({ waitUntil: 'load' });
check('重新整理後大字模式仍在', await page.evaluate(() => document.documentElement.classList.contains('kh-big') && document.getElementById('bigTextBtn').getAttribute('aria-pressed') === 'true'));
await page.tap('#bigTextBtn');
await page.reload({ waitUntil: 'load' });
check('關掉後重新整理是標準字', await page.evaluate(() => !document.documentElement.classList.contains('kh-big') && getComputedStyle(document.documentElement).fontSize === '16px'));

// 挑食材視窗(大字)截圖給版面審查
await page.tap('#bigTextBtn'); await page.tap('#typeBtn'); await page.waitForSelector('.pk-card');
await page.screenshot({ path: OUT + '06-big-picker.png' });
const pkn = await page.$eval('.pk-name', e => { const cs = getComputedStyle(e); return [cs.whiteSpace, cs.webkitLineClamp || cs.lineClamp]; });
check('挑食材名稱可換到兩行(長名稱不一行就截)', pkn[0] !== 'nowrap' && String(pkn[1]) === '2', JSON.stringify(pkn));
check('沒有 JS 錯誤', errors.length === 0, errors.join(' | '));
await browser.close();
const bad = results.filter(r => !r.ok).length;
console.log(`---- ${results.length - bad} pass, ${bad} fail`); process.exit(bad ? 1 : 0);
