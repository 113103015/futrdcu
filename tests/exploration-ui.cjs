const { openStoryItems } = require('./inventory-flow.cjs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
    try { res.end(fs.readFileSync(path.join(root, req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '')))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(3108, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = []; page.on('pageerror', e => errors.push(e.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const settle = () => page.waitForTimeout(380);
        const choose = async text => { await page.getByRole('button', { name: text, exact: true }).click(); await settle(); };
        const dismiss = async () => { while (await page.evaluate(() => tutorialVisible)) await choose('我已知曉'); };
        const rawContinue = async () => { await page.reload(); await choose('開始遊戲'); await page.locator('#continue-btn').click(); await page.waitForTimeout(1400); };
        const count = (s, id) => s.inventory.filter(item => item.id === id).length;
        const grid = async columns => {
            const sizes = await page.locator('#choices-container .choice-btn').evaluateAll(buttons => buttons.map(b => ({ x: b.getBoundingClientRect().x, y: b.getBoundingClientRect().y, height: b.getBoundingClientRect().height })));
            if (columns === 2) { assert.equal(sizes[0].y, sizes[1].y); assert(sizes[1].x > sizes[0].x); assert.equal(sizes[0].height, sizes[1].height); }
            else if (sizes.length > 1) assert(sizes[1].y > sizes[0].y);
        };
        await page.goto('http://127.0.0.1:3108/futrdcu/');
        await choose('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
        assert.equal(await page.locator('#scene-title').innerText(), '石板大廳');
        await page.waitForFunction(() => document.getElementById('scene-image').naturalWidth > 0);
        assert.equal(await page.locator('#image-container').isVisible(), true);
        assert.equal(await page.locator('#scene-image').getAttribute('src'), './images/ch1_awakening_hall.webp');
        assert.equal(await page.locator('#text-display').evaluate(e => getComputedStyle(e).minHeight), '0px');
        await grid(2);
        await page.evaluate(() => renderSceneHeading({}, 'unknown_scene'));
        assert.equal(await page.locator('#scene-title').innerText(), '王城探索');
        await choose('檢查身上'); await dismiss();
        assert.equal(await page.locator('#choices-container').evaluate(e => e.firstElementChild.getBoundingClientRect().width === e.getBoundingClientRect().width), true);
        await choose('將護符收好，走向微光'); await dismiss();
        await page.waitForFunction(() => document.getElementById('scene-image').naturalWidth > 0);
        const picture = await page.evaluate(() => {
            const img = document.getElementById('scene-image'), box = document.getElementById('image-container').getBoundingClientRect();
            const heading = document.getElementById('scene-heading').getBoundingClientRect();
            const text = document.getElementById('text-display').getBoundingClientRect();
            return { ordered: box.bottom <= heading.top && heading.bottom <= text.top, ratio: img.width / img.height, natural: img.naturalWidth / img.naturalHeight, snug: Math.abs(box.height - img.height) < 2 };
        });
        assert(picture.ordered && picture.snug); assert(Math.abs(picture.ratio - picture.natural) < .01);
        const bronze = page.getByRole('button', { name: /嘗試推開長廊底部的青銅大門/ });
        assert.equal(await bronze.isDisabled(), true); assert.equal(await bronze.getAttribute('data-importance'), 'locked');
        assert.match(await bronze.locator('.choice-hint').innerText(), /條件不足/);
        await choose('調查旁邊的屍體'); await dismiss();
        await page.locator('#quick-weapon').click(); await page.locator('.equip-btn').click(); await choose('關閉背包');
        await choose('走向深淵長廊');
        await page.waitForTimeout(500);
        assert.equal(await page.locator('#image-container').isVisible(), true);
        assert.equal(await page.locator('#scene-image').getAttribute('src'), './images/ch1_guardian_hound.webp');
        const enter = page.getByRole('button', { name: '迎戰守靈犬', exact: true });
        assert.equal(await enter.getAttribute('data-importance'), 'danger');
        await choose('迎戰守靈犬');
        assert.equal(await page.locator('#scene-heading').isVisible(), false);
        assert.equal(await page.locator('#text-display').isVisible(), false);
        assert.equal(await page.locator('#choices-container').isVisible(), false);
        while (await page.evaluate(() => !!gameState.battle)) { await page.locator('#combat-attack').click(); await page.waitForTimeout(300); }
        await settle();
        assert.equal(await page.locator('#tutorial-title').innerText(), '獲得關鍵物品');
        assert.match(await page.locator('#tutorial-text').innerText(), /地下室鑰匙/);
        const granted = await state(); assert.equal(count(granted, 'gate_key'), 1);
        await page.evaluate(() => enqueueTutorial('排隊測試', '下一則提示'));
        assert.equal(await page.evaluate(() => tutorialQueue.length), 1);
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('#tutorialModal button')), true);
        await choose('我已知曉'); assert.equal(await page.locator('#tutorial-title').innerText(), '排隊測試');
        await choose('我已知曉'); assert.equal(await page.evaluate(() => tutorialVisible), false);
        const confirmed = await state();
        for (const key of ['inventory', 'hp', 'power', 'exploration']) assert.deepEqual(confirmed[key], granted[key]);
        assert(confirmed.completedEvents.includes('notice:gate_key:read'));
        await rawContinue(); assert.equal(await page.evaluate(() => tutorialVisible), false);
        assert.equal(count(await state(), 'gate_key'), 1);
        await choose('返回深淵長廊');
        assert.equal(await page.getByRole('button', { name: '調查守衛遺骸', exact: true }).getAttribute('data-importance'), 'key');
        await choose('調查守衛遺骸');
        assert.match(await page.locator('#tutorial-title').innerText(), /獲得關鍵物品.*舊王城之盾/);
        assert.equal(await page.evaluate(() => tutorialQueue.length), 0);
        await choose('我已知曉'); assert.equal(await page.evaluate(() => tutorialVisible), false);
        assert.equal(count(await state(), 'old_royal_shield'), 1);
        console.log('PASS titles / fallback / compact layout, valid and missing images, grid / lock / battle hints, key notice after actual victory, queued focus, shield notification integrated once');

        await choose('返回賜福點'); assert.equal(await bronze.getAttribute('data-importance'), 'main');
        await choose('嘗試推開長廊底部的青銅大門'); await choose('走下石階，進入王族墓室');
        assert.equal(await page.locator('#scene-title').innerText(), '王族墓室');
        assert.equal(await page.locator('#scene-chapter').innerText(), '被抹去的王朝');
        assert.equal(await page.locator('#image-container').isVisible(), true);
        assert.equal(await page.locator('#scene-image').getAttribute('src'), './images/ch2_royal_crypt.webp');
        await grid(2);
        assert.equal(await page.getByRole('button', { name: '調查被塗改的王族碑文', exact: true }).getAttribute('data-importance'), 'memory');
        await choose('調查被塗改的王族碑文'); await choose('返回王族墓室');
        await choose('調查燒毀的文書架');
        assert.match(await page.locator('#tutorial-text').innerText(), /焦黑的王室密詔/); await choose('我已知曉');
        await choose('返回王族墓室'); await choose('調查燒毀的文書架');
        assert.equal(await page.evaluate(() => tutorialVisible), false); assert.equal(count(await state(), 'royal_edict'), 1);
        const beforeMemory = await state();
        await openStoryItems(page); await page.locator('.item-name').filter({ hasText: '焦黑的王室密詔' }).click();
        assert.equal((await state()).exploration, Math.min(100, beforeMemory.exploration + 5));
        assert.equal(await page.evaluate(() => tutorialVisible), false);
        await choose('關閉背包'); await choose('返回王族墓室'); await choose('走向墓室深處的地底祭壇');
        assert.equal(await page.locator('#scene-title').innerText(), '地底祭壇');
        const door = page.getByRole('button', { name: /開啟通往「誓言迴廊」的封印門/ }); assert.equal(await door.isDisabled(), true);
        await choose('與守誓騎士・洛斯交談'); await grid(2);
        assert.equal(await page.locator('#scene-title').innerText(), '守誓騎士・洛斯');
        assert.equal(await page.locator('#scene-chapter').isVisible(), false);
        assert.equal(await page.getByRole('button', { name: '詢問封印門與下一段道路', exact: true }).getAttribute('data-importance'), 'key');
        await choose('詢問封印門與下一段道路'); assert.equal(count(await state(), 'royal_seal'), 0);
        assert.equal(await page.evaluate(() => tutorialVisible), false);
        await choose('繼續與洛斯交談'); await choose('詢問這座王城'); await choose('繼續與洛斯交談');
        if (process.env.EXPLORATION_SCREENSHOT) { await page.mouse.move(0, 0); await page.waitForTimeout(900); await page.screenshot({ path: process.env.EXPLORATION_SCREENSHOT, fullPage: true }); }
        await choose('詢問封印門與下一段道路');
        assert.equal(await page.locator('#tutorial-title').innerText(), '獲得關鍵物品');
        assert.match(await page.locator('#tutorial-text').innerText(), /斷裂的王室印記/);
        assert.equal(count(await state(), 'royal_seal'), 1);
        await rawContinue(); assert.match(await page.locator('#tutorial-text').innerText(), /斷裂的王室印記/);
        assert.equal(count(await state(), 'royal_seal'), 1); await choose('我已知曉');
        await rawContinue(); assert.equal(await page.evaluate(() => tutorialVisible), false);
        await choose('繼續與洛斯交談'); await choose('詢問封印門與下一段道路'); assert.equal(await page.evaluate(() => tutorialVisible), false);
        await choose('繼續與洛斯交談');
        for (const width of [1440, 1280, 1024, 390]) {
            await page.setViewportSize({ width, height: 900 }); await grid(width > 650 ? 2 : 1);
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
            assert.equal(await page.locator('.choice-btn').evaluateAll(buttons => buttons.every(b => b.scrollWidth <= b.clientWidth + 1)), true);
        }
        await page.setViewportSize({ width: 1280, height: 900 });
        await choose('結束對話，返回祭壇'); assert.equal(await door.isDisabled(), false);
        assert.equal(await door.getAttribute('data-importance'), 'main');
        await choose('開啟通往「誓言迴廊」的封印門'); await choose('返回地底祭壇');
        console.log('PASS chapter / NPC card layouts, lore / seal hints, exact existing dialogue prerequisites, edict memory, seal first / interrupted / confirmed notices, responsive widths and locked seal door');

        const source = await state();
        source.completedEvents = source.completedEvents.filter(id => id !== 'ui:key_notifications:v1' && !id.startsWith('notice:') && id !== 'tutorial:royal_shield:read');
        const raw = JSON.stringify(source);
        await page.evaluate(raw => { localStorage.clear(); localStorage.setItem(SAVE_KEY, raw); }, raw);
        await rawContinue();
        assert.equal(await page.evaluate(() => tutorialVisible), false);
        const loaded = await state();
        for (const key of ['inventory', 'hp', 'power', 'exploration', 'currentNode', 'lastGraceNode']) assert.deepEqual(loaded[key], source[key]);
        for (const event of source.completedEvents) assert(loaded.completedEvents.includes(event));
        for (const id of ['gate_key', 'royal_edict', 'royal_seal']) assert(loaded.completedEvents.includes(`notice:${id}:read`));
        assert(loaded.completedEvents.includes('tutorial:royal_shield:read'));
        assert.equal(await page.evaluate(() => localStorage.getItem(PRE_NOTICES_BACKUP_KEY)), raw);
        await choose('與守誓騎士・洛斯交談'); await choose('詢問封印門與下一段道路');
        assert.equal(await page.evaluate(() => tutorialVisible), false); assert.equal(count(await state(), 'royal_seal'), 1);
        await openStoryItems(page); await page.locator('.item-name').filter({ hasText: '斷裂的王室印記' }).click();
        assert.equal(await page.evaluate(() => tutorialVisible), false); await choose('關閉背包');
        await rawContinue(); assert.equal(await page.evaluate(() => tutorialVisible), false);
        assert.equal(await page.evaluate(() => localStorage.getItem(PRE_NOTICES_BACKUP_KEY)), raw);
        const protectedBackup = await page.evaluate(raw => {
            localStorage.clear(); localStorage.setItem(SAVE_KEY, raw);
            const original = Storage.prototype.setItem;
            Storage.prototype.setItem = function(k, v) { if (k === PRE_NOTICES_BACKUP_KEY) throw Error('quota'); return original.call(this, k, v); };
            const result = readSave(); Storage.prototype.setItem = original;
            return result === null && localStorage.getItem(SAVE_KEY) === raw;
        }, raw);
        assert.equal(protectedBackup, true);
        await page.reload(); await choose('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
        assert.equal((await state()).inventory.length, 0);
        assert(!(await state()).completedEvents.includes('notice:gate_key:read'));
        await choose('起身，走向微光'); await dismiss(); await choose('調查旁邊的屍體'); await dismiss();
        await page.locator('#quick-weapon').click(); await page.locator('.equip-btn').click(); await choose('關閉背包');
        await choose('走向深淵長廊'); await choose('迎戰守靈犬');
        while (await page.evaluate(() => !!gameState.battle)) { await page.locator('#combat-attack').click(); await page.waitForTimeout(300); }
        assert.match(await page.locator('#tutorial-text').innerText(), /地下室鑰匙/);
        assert.equal(count(await state(), 'gate_key'), 1); await choose('我已知曉');
        assert.deepEqual(errors, []);
        console.log('PASS old chapter-2 V2 suppresses owned-item notices with exact backup, preserves items / HP / memories / boss / NPC / grace, no repeats via bag / revisit / reload, new game resets');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
