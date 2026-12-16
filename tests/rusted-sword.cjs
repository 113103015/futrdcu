const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const { fight } = require('./combat-flow.cjs');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
    try { res.end(fs.readFileSync(path.join(root, req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '')))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(3109, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const dismiss = () => page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        const click = async name => { await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(380); await dismiss(); };
        const sword = s => s.inventory.find(i => i.id === 'rusted_sword');
        const count = s => s.inventory.filter(i => i.id === 'rusted_sword').length;
        const continueUI = async () => { await page.reload(); await click('開始遊戲'); await page.locator('#continue-btn').click(); await page.waitForTimeout(1400); await dismiss(); };
        const fresh = async () => { await page.reload(); await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400); };
        const revisit = async () => {
            const before = await state();
            await page.evaluate(() => { clearTimeout(toastTimer); document.getElementById('toast').classList.remove('visible'); });
            await click('調查旁邊的屍體');
            const after = await state();
            assert.equal(after.currentNode, 'get_sword'); assert.equal(count(after), count(before));
            assert.match(await page.locator('#text-display').innerText(), /直劍早已被你取走/);
            for (const key of ['inventory', 'equippedWeapon', 'power', 'exploration', 'hp']) assert.deepEqual(after[key], before[key]);
            assert.equal(await page.evaluate(() => tutorialVisible), false);
            assert.equal(await page.locator('#toast').evaluate(e => e.classList.contains('visible')), false);
            assert.equal(await page.getByRole('button', { name: '走向深淵長廊', exact: true }).count(), 1);
        };
        await page.goto('http://127.0.0.1:3109/futrdcu/'); await fresh();
        await click('起身，走向微光'); await click('調查旁邊的屍體');
        let first = await state(); assert.equal(count(first), 1); assert.equal(sword(first).isUnread, true);
        assert.equal(sword(first).power, 15); assert(first.completedEvents.includes('item:rusted_sword:acquired'));
        assert.match(await page.locator('#text-display').innerText(), /找到了一把/);
        await page.locator('#inventory-btn').click(); await click('武器 (1)');
        await page.locator('.equip-btn').click(); await page.locator('.item-name').click();
        assert.equal((await state()).power, 10); assert.equal(await page.evaluate(() => getTotalPower()), 25);
        await click('返回列表'); await page.locator('.equip-btn').click(); await page.locator('.equip-btn').click();
        await page.locator('.item-name').click(); assert.equal((await state()).power, 10);
        await click('關閉背包');
        await click('走向深淵長廊'); await click('驚慌退回賜福點'); await revisit();
        await click('走向深淵長廊'); await click('迎戰守靈犬'); await fight(page);
        await click('返回深淵長廊'); await click('返回賜福點'); await revisit();
        const saved = await state(); await continueUI();
        assert.deepEqual(await state(), saved); assert.match(await page.locator('#text-display').innerText(), /直劍早已被你取走/);
        await click('走向深淵長廊'); await click('返回賜福點'); await revisit();
        console.log('PASS first grant / original text, +15 equipment, memory +5 once, re-equip / re-investigate / boss victory / grace / reload do not grant again');

        await fresh(); assert.equal(count(await state()), 0); assert(!(await state()).completedEvents.includes('item:rusted_sword:acquired'));
        await click('起身，走向微光'); await click('調查旁邊的屍體'); assert.equal(count(await state()), 1);
        await click('走向深淵長廊'); await click('迎戰守靈犬'); await fight(page, 'lose');
        await click('從最後的賜福復活'); await revisit();
        console.log('PASS fresh game grants once again, actual combat death / respawn preserves unique sword and unread state');

        const template = await state();
        for (const unread of [true, false]) {
            const old = JSON.parse(JSON.stringify(template)); old.currentNode = 'grace_1'; old.hp = 73;
            old.completedEvents = old.completedEvents.filter(id => id !== 'item:rusted_sword:acquired');
            old.visitedNodes = old.visitedNodes.filter(id => id !== 'get_sword');
            sword(old).isUnread = unread; old.power = unread ? 5 : 10;
            old.equippedWeapon = { ...sword(old) };
            const raw = JSON.stringify(old);
            await page.evaluate(raw => { localStorage.clear(); localStorage.setItem(SAVE_KEY, raw); }, raw);
            await continueUI(); assert.deepEqual((await state()).inventory, old.inventory);
            await revisit(); const restored = await state();
            assert(restored.completedEvents.includes('item:rusted_sword:acquired'));
            assert.equal(sword(restored).isUnread, unread); assert.equal(restored.exploration, old.exploration);
            await page.locator('#quick-weapon').click(); await page.locator('.item-name').click();
            assert.equal((await state()).power, 10);
            await click('返回列表'); await page.locator('.item-name').click(); assert.equal((await state()).power, 10);
            await click('關閉背包'); await continueUI(); assert.equal(count(await state()), 1);
        }
        console.log('PASS pre-flag V2 owning sword backfills on investigation, missing visitedNodes cannot add exploration, read / unread memory preserved');

        await page.evaluate(() => {
            gameState.inventory = gameState.inventory.filter(i => i.id !== 'rusted_sword'); gameState.equippedWeapon = null;
            renderNode('grace_1', { restore: true });
        }); await page.waitForTimeout(380); await revisit(); assert.equal(count(await state()), 0);
        await fresh();
        await page.evaluate(() => { gameState.visitedNodes.push('get_sword'); renderNode('grace_1'); });
        await page.waitForTimeout(380); await dismiss(); const exp = (await state()).exploration;
        await click('調查旁邊的屍體'); assert.equal(count(await state()), 1);
        assert.equal((await state()).exploration, exp); assert.equal(sword(await state()).isUnread, true);
        assert.match(await page.locator('#text-display').innerText(), /找到了一把/);
        assert.deepEqual(errors, []);
        console.log('PASS durable event prevents regrant if inventory lacks item; visitedNodes alone does not block first acquisition; no JS exceptions');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
