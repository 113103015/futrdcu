const { openStoryItems } = require('./inventory-flow.cjs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const url = 'http://127.0.0.1:3111/futrdcu/';
const server = http.createServer((req, res) => {
    try { res.end(fs.readFileSync(path.join(root, req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '')))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(3111, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        let page = await context.newPage(); const errors = [];
        const watch = p => p.on('pageerror', e => errors.push(e.message)); watch(page);
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem(SAVE_KEY)));
        const temp = () => page.evaluate(() => JSON.parse(JSON.stringify(memorySession)));
        const dismiss = () => page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        const click = async name => { await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(380); await dismiss(); };
        const act = async action => { await page.locator('#combat-' + action).click(); await page.waitForTimeout(300); };
        const continueUI = async () => { await page.reload(); await click('開始遊戲'); await page.locator('#continue-btn').click(); await page.waitForTimeout(1400); await dismiss(); };
        const enterFromBag = async label => {
            await openStoryItems(page);
            await page.locator('.item-name').filter({ hasText: '褪金的誓約信物' }).click();
            await click(label || '深入這段記憶');
        };
        const startFight = async () => { await click('追隨扭曲的火光'); await click('迎戰黃金軍先鋒'); };
        await page.goto(url);
        // Pre-expansion V2: real sword equipped, no real shield, low HP and one real flask.
        const old = await page.evaluate(() => ({
            ...gameState, currentNode: 'oath_corridor', lastGraceNode: 'grace_2', hp: 27, power: 10, exploration: 90,
            inventory: [{ ...storyTree.get_sword.itemGain, desc: '舊版直劍敘述', isUnread: false }, { ...CRIMSON_FLASK, quantity: 1 }, { ...FADED_OATH_TOKEN }, { ...ROYAL_SEAL }, { ...ROYAL_EDICT }, { ...storyTree.win.itemGain }],
            equippedWeapon: { ...storyTree.get_sword.itemGain, desc: '舊版直劍敘述', isUnread: false },
            visitedNodes: ['get_sword', 'oath_corridor', 'grace_2'],
            completedEvents: [KEY_NOTICES_READY, OATH_DOOR_OPEN_EVENT, OATH_TOKEN_EVENT, OATH_MURAL_EVENT, OATH_ORACLE_EVENT, SWORD_ACQUIRED_EVENT, GUARDIAN_DEFEATED_EVENT, FLASK_TUTORIAL_EVENT, LOTH_SPOKE_EVENT, LOTH_CASTLE_EVENT, 'memory:rusted_sword'],
            hasSeenGraceTutorial: true, hasSeenWeaponTutorial: true, hasSeenRelicTutorial: true
        }));
        await page.evaluate(raw => { localStorage.clear(); localStorage.setItem(SAVE_KEY, raw); }, JSON.stringify(old));
        await continueUI();
        assert.equal(await page.evaluate(() => beginStoneCourtMemory()), false);
        await openStoryItems(page); await page.locator('.item-name').filter({ hasText: '褪金的誓約信物' }).click();
        assert.match(await page.locator('.item-detail-memory').innerText(), /石庭的約定/);
        assert.equal((await state()).exploration, 95);
        const real = await state();
        assert.equal(await page.evaluate(() => storyTree.npc_loth.choices.find(c => c.nextId === 'npc_loth_burning_court').condition()), false);
        await click('深入這段記憶');
        assert.equal((await temp()).stage, 'peace'); assert.match(await page.locator('#text-display').innerText(), /兩名年輕女子[\s\S]*完整古盾/);
        assert.deepEqual(await state(), real); assert.deepEqual(await saved(), real);
        await click('返回現實'); assert.deepEqual(await state(), real);
        await enterFromBag(); await click('追隨扭曲的火光');
        const fire = await page.locator('#text-display').innerText();
        for (const phrase of ['宵眼女王', '內彎的劍鍔', '未必出自同一雙手']) assert(fire.includes(phrase));
        await click('返回現實'); assert.deepEqual(await state(), real);
        await enterFromBag(); await startFight();
        assert.equal(await page.locator('#enemy-name').innerText(), '黃金軍先鋒');
        assert.equal(await page.locator('#enemy-health').evaluate(e => e.max), 90);
        assert.match(await page.locator('#combat-summary').innerText(), /黑焰鍛造的王城長劍[\s\S]*雙族盟誓之盾/);
        assert.match(await page.locator('#quick-weapon').innerText(), /黑焰鍛造的王城長劍/);
        assert.match(await page.locator('#quick-shield').innerText(), /雙族盟誓之盾/);
        assert.equal(await page.locator('#inventory-btn').isDisabled(), true);
        await page.evaluate(() => { equipItem('rusted_sword', { stopPropagation() {} }); goToDetail('royal_edict'); openInventory(); });
        assert.deepEqual(await state(), real); assert.equal(await page.locator('#inventory-modal').isVisible(), false);
        await act('defend'); assert.equal((await temp()).player.hp, 93); // round(10 * .7) = 7
        await act('defend'); assert.equal((await temp()).player.hp, 93);
        assert.match(await page.locator('#enemy-intent').innerText(), /25 傷害/);
        await act('defend'); assert.equal((await temp()).player.hp, 75); // round(25 * .7) = 18
        await act('heal'); assert.equal((await temp()).player.hp, 90); assert.equal((await temp()).flask.quantity, 2);
        assert.deepEqual(await state(), real); assert.deepEqual(await saved(), real);
        for (const width of [1280, 1024, 390]) {
            await page.setViewportSize({ width, height: 900 });
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
            assert.equal(await page.locator('#text-display').isVisible(), false);
            assert.equal(await page.locator('#choices-container').isVisible(), false);
        }
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.evaluate(() => saveGame()); // Even an explicit save must contain reality only.
        assert.deepEqual(await saved(), real);
        assert.equal(await page.evaluate(() => {
            const loaded = loadGame();
            if (loaded) renderNode(gameState.currentNode, { restore: true });
            return loaded;
        }), true); // Existing title-only continueGame is intentionally guarded while playing.
        await page.waitForTimeout(1400); await dismiss();
        assert.equal(await page.evaluate(() => memorySession), null); assert.deepEqual(await state(), real);
        assert.equal(await page.locator('#combat-panel').isVisible(), false);
        assert.equal(await page.locator('#inventory-btn').isDisabled(), false);
        await enterFromBag(); await startFight(); await act('attack');
        console.log('PASS first token memory reward retained, explicit peace / fire / pre-battle return, temporary names and shields without ownership, real bag guarded, 10 / 0 / 25 cycle and 30% defense / healing isolated');

        await continueUI();
        assert.equal(await page.evaluate(() => memorySession), null); assert.deepEqual(await state(), real);
        assert.equal((await state()).currentNode, 'oath_corridor');
        await click('循著信物重訪石庭殘影');
        assert.equal(await page.getByRole('button', { name: '深入這段記憶', exact: true }).count(), 1);
        const viaScene = await state(); viaScene.currentNode = 'oath_corridor';
        await click('深入這段記憶'); await startFight(); await act('attack');
        assert.equal((await temp()).player.hp, 90);
        assert.equal(await page.locator('#enemy-health').evaluate(e => e.value), 70);
        await act('heal'); assert.equal((await temp()).flask.quantity, 2);
        const replacement = await context.newPage(); watch(replacement); await page.close(); page = replacement;
        await page.goto(url); await continueUI();
        assert.deepEqual(await state(), viaScene); assert.equal(await page.evaluate(() => memorySession), null);
        const baseline = await state();
        await enterFromBag(); await startFight();
        for (let turn = 0; turn < 25 && (await temp()).stage === 'battle'; turn++) await act('defend');
        assert.equal((await temp()).stage, 'lost');
        assert.match(await page.locator('#text-display').innerText(), /黃金軍先鋒的劍刃突破了你的防線/);
        assert.deepEqual(await state(), baseline); assert.deepEqual(await saved(), baseline);
        assert.equal((await state()).currentNode, 'oath_corridor');
        await click('重新挑戰記憶'); await click('返回現實'); assert.deepEqual(await state(), baseline);
        console.log('PASS old read-token entry remains, refresh and closing a page resume real corridor with exact real state; memory defeat never respawns or consumes real resources');

        await enterFromBag(); await startFight();
        const actions = ['attack', 'attack', 'defend', 'heal', 'attack', 'defend', 'heal', 'attack', 'attack'];
        await page.evaluate(() => { window.oldMemoryAction = document.getElementById('combat-attack').onclick; });
        for (const action of actions) await act(action);
        assert.equal((await temp()).stage, 'won');
        assert.equal((await temp()).player.hp, 90); assert.equal((await temp()).flask.quantity, 1);
        assert.match(await page.locator('#text-display').innerText(), /淡金色[\s\S]*把記錄帶走[\s\S]*面容尚未/);
        const completed = JSON.parse(JSON.stringify(baseline)); completed.completedEvents.push('memory:stone_court_battle:completed');
        assert.deepEqual(await state(), completed); assert.deepEqual(await saved(), completed);
        assert.equal(await page.evaluate(() => JSON.stringify(gameState.inventory).includes('黑焰鍛造的王城長劍')), false);
        await page.evaluate(() => window.oldMemoryAction()); assert.deepEqual(await state(), completed);
        await click('返回現實'); assert.deepEqual(await state(), completed);
        assert.match(await page.locator('#text-display').innerText(), /信物仍握[\s\S]*現實中手握的直劍依然鏽蝕[\s\S]*親身踏過/);
        assert.equal(await page.locator('#player-health').evaluate(e => e.value), 27);
        assert.match(await page.locator('#quick-consumable').innerText(), /數量：1/);
        assert.equal(await page.locator('#inventory-btn').isDisabled(), false);
        await continueUI(); assert.deepEqual(await state(), completed);
        await enterFromBag('重溫燃燒石庭的線索'); assert.equal((await temp()).stage, 'recap');
        assert.equal(await page.getByRole('button', { name: '迎戰黃金軍先鋒', exact: true }).count(), 0);
        assert.equal(await page.evaluate(() => startCombat('vanguard')), false);
        await click('返回現實'); assert.deepEqual(await state(), completed);
        assert.equal((await state()).completedEvents.filter(id => id === 'memory:stone_court_battle:completed').length, 1);
        console.log('PASS 9-turn attack / defend / heal strategy wins with temp HP 90 / one bottle; only one completion flag persists, no key / boss / XP / gear changes, permanent recap cannot replay combat');

        await click('返回地底祭壇'); await click('與守誓騎士・洛斯交談');
        await click('我看見了燃燒的石庭。');
        assert.match(await page.locator('#text-display').innerText(), /原來你已經想起那道火光[\s\S]*不再回答/);
        const realGear = await state();
        await page.evaluate(() => { gameState.inventory = gameState.inventory.filter(i => i.id !== 'rusted_sword'); gameState.equippedWeapon = null; saveGame(); });
        await enterFromBag('重溫燃燒石庭的線索'); await click('返回現實');
        assert.doesNotMatch(await page.locator('#text-display').innerText(), /現實中手握的直劍|背包裡的直劍/);
        assert.match(await page.locator('#text-display').innerText(), /想起先前所見/);
        assert.equal((await state()).inventory.filter(i => i.id === 'gate_key').length, realGear.inventory.filter(i => i.id === 'gate_key').length);

        // Separate fixture: no real sword, shield, flask charges, hound defeat or key.
        const uncompleted = JSON.parse(JSON.stringify(real));
        uncompleted.inventory = uncompleted.inventory.filter(i => !['rusted_sword', 'gate_key'].includes(i.id));
        uncompleted.inventory.find(i => i.id === 'crimson_flask').quantity = 0; uncompleted.equippedWeapon = null;
        uncompleted.completedEvents = uncompleted.completedEvents.filter(id => id !== 'boss:guardian_hound:defeated');
        await page.evaluate(raw => { localStorage.clear(); localStorage.setItem(SAVE_KEY, raw); }, JSON.stringify(uncompleted));
        await continueUI(); const noBossBaseline = await state();
        await enterFromBag(); await startFight();
        if (process.env.MEMORY_SCREENSHOT) { await page.mouse.move(0, 0); await page.screenshot({ path: process.env.MEMORY_SCREENSHOT, fullPage: true }); }
        for (let turn = 0; turn < 8 && (await temp()).stage === 'battle'; turn++) await act('attack');
        assert.equal((await temp()).stage, 'won'); assert.equal((await temp()).player.hp, 55);
        const noBossWin = await state(); assert.equal(noBossWin.completedEvents.includes('boss:guardian_hound:defeated'), false);
        assert.equal(noBossWin.inventory.some(i => i.id === 'gate_key'), false);
        assert.deepEqual(noBossWin.inventory, noBossBaseline.inventory); assert.equal(noBossWin.hp, noBossBaseline.hp);
        await click('返回現實');
        assert.equal(await page.evaluate(() => Object.values(storyTree).every(n => n.choices.every(c => !c.nextId || Object.hasOwn(storyTree, c.nextId)))), true);
        await page.reload(); await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
        assert.equal(await page.evaluate(() => memorySession), null);
        assert.equal((await state()).completedEvents.includes('memory:stone_court_battle:completed'), false);
        assert.equal((await state()).inventory.length, 0);
        assert.deepEqual(errors, []);
        console.log('PASS Loth condition / withheld identity, no-sword return text, pure attacks win at 55 temp HP, no hound flag or key even when originally absent, links and fresh reset');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
