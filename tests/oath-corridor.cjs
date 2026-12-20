const { openStoryItems } = require('./inventory-flow.cjs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
    try { res.end(fs.readFileSync(path.join(root, req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '')))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(3110, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = []; page.on('pageerror', e => errors.push(e.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const token = s => s.inventory.find(i => i.id === 'faded_oath_token');
        const dismiss = () => page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        const click = async name => { await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(380); await dismiss(); };
        const continueUI = async () => { await page.reload(); await click('開始遊戲'); await page.locator('#continue-btn').click(); await page.waitForTimeout(1400); await dismiss(); };
        await page.goto('http://127.0.0.1:3110/futrdcu/');
        // Fixture is a pre-chapter V2 save: chapter-two items, no chapter-three fields or events.
        const oldV2 = await page.evaluate(() => ({
            ...gameState, currentNode: 'grace_2', lastGraceNode: 'grace_2', hp: 73, exploration: 70, power: 10,
            inventory: [
                { ...storyTree.get_sword.itemGain, isUnread: false }, { ...ROYAL_SHIELD },
                { ...CRIMSON_FLASK, quantity: 1 }, { ...ROYAL_EDICT },
                { ...storyTree.items.itemGain, isUnread: false }, { ...storyTree.win.itemGain }
            ], equippedWeapon: { ...storyTree.get_sword.itemGain, isUnread: false },
            completedEvents: [KEY_NOTICES_READY, GUARDIAN_DEFEATED_EVENT, SHIELD_ACQUIRED_EVENT, SHIELD_TUTORIAL_EVENT, FLASK_ACQUIRED_EVENT, FLASK_TUTORIAL_EVENT, SWORD_ACQUIRED_EVENT, LOTH_SPOKE_EVENT, LOTH_CASTLE_EVENT, 'memory:old_pendant', 'memory:rusted_sword'],
            visitedNodes: ['start', 'items', 'grace_1', 'get_sword', 'corridor', 'win', 'open_gate', 'royal_crypt', 'grace_2'],
            hasSeenGraceTutorial: true, hasSeenWeaponTutorial: true, hasSeenRelicTutorial: true
        }));
        await page.evaluate(raw => localStorage.setItem(SAVE_KEY, raw), JSON.stringify(oldV2));
        await continueUI();
        assert.equal(await page.getByRole('button', { name: /開啟通往「誓言迴廊」/ }).isDisabled(), true);
        for (const id of ['oath_corridor_door', 'oath_corridor', 'twin_queens_mural', 'broken_oracle', 'oath_token_altar', 'memory_stone_court', 'war_memorial_gate']) {
            await page.evaluate(id => renderNode(id), id); await page.waitForTimeout(380);
            assert.equal((await state()).currentNode, 'grace_2');
            assert.equal((await state()).hp, 73); assert.equal((await state()).exploration, 70); assert.equal(token(await state()), undefined);
        }
        assert.equal((await state()).completedEvents.includes('chapter3:oath_door:opened'), false);
        console.log('PASS no royal seal blocks door and every new corridor scene; redirect does not heal, grant items or exploration');

        oldV2.inventory.push(await page.evaluate(() => ({ ...ROYAL_SEAL })));
        oldV2.currentNode = 'oath_corridor_door';
        await page.evaluate(raw => { localStorage.clear(); localStorage.setItem(SAVE_KEY, raw); }, JSON.stringify(oldV2));
        await continueUI();
        assert.equal((await state()).currentNode, 'oath_corridor_door');
        assert.deepEqual((await state()).inventory, oldV2.inventory);
        assert.equal((await state()).hp, 73);
        await click('走入誓言迴廊');
        assert.equal((await state()).currentNode, 'oath_corridor');
        assert.equal((await state()).exploration, 75);
        assert((await state()).completedEvents.includes('chapter3:oath_door:opened'));
        assert.equal(await page.locator('#scene-title').innerText(), '誓言迴廊');
        assert.match(await page.locator('#scene-chapter').innerText(), /第三章.*兩位女王/);
        assert.equal(await page.locator('#scene-image').getAttribute('src'), './images/ch3_oath_corridor.webp');
        assert.equal(await page.locator('#image-container').isVisible(), true);
        assert.equal(await page.getByRole('button', { name: '循著信物重訪石庭殘影', exact: true }).count(), 0);
        assert.equal(await page.getByRole('button', { name: '走向戰爭紀念廳的門扉', exact: true }).count(), 0);
        for (const id of ['memory_stone_court', 'war_memorial_gate']) {
            await page.evaluate(id => renderNode(id), id); await page.waitForTimeout(380);
            assert.equal((await state()).currentNode, 'oath_corridor');
            assert.equal((await state()).exploration, 75);
        }
        await click('調查雙王石壁');
        assert.match(await page.locator('#text-display').innerText(), /兩名女子.*並肩/);
        assert.doesNotMatch(await page.locator('#text-display').innerText(), /你想起焦黑密詔/);
        assert.equal((await state()).exploration, 80);
        await click('返回誓言迴廊'); await click('調查雙王石壁'); assert.equal((await state()).exploration, 80);
        await click('返回誓言迴廊'); await click('調查破碎神諭碑');
        const oracle = await page.locator('#text-display').innerText();
        for (const phrase of ['金色碑文宣告', '無上意志', '細刃補了一行小字', '選召的第三年']) assert(oracle.includes(phrase));
        assert.equal((await state()).exploration, 85);
        await click('返回誓言迴廊');
        await page.getByRole('button', { name: '調查祭壇上的古老信物', exact: true }).click(); await page.waitForTimeout(380);
        assert.equal(await page.locator('#tutorial-title').innerText(), '獲得關鍵物品');
        assert.match(await page.locator('#tutorial-text').innerText(), /褪金的誓約信物/);
        assert.equal((await state()).inventory.filter(i => i.id === 'faded_oath_token').length, 1);
        assert(token(await state()).isUnread); assert.equal((await state()).exploration, 85);
        await click('我已知曉');
        await click('返回誓言迴廊'); await click('調查祭壇上的古老信物');
        assert.match(await page.locator('#text-display').innerText(), /信物已被你取走/);
        assert.equal(await page.evaluate(() => tutorialVisible), false);
        assert.equal((await state()).inventory.filter(i => i.id === 'faded_oath_token').length, 1);
        const beforeMemory = await state();
        await openStoryItems(page); await page.locator('.item-name').filter({ hasText: '褪金的誓約信物' }).click();
        assert.match(await page.locator('.item-detail-memory').innerText(), /石庭的約定/);
        assert.equal((await state()).exploration, 90); assert.equal((await state()).power, beforeMemory.power);
        await click('返回列表'); await page.locator('.item-name').filter({ hasText: '褪金的誓約信物' }).click(); assert.equal((await state()).exploration, 90);
        await click('關閉背包'); await click('返回誓言迴廊');
        assert.equal(await page.getByRole('button', { name: '循著信物重訪石庭殘影', exact: true }).count(), 1);
        assert.equal(await page.getByRole('button', { name: '走向戰爭紀念廳的門扉', exact: true }).count(), 1);
        if (process.env.OATH_SCREENSHOT) { await page.mouse.move(0, 0); await page.waitForTimeout(900); await page.screenshot({ path: process.env.OATH_SCREENSHOT, fullPage: true }); }
        await click('循著信物重訪石庭殘影');
        assert.match(await page.locator('#text-display').innerText(), /名字/); assert.equal((await state()).exploration, 90);
        const memorySave = await state(); await continueUI(); assert.deepEqual(await state(), memorySave);
        await click('返回誓言迴廊'); await click('走向戰爭紀念廳的門扉');
        assert.equal((await state()).exploration, 95);
        assert.match(await page.locator('#scene-chapter').innerText(), /第四章.*王城的最後一日/);
        assert.equal(await page.getByRole('button', { name: '進入戰爭紀念廳', exact: true }).count(), 0);
        assert.match(await page.locator('#text-display').innerText(), /石庭還有一段未能承受的火光/);
        assert.equal(await page.locator('#choices-container button').count(), 2);
        await click('返回地底祭壇');
        await click('與守誓騎士・洛斯交談');
        assert.equal(await page.getByRole('button', { name: '談起石庭中的兩名女子', exact: true }).count(), 0);
        console.log('PASS old V2 enters, mural / oracle records and conditional clues, token notice / unique grant / memory +5 once, echo / safe endpoint / reload');

        await openStoryItems(page); await page.locator('.item-name').filter({ hasText: '焦黑的王室密詔' }).click();
        assert.equal((await state()).exploration, 100); await click('關閉背包');
        await click('詢問這座王城'); await click('繼續與洛斯交談');
        assert.equal(await page.getByRole('button', { name: '談起石庭中的兩名女子', exact: true }).count(), 1);
        await click('談起石庭中的兩名女子');
        const loth = await page.locator('#text-display').innerText();
        for (const phrase of ['宵眼女王', '瑪莉卡', '稀人', '今日，我只能說到這裡']) assert(loth.includes(phrase));
        await click('返回地底祭壇');
        for (const target of ['調查雙王石壁', '調查破碎神諭碑', '調查祭壇上的古老信物', '循著信物重訪石庭殘影', '走向戰爭紀念廳的門扉']) {
            await click('開啟通往「誓言迴廊」的封印門');
            assert.match(await page.locator('#text-display').innerText(), /封印已經鬆動/);
            await click('走入誓言迴廊'); await click(target);
            if (target === '調查雙王石壁') assert.match(await page.locator('#text-display').innerText(), /你想起焦黑密詔/);
            await click('返回地底祭壇');
            assert.equal((await state()).lastGraceNode, 'grace_2'); assert.equal((await state()).hp, 100);
            assert.equal((await state()).inventory.find(i => i.id === 'crimson_flask').quantity, 3);
            assert.equal((await state()).exploration, 100);
            assert.equal((await state()).inventory.filter(i => i.id === 'faded_oath_token').length, 1);
        }
        assert.equal((await state()).completedEvents.filter(id => id === 'chapter3:oath_door:opened').length, 1);
        const finished = await state(); await continueUI(); assert.deepEqual(await state(), finished);
        await click('開啟通往「誓言迴廊」的封印門'); await click('走入誓言迴廊');
        for (const width of [1280, 1024, 390]) {
            await page.setViewportSize({ width, height: 900 });
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
            assert.equal(await page.locator('.choice-btn').evaluateAll(buttons => buttons.every(b => b.scrollWidth <= b.clientWidth + 1)), true);
        }
        const allValid = await page.evaluate(() => Object.values(storyTree).every(node => node.choices.every(choice => !choice.nextId || Object.hasOwn(storyTree, choice.nextId))));
        assert.equal(allValid, true);
        // A legitimately opened seal stays open even if its item is absent in a future inventory representation.
        await page.evaluate(() => { gameState.inventory = gameState.inventory.filter(i => i.id !== 'royal_seal'); renderNode('grace_2', { restore: true }); });
        await page.waitForTimeout(380); assert.equal(await page.getByRole('button', { name: /開啟通往「誓言迴廊」/ }).isDisabled(), false);
        await click('開啟通往「誓言迴廊」的封印門'); await click('走入誓言迴廊');
        await page.reload(); await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
        const fresh = await state(); assert.equal(fresh.currentNode, 'start'); assert.equal(fresh.inventory.length, 0);
        assert(!fresh.completedEvents.some(id => id.startsWith('chapter3:') || id.includes('faded_oath_token')));
        assert.equal(fresh.visitedNodes.some(id => ['oath_corridor', 'twin_queens_mural', 'broken_oracle'].includes(id)), false);
        assert.deepEqual(errors, []);
        console.log('PASS both memories unlock Loth without changing seal quest, every new scene returns / rests / saves, exploration caps at 100, links / cards valid, opened seal persists, fresh game resets');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
