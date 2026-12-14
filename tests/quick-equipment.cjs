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
    await new Promise(resolve => server.listen(3102, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const settle = async () => {
            await page.waitForTimeout(350);
            await page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        };
        const click = async name => {
            await page.getByRole('button', { name, exact: true }).click();
            await settle();
        };
        const weapon = page.locator('#quick-weapon');
        const consumable = page.locator('#quick-consumable');
        const shield = page.locator('#quick-shield');
        await page.goto('http://127.0.0.1:3102/futrdcu/');
        await click('開始遊戲');
        await page.locator('#new-game-btn').click();
        await page.waitForTimeout(1400);
        assert.equal(await page.locator('.quick-slot').count(), 3);
        for (const slot of [weapon, consumable, shield]) assert.equal(await slot.isDisabled(), false);
        assert.match(await weapon.innerText(), /空格/);
        assert.match(await shield.innerText(), /未取得/);
        await shield.click();
        assert.match(await page.locator('#shield-info').innerText(), /尚未取得/);
        await click('關閉資訊');
        console.log('PASS new game: three slots, no invented weapon / consumable / shield');

        await click('起身，走向微光');
        await click('調查旁邊的屍體');
        assert.match(await weapon.innerText(), /空格/);
        await click('背包');
        await click('武器 (1)');
        await page.locator('.equip-btn').click();
        assert.match(await weapon.innerText(), /生鏽的直劍/);
        assert.match(await weapon.innerText(), /已裝備/);
        await click('關閉背包');
        const beforeInfo = await state();
        await weapon.click();
        assert.equal(await page.locator('#inventory-modal').evaluate(d => d.classList.contains('active')), true);
        assert.equal(await page.evaluate(() => selectedCategory), 'weapon');
        assert.match(await page.locator('#inventory-content').innerText(), /生鏽的直劍/);
        assert.deepEqual(await state(), beforeInfo);
        assert.equal((await state()).inventory.find(i => i.id === 'rusted_sword').isUnread, true);
        await click('關閉背包');
        console.log('PASS inventory equip updates weapon immediately; quick category does not grant memory');

        await click('背包');
        await click('武器 (1)');
        await page.locator('.item-name').click();
        assert.equal((await state()).power, 10);
        await click('返回列表');
        await page.locator('.item-name').click();
        assert.equal((await state()).power, 10);
        await click('返回列表');
        await page.locator('.equip-btn').click();
        assert.match(await weapon.innerText(), /空格/);
        await page.locator('.equip-btn').click();
        assert.equal(await weapon.isDisabled(), false);
        await click('返回分類');
        await click('關閉背包');
        console.log('PASS original category / list / detail navigation and one-time memory; unequip sync');

        const saved = await state();
        await page.reload();
        await click('開始遊戲');
        await page.locator('#continue-btn').click();
        await page.waitForTimeout(1400);
        assert.deepEqual(await state(), saved);
        assert.match(await weapon.innerText(), /生鏽的直劍/);
        assert.match(await consumable.innerText(), /緋紅藥瓶/);
        assert.match(await shield.innerText(), /未取得/);
        console.log('PASS existing V2 format reloads without new save fields');

        // Test-only inventory fixtures: no new game item, reward or acquisition event is added.
        await page.evaluate(() => {
            gameState.inventory.push({ id: 'test_weapon', name: '測試武器', isWeapon: true, power: 1 });
            equipItem('test_weapon', { stopPropagation() {} });
        });
        assert.match(await weapon.innerText(), /測試武器/);
        await page.evaluate(() => equipItem('rusted_sword', { stopPropagation() {} }));
        assert.match(await weapon.innerText(), /生鏽的直劍/);
        const beforeInvalid = await state();
        await page.evaluate(() => equipItem('unowned_weapon', { stopPropagation() {} }));
        assert.deepEqual(await state(), beforeInvalid);
        await page.evaluate(() => {
            gameState.inventory.push({ id: 'test_relic', name: '測試遺物', isWeapon: false });
            equipItem('test_relic', { stopPropagation() {} });
        });
        assert.equal((await state()).equippedWeapon.id, 'rusted_sword');
        console.log('PASS switching owned weapons; unowned and non-weapon items cannot be equipped');

        await page.evaluate(() => {
            gameState.inventory = gameState.inventory.filter(i => i.id !== CRIMSON_FLASK.id);
            gameState.inventory.push(
                { id: 'empty', name: '空瓶', isConsumable: true, quantity: 0 },
                { id: 'test_potion', name: '測試藥劑', desc: '測試資訊', isConsumable: true, quantity: 3 },
                { id: 'second', name: '第二道具', isConsumable: true, quantity: 2 }
            );
            updateQuickEquipment();
        });
        assert.match(await consumable.innerText(), /測試藥劑/);
        assert.match(await consumable.innerText(), /數量：3/);
        const beforeConsumableInfo = await state();
        await consumable.click();
        assert.equal(await page.evaluate(() => selectedCategory), 'item');
        assert.match(await page.locator('#inventory-content').innerText(), /測試藥劑/);
        await click('關閉背包');
        assert.deepEqual(await state(), beforeConsumableInfo);
        await page.evaluate(() => { saveGame(); });
        await page.reload();
        await click('開始遊戲');
        await page.locator('#continue-btn').click();
        await page.waitForTimeout(1400);
        assert.match(await consumable.innerText(), /數量：3/);
        await page.evaluate(() => {
            gameState.inventory = gameState.inventory.filter(item => !item.isConsumable);
            updateQuickEquipment();
        });
        assert.match(await consumable.innerText(), /空格/);
        console.log('PASS first owned positive-quantity consumable, category-only, persisted quantity, empty fallback');

        await page.evaluate(() => renderNode('grace_1'));
        await settle();
        for (const width of [1440, 1280, 1024, 900, 768, 390]) {
            await page.setViewportSize({ width, height: 900 });
            const layout = await page.evaluate(() => {
                const aside = document.querySelector('.quick-equipment').getBoundingClientRect();
                const overlaps = ['#text-display', '#choices-container', '.status-bar'].some(selector => {
                    const r = document.querySelector(selector).getBoundingClientRect();
                    return aside.left < r.right && aside.right > r.left && aside.top < r.bottom && aside.bottom > r.top;
                });
                const main = document.querySelector('.game-container').getBoundingClientRect();
                return { overlaps, fits: document.documentElement.scrollWidth <= innerWidth, side: aside.left >= main.right };
            });
            assert.equal(layout.overlaps, false, `overlap at ${width}`);
            assert.equal(layout.fits, true, `overflow at ${width}`);
            if (width > 900) assert.equal(layout.side, true);
        }
        await page.setViewportSize({ width: 1280, height: 900 });
        if (process.env.QUICK_SCREENSHOT) {
            await page.mouse.move(0, 0);
            await page.waitForTimeout(1100); // Allow the existing scene fade to finish.
            await page.screenshot({ path: process.env.QUICK_SCREENSHOT, fullPage: true });
        }
        assert.deepEqual(errors, []);
        console.log('PASS 1440 / 1280 / 1024 desktop sidebar and 900 / 768 / 390 responsive layout; no JS errors');
    } finally {
        if (browser) await browser.close();
        server.close();
    }
})().catch(e => { console.error(e); process.exitCode = 1; });
