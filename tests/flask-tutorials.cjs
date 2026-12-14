const { fight } = require('./combat-flow.cjs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
    try { res.end(fs.readFileSync(path.join(root, req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '')))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(3104, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const flask = s => s.inventory.find(i => i.id === 'crimson_flask');
        const settle = () => page.waitForTimeout(350);
        const click = async name => { await page.getByRole('button', { name, exact: true }).click(); await settle(); };
        const dismiss = () => page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        const continueUI = async () => {
            await page.reload(); await click('開始遊戲'); await page.locator('#continue-btn').click(); await page.waitForTimeout(1400);
        };
        const fresh = async () => {
            await page.reload(); await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
        };
        await page.goto('http://127.0.0.1:3104/futrdcu/');
        await fresh();
        assert.equal(flask(await state()), undefined);
        await click('起身，走向微光');
        assert.equal(flask(await state()).quantity, 3);
        assert.match(await page.locator('#tutorial-title').innerText(), /賜福與存檔/);
        assert.equal(await page.evaluate(() => tutorialQueue.length), 1);
        await click('我已知曉');
        assert.match(await page.locator('#tutorial-title').innerText(), /緋紅藥瓶/);
        const teaching = await page.locator('#tutorial-text').innerText();
        for (const text of ['×3', '35 HP', '一回合', '賜福', '右側道具欄', 'HP 已滿']) assert(teaching.includes(text));
        assert.equal(await page.evaluate(() => tutorialQueue.length), 0);
        // An interrupted, unread tutorial resumes; completed tutorials do not replay.
        await continueUI();
        assert.match(await page.locator('#tutorial-title').innerText(), /緋紅藥瓶/);
        await click('我已知曉');
        assert((await state()).completedEvents.includes('tutorial:crimson_flask:read'));
        assert.equal(await page.evaluate(() => tutorialVisible || document.getElementById('gameUI').inert), false);
        await continueUI();
        assert.equal(await page.evaluate(() => tutorialVisible), false);
        console.log('PASS grace then flask tutorial queue, interrupted tutorial resumes, read event persists and unblocks UI');

        for (let i = 0; i < 3; i++) {
            await page.evaluate(() => renderNode('grace_1')); await settle();
            assert.equal(flask(await state()).quantity, 3);
            assert.equal(await page.evaluate(() => tutorialVisible), false);
        }
        await page.evaluate(() => { gameState.inventory.find(i => i.id === CRIMSON_FLASK.id).quantity = 1; saveGame(); });
        await continueUI();
        assert.equal(flask(await state()).quantity, 1);
        await click('走向深淵長廊'); await click('驚慌退回賜福點');
        assert.equal(flask(await state()).quantity, 3);
        const beforeView = await state();
        await page.locator('#quick-consumable').click();
        assert.equal(await page.evaluate(() => selectedCategory), 'item');
        assert.match(await page.locator('.inventory-list').innerText(), /緋紅藥瓶[\s\S]*×3/);
        assert.deepEqual(await state(), beforeView);
        await page.locator('.item-name').filter({ hasText: '緋紅藥瓶' }).click();
        const detail = await page.locator('.item-detail-view').innerText();
        for (const text of ['35 HP', '一回合', '3/3', '戰鬥治療按鈕']) assert(detail.includes(text));
        assert.equal(await page.getByRole('button', { name: /使用|治療/ }).count(), 0);
        await click('關閉背包');
        assert.deepEqual(await state(), beforeView);
        await page.evaluate(() => { gameState.inventory.find(i => i.id === CRIMSON_FLASK.id).quantity = 0; saveGame(); updateQuickEquipment(); });
        assert.match(await page.locator('#quick-consumable').innerText(), /數量：0/);
        await continueUI();
        assert.equal(flask(await state()).quantity, 0);
        await page.evaluate(() => renderNode('grace_1')); await settle();
        assert.equal(flask(await state()).quantity, 3);
        console.log('PASS quantity cap, zero / partial counts survive reload, grace refills, backpack shows count and has no use action');

        await click('調查旁邊的屍體'); await dismiss();
        await page.locator('#quick-weapon').click(); await page.locator('.equip-btn').click(); await click('關閉背包');
        await click('走向深淵長廊'); await click('迎戰守靈犬'); await fight(page, 'win');
        await click('返回深淵長廊'); await click('調查守衛遺骸');
        assert.match(await page.locator('#tutorial-title').innerText(), /舊王城之盾/);
        const shieldTeaching = await page.locator('#tutorial-text').innerText();
        for (const text of ['王室徽記', '主動防禦', '30%', '強化']) assert(shieldTeaching.includes(text));
        await click('我已知曉');
        assert((await state()).completedEvents.includes('tutorial:royal_shield:read'));
        const shieldState = await state();
        await page.locator('#quick-shield').click();
        assert.equal(await page.locator('#shield-info').evaluate(d => d.open && d.matches(':modal')), true);
        assert.match(await page.locator('#shield-info-effect').innerText(), /強化等級 \+0.*30%.*未來可強化/);
        const box = await page.locator('#shield-info').boundingBox();
        assert(Math.abs(box.x + box.width / 2 - 640) < 2);
        assert(Math.abs(box.y + box.height / 2 - 450) < 2);
        if (process.env.FLASK_SCREENSHOT) await page.screenshot({ path: process.env.FLASK_SCREENSHOT, fullPage: true });
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#shield-info').evaluate(d => d.open), false);
        assert.deepEqual(await state(), shieldState);
        await page.locator('#quick-shield').click(); await click('關閉資訊');
        assert.deepEqual(await state(), shieldState);
        await continueUI(); assert.equal(await page.evaluate(() => tutorialVisible), false);
        await click('返回賜福點'); await click('走向深淵長廊');
        assert.equal(await page.evaluate(() => tutorialVisible), false);
        console.log('PASS shield acquisition tutorial once, centered modal close / Escape are read-only, reload and revisit do not replay');

        for (const legacy of [false, true]) {
            const old = JSON.parse(JSON.stringify(shieldState));
            old.inventory = old.inventory.filter(i => i.id !== 'crimson_flask');
            old.completedEvents = old.completedEvents.filter(id => !id.includes('crimson_flask'));
            if (legacy) { delete old.saveVersion; delete old.visitedNodes; delete old.completedEvents; delete old.lastGraceNode; }
            const raw = JSON.stringify(old);
            await page.evaluate(({ raw, legacy }) => { localStorage.clear(); localStorage.setItem(legacy ? LEGACY_SAVE_KEY : SAVE_KEY, raw); }, { raw, legacy });
            await continueUI(); await dismiss();
            const migrated = await state();
            assert.equal(flask(migrated).quantity, 3);
            assert.deepEqual(migrated.inventory.filter(i => i.id !== 'crimson_flask'), old.inventory);
            assert.deepEqual(migrated.equippedWeapon, old.equippedWeapon);
            assert.equal(migrated.power, old.power); assert.equal(migrated.exploration, old.exploration);
            assert(migrated.completedEvents.includes('boss:guardian_hound:defeated'));
            assert.equal(await page.evaluate(legacy => localStorage.getItem(legacy ? LEGACY_BACKUP_KEY : PRE_FLASK_BACKUP_KEY), legacy), raw);
            await continueUI(); assert.equal(await page.evaluate(() => tutorialVisible), false);
            assert.equal((await state()).inventory.filter(i => i.id === 'crimson_flask').length, 1);
        }
        console.log('PASS V2 / unversioned backfill preserves exact backups, weapons / shield / memory / exploration / boss, no duplicates');

        await page.evaluate(() => {
            localStorage.clear();
            const old = { saveVersion: 2, currentNode: 'start', lastGraceNode: null, exploration: 0, power: 5, equippedWeapon: null, inventory: [], visitedNodes: ['grace_1'], completedEvents: [] };
            localStorage.setItem(SAVE_KEY, JSON.stringify(old));
        });
        await continueUI(); assert.equal(flask(await state()), undefined);
        assert.equal(await page.evaluate(() => tutorialVisible), false);
        const storageProtected = await page.evaluate(() => {
            const old = JSON.parse(localStorage.getItem(SAVE_KEY)); old.lastGraceNode = 'grace_1';
            const raw = JSON.stringify(old); localStorage.setItem(SAVE_KEY, raw); localStorage.removeItem(PRE_FLASK_BACKUP_KEY);
            const original = Storage.prototype.setItem;
            Storage.prototype.setItem = function(k, v) { if (k === PRE_FLASK_BACKUP_KEY) throw Error('quota'); return original.call(this, k, v); };
            const result = readSave(); Storage.prototype.setItem = original;
            return result === null && localStorage.getItem(SAVE_KEY) === raw;
        });
        assert.equal(storageProtected, true);
        await page.evaluate(() => localStorage.clear()); await fresh();
        assert.equal(flask(await state()), undefined);
        assert(!(await state()).completedEvents.includes('tutorial:crimson_flask:read'));
        assert(!(await state()).completedEvents.includes('tutorial:royal_shield:read'));
        await click('起身，走向微光');
        assert.match(await page.locator('#tutorial-title').innerText(), /賜福/);
        await click('我已知曉'); assert.match(await page.locator('#tutorial-title').innerText(), /緋紅藥瓶/);
        await click('我已知曉');
        assert.deepEqual(errors, []);
        console.log('PASS no-grace save gets no flask, backup failure preserves original, fresh game resets items / tutorial events; no JS errors');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
