const { fight } = require('./combat-flow.cjs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
    const file = req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '');
    try { res.end(fs.readFileSync(path.join(root, file))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(3103, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const settle = async () => {
            await page.waitForTimeout(350);
            await page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        };
        const click = async name => {
            await page.getByRole('button', { name, exact: true }).click();
            await settle();
        };
        const shieldCount = s => s.inventory.filter(i => i.id === 'old_royal_shield').length;
        const continueUI = async () => {
            await page.reload();
            await click('開始遊戲');
            await page.locator('#continue-btn').click();
            await page.waitForTimeout(1400);
            await page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        };
        const claim = () => page.getByRole('button', { name: '調查守衛遺骸', exact: true });
        const quickShield = page.locator('#quick-shield');
        await page.goto('http://127.0.0.1:3103/futrdcu/');
        await click('開始遊戲');
        await page.locator('#new-game-btn').click();
        await page.waitForTimeout(1400);
        await quickShield.click();
        assert.match(await page.locator('#shield-info').innerText(), /尚未取得/);
        assert.equal(shieldCount(await state()), 0);
        await click('關閉資訊');
        for (const [selector, category] of [['#quick-weapon', 'weapon'], ['#quick-consumable', 'item']]) {
            const before = await state();
            await page.locator(selector).click();
            assert.equal(await page.evaluate(() => selectedCategory), category);
            assert.match(await page.locator('#inventory-content').innerText(), /沒有物品/);
            assert.deepEqual(await state(), before);
            await click('關閉背包');
        }
        await click('檢查身上');
        const unreadPendant = await state();
        await page.locator('#quick-consumable').click();
        assert.equal(await page.evaluate(() => selectedCategory), 'item');
        assert.deepEqual(await state(), unreadPendant);
        await click('返回分類');
        await page.getByRole('button', { name: /^✦ 重要劇情道具 \(/ }).click();
        await page.locator('.item-name').click();
        assert.equal((await state()).exploration, unreadPendant.exploration + 5);
        await click('關閉背包');
        console.log('PASS empty shortcuts use existing lists; item category does not grant memory, reading still does');

        await click('將護符收好，走向微光');
        await click('走向深淵長廊');
        assert.equal(await claim().count(), 0);
        const beforeInvalid = await state();
        assert.equal(await page.evaluate(() => acquireRoyalShield()), false);
        assert.deepEqual(await state(), beforeInvalid);
        await click('迎戰守靈犬'); await fight(page, 'lose');
        assert.equal((await state()).currentNode, 'death');
        assert.equal(shieldCount(await state()), 0);
        await click('於賜福處甦醒');
        await click('調查旁邊的屍體');
        const unreadSword = await state();
        await page.locator('#quick-weapon').click();
        assert.equal(await page.evaluate(() => selectedCategory), 'weapon');
        assert.deepEqual(await state(), unreadSword);
        await page.locator('.equip-btn').click();
        await click('關閉背包');
        await click('走向深淵長廊');
        await click('迎戰守靈犬'); await fight(page, 'win');
        assert.equal((await state()).currentNode, 'win');
        assert.equal(shieldCount(await state()), 0);
        const oldVictory = await state();
        await click('返回深淵長廊');
        await click('返回賜福點');
        await click('走向深淵長廊');
        assert.equal(await claim().count(), 1);
        const beforeShield = await state();
        await click('調查守衛遺骸');
        const acquired = await state();
        assert.equal(shieldCount(acquired), 1);
        assert(acquired.completedEvents.includes('item:old_royal_shield:acquired'));
        assert.equal(acquired.inventory.find(i => i.id === 'old_royal_shield').upgradeLevel, 0);
        assert.equal(acquired.power, beforeShield.power);
        assert.equal(acquired.exploration, beforeShield.exploration);
        assert.equal(await page.evaluate(() => getTotalPower()), 20);
        assert.match(await quickShield.innerText(), /舊王城之盾/);
        assert.match(await quickShield.innerText(), /30%/);
        assert.match(await quickShield.innerText(), /強化 \+0/);
        assert.equal(await claim().count(), 0);
        assert.equal(await page.evaluate(() => acquireRoyalShield()), false);
        assert.deepEqual(await state(), acquired);
        await quickShield.click();
        assert.match(await page.locator('#shield-info-description').innerText(), /一面佈滿刀痕與裂紋的古老鐵盾/);
        assert.match(await page.locator('#shield-info-effect').innerText(), /攻擊與治療回合不享有減傷/);
        console.log('PASS only post-boss corridor grants shield once; level 0 / 30%, no power or exploration change');

        for (const width of [1280, 1024, 390]) {
            await page.setViewportSize({ width, height: 900 });
            assert.equal(await page.evaluate(() => {
                const info = document.querySelector('#shield-info').getBoundingClientRect();
                return document.querySelector('#shield-info').open
                    && Math.abs((info.left + info.right) / 2 - innerWidth / 2) < 2
                    && info.left >= 0 && info.right <= innerWidth
                    && document.documentElement.scrollWidth <= innerWidth;
            }), true);
        }
        await page.setViewportSize({ width: 1280, height: 900 });
        if (process.env.SHIELD_SCREENSHOT) {
            await page.mouse.move(0, 0);
            await page.waitForTimeout(1100);
            await page.screenshot({ path: process.env.SHIELD_SCREENSHOT, fullPage: true });
        }
        await click('關閉資訊');
        await click('返回賜福點');
        await continueUI();
        assert.equal(shieldCount(await state()), 1);
        await click('走向深淵長廊');
        assert.equal(await claim().count(), 0);
        assert.match(await quickShield.innerText(), /30%/);
        console.log('PASS centered shield dialog fits viewport and closes; return to grace / reload keeps ownership');

        for (const legacy of [false, true]) {
            const original = JSON.parse(JSON.stringify(oldVictory));
            original.currentNode = 'grace_1';
            if (legacy) {
                delete original.saveVersion;
                delete original.visitedNodes;
                delete original.completedEvents;
                delete original.lastGraceNode;
            }
            const raw = JSON.stringify(original);
            await page.evaluate(({ raw, legacy }) => {
                localStorage.clear();
                localStorage.setItem(legacy ? LEGACY_SAVE_KEY : SAVE_KEY, raw);
            }, { raw, legacy });
            await continueUI();
            const restored = await state();
            assert.deepEqual(restored.inventory, original.inventory);
            assert.deepEqual(restored.equippedWeapon, original.equippedWeapon);
            assert.equal(restored.power, original.power);
            assert.equal(restored.exploration, original.exploration);
            if (legacy) assert.equal(await page.evaluate(() => localStorage.getItem(LEGACY_BACKUP_KEY)), raw);
            await click('走向深淵長廊');
            assert.equal(await page.getByRole('button', { name: '迎戰守靈犬', exact: true }).count(), 0);
            await click('調查守衛遺骸');
            assert.equal(shieldCount(await state()), 1);
        }
        console.log('PASS pre-shield V2 and unversioned boss-complete saves preserve items / values and can claim shield');

        await page.evaluate(() => {
            const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
            delete saved.inventory.find(i => i.id === ROYAL_SHIELD.id).upgradeLevel;
            saved.completedEvents = saved.completedEvents.filter(id => id !== SHIELD_ACQUIRED_EVENT);
            localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
        });
        await continueUI();
        assert.equal((await state()).inventory.find(i => i.id === 'old_royal_shield').upgradeLevel, 0);
        assert((await state()).completedEvents.includes('item:old_royal_shield:acquired'));
        const owned = await state();
        await page.locator('#quick-consumable').click();
        await page.locator('.item-name').filter({ hasText: '舊王城之盾' }).click();
        assert.match(await page.locator('.item-detail-desc').innerText(), /王室徽記/);
        assert.deepEqual(await state(), owned);
        await click('關閉背包');
        console.log('PASS optional shield metadata normalizes in V2; original item detail still works');

        await page.reload();
        await click('開始遊戲');
        await page.locator('#new-game-btn').click();
        await page.waitForTimeout(1400);
        assert.equal(shieldCount(await state()), 0);
        assert(!(await state()).completedEvents.includes('item:old_royal_shield:acquired'));
        assert.match(await quickShield.innerText(), /未取得/);
        await page.locator('#quick-weapon').click();
        assert.match(await page.locator('#inventory-content').innerText(), /沒有物品/);
        await click('關閉背包');
        assert.deepEqual(errors, []);
        console.log('PASS new game requires fresh acquisition; no JavaScript exceptions');
    } finally {
        if (browser) await browser.close();
        server.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
