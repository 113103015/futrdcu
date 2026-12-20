const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const event = 'upgrade:royal_shield:memory_awakening';
const notice = 'tutorial:royal_shield:memory_awakening:read';
const server = http.createServer((req, res) => {
    const file = new URL(req.url, 'http://localhost').pathname.replace(/^\/futrdcu\//, '') || 'index.html';
    try { res.end(fs.readFileSync(path.join(root, file))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
        const errors = []; page.on('pageerror', error => errors.push(error.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const stored = () => page.evaluate(() => localStorage.getItem(SAVE_KEY));
        const level = s => s.inventory.find(i => i.id === 'old_royal_shield')?.upgradeLevel;
        const copy = s => JSON.parse(JSON.stringify(s));
        const unchangedResources = s => ({ hp: s.hp, power: s.power, exploration: s.exploration,
            inventory: s.inventory.filter(i => i.id !== 'old_royal_shield'), equippedWeapon: s.equippedWeapon,
            lastGraceNode: s.lastGraceNode, visitedNodes: s.visitedNodes });
        const dismiss = async () => {
            while (await page.locator('#tutorialModal').isVisible()) await page.locator('#tutorialModal button').click();
        };
        const click = async name => {
            await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(380);
        };
        const resume = async (ack = true) => {
            await page.reload(); await click('開始遊戲'); await page.locator('#continue-btn').click();
            await page.waitForTimeout(1400); if (ack) await dismiss();
        };
        const install = async (s, ack = true) => {
            await page.evaluate(raw => {
                localStorage.clear(); localStorage.setItem(SAVE_KEY, raw);
                localStorage.setItem(LEGACY_BACKUP_KEY, 'unchanged legacy backup');
                localStorage.setItem(PRE_COMBAT_BACKUP_KEY, 'unchanged combat backup');
            }, JSON.stringify(s));
            await resume(ack);
        };
        const shot = async name => {
            if (!process.env.SHIELD_AWAKENING_SCREENSHOTS) return;
            fs.mkdirSync(process.env.SHIELD_AWAKENING_SCREENSHOTS, { recursive: true });
            await page.mouse.move(0, 0); await page.waitForTimeout(750);
            await page.screenshot({ path: path.join(process.env.SHIELD_AWAKENING_SCREENSHOTS, name + '.png'), fullPage: true });
        };
        const act = async name => { await page.locator('#combat-' + name).click(); await page.waitForTimeout(300); };
        await page.goto(`http://127.0.0.1:${server.address().port}/futrdcu/`);
        await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
        const fresh = await state();
        // A pre-chapter-4 V2 fixture; the entire final memory and return are real UI clicks.
        const base = await page.evaluate(() => ({ ...gameState, currentNode: 'war_memorial_hall', lastGraceNode: 'grace_3',
            hp: 63, power: 10, exploration: 85, battle: null,
            inventory: [{ ...storyTree.get_sword.itemGain, isUnread: false }, { ...ROYAL_SHIELD },
                { ...CRIMSON_FLASK, quantity: 1 }, { ...ROYAL_SEAL }, { ...ROYAL_EDICT, isUnread: false },
                { ...FADED_OATH_TOKEN, isUnread: false }, { ...LAST_OATH_ORDER, isUnread: false }],
            equippedWeapon: { ...storyTree.get_sword.itemGain, isUnread: false },
            completedEvents: [KEY_NOTICES_READY, GUARDIAN_DEFEATED_EVENT, SHIELD_ACQUIRED_EVENT, SHIELD_TUTORIAL_EVENT,
                FLASK_ACQUIRED_EVENT, FLASK_TUTORIAL_EVENT, OATH_DOOR_OPEN_EVENT, OATH_MURAL_EVENT, OATH_ORACLE_EVENT,
                STONE_COURT_BATTLE_EVENT, 'memory:faded_oath_token', 'memory:royal_edict', 'memory:last_oath_order', LAST_ORDER_ACQUIRED],
            visitedNodes: ['war_memorial_hall'], hasSeenRelicTutorial: true, hasSeenWeaponTutorial: true, hasSeenGraceTutorial: true }));
        await install(base); assert.equal(level(await state()), 0);
        assert.match(await page.locator('#quick-shield').innerText(), /強化 \+0[\s\S]*30%/);
        assert.equal((await state()).completedEvents.includes(event), false);
        await click('循著軍令重返最後一日');
        await click('救援受傷的同袍'); await click('循側門進入王座廳'); await click('聽她們說完未盡的約定');
        await click('見證黑焰的託付'); await click('抓住封存以前的最後片段'); await click('記起自己接受封印的時刻');
        const atSeal = await state(); assert.equal(atSeal.currentNode, 'memory_seal_awakening');
        assert.equal(level(atSeal), 0); assert.equal(atSeal.completedEvents.includes('chapter4:memory:completed'), false);
        assert.equal(await page.locator('#tutorialModal').isVisible(), false);
        // Reading even the restored seal in chronicles cannot upgrade, save, or award anything.
        const rawSeal = await stored(); await page.locator('#chronicles-btn').click();
        await page.getByRole('tab', { name: '記憶殘片', exact: true }).click();
        await page.locator('[data-chronicle-id="last_seal"] summary').click();
        await click('關閉王城紀事'); assert.deepEqual(await state(), atSeal); assert.equal(await stored(), rawSeal);
        console.log('PASS pre-completion shield +0 / 30%, seal entry and read-only chronicles cannot awaken');

        await click('帶著見證返回現實');
        assert.equal((await state()).currentNode, 'city_fall_return'); assert.equal(level(await state()), 1);
        assert.equal(await page.locator('#tutorial-title').innerText(), '守誓之力・甦醒');
        assert.match(await page.locator('#tutorial-text').innerText(), /沉睡的記憶終於回歸[\s\S]*舊王城之盾 \+0 → \+1[\s\S]*30% → 45%/);
        assert.equal(await page.locator('#gameUI').evaluate(e => e.inert), true);
        const upgraded = await state();
        for (const key of ['hp', 'power', 'exploration', 'equippedWeapon', 'lastGraceNode']) assert.deepEqual(upgraded[key], atSeal[key]);
        assert.deepEqual(upgraded.inventory, atSeal.inventory.map(i => i.id === 'old_royal_shield' ? { ...i, upgradeLevel: 1 } : i));
        assert.equal(upgraded.completedEvents.filter(id => id === event).length, 1);
        assert.equal(upgraded.completedEvents.includes(notice), false);
        await shot('awakening-popup');
        // Refresh before acknowledgement restores only the pending notice, not a second upgrade.
        await resume(false); assert.equal(level(await state()), 1);
        assert.equal(await page.locator('#tutorial-title').innerText(), '守誓之力・甦醒');
        await dismiss(); assert.equal((await state()).completedEvents.includes(notice), true);
        assert.match(await page.locator('#quick-shield').innerText(), /強化 \+1[\s\S]*45%/);
        await shot('awakened-quick-slot');
        const beforeInfo = await state(), infoSave = await stored();
        await page.locator('#quick-shield').click();
        assert.match(await page.locator('#shield-info-effect').innerText(), /強化等級 \+1.*45%/);
        assert.match(await page.locator('#shield-info-description').innerText(), /昔日的持盾技巧亦逐漸甦醒/);
        await shot('awakened-shield-info'); await click('關閉資訊');
        await page.locator('#quick-consumable').click(); await page.locator('.item-name').filter({ hasText: '舊王城之盾' }).click();
        assert.match(await page.locator('#inventory-content').innerText(), /強化等級 \+1.*45%/);
        await click('關閉背包'); assert.deepEqual(await state(), beforeInfo); assert.equal(await stored(), infoSave);
        await resume(false); assert.equal(await page.locator('#tutorialModal').isVisible(), false);
        await click('返回紀念廳'); await click('循著軍令重返最後一日');
        await click('回看那個已作出的抉擇'); await click('循側門進入王座廳'); await click('聽她們說完未盡的約定');
        await click('見證黑焰的託付'); await click('抓住封存以前的最後片段'); await click('記起自己接受封印的時刻');
        await click('帶著見證返回現實'); assert.equal(level(await state()), 1);
        assert.equal(await page.locator('#tutorialModal').isVisible(), false);
        assert.equal((await state()).completedEvents.filter(id => id === event).length, 1);
        console.log('PASS real chapter-4 return, one upgrade, durable queued notice / acknowledgement, quick slot / dialog / original inventory match, repeat memory gives no extra upgrade');

        await click('走向舊王座廳'); await click('接近黑焰禁衛長'); await click('迎戰黑焰禁衛長');
        const hp = (await state()).hp; await act('defend'); assert.equal((await state()).hp, hp - 9); // round(16 * .55)
        await act('defend'); assert.equal((await state()).hp, hp - 9); // charge
        await act('defend'); assert.equal((await state()).hp, hp - 30); // 9 + round(38 * .55) = 30
        assert.match(await page.locator('#last-turn-summary').innerText(), /45%/);
        await act('attack'); assert.equal((await state()).hp, hp - 46); // no passive reduction
        await act('defend'); const beforeHeal = await state();
        await act('heal'); assert.equal((await state()).hp, Math.min(100, beforeHeal.hp + 35) - 38);
        assert.equal((await state()).inventory.find(i => i.id === 'crimson_flask').quantity, 0);
        const midFight = await state(); await resume(); assert.deepEqual(await state(), midFight);
        for (let n = 0; n < 35 && (await state()).battle; n++) await act('defend');
        assert.equal((await state()).currentNode, 'death');
        await click('於賜福處甦醒'); assert.equal((await state()).currentNode, 'grace_3');
        assert.equal(level(await state()), 1); assert.equal((await state()).hp, 100);
        assert.equal((await state()).completedEvents.includes('boss:black_flame_captain:defeated'), false);
        console.log('PASS real captain defense 16 → 9 / 38 → 21, attack and healing take full damage, saved battle and death / grace retain +1');

        const old = copy(base); old.currentNode = 'final_throne_approach'; old.completedEvents.push('chapter4:memory:completed');
        const oldRaw = JSON.stringify(old); await install(old, false);
        assert.equal(level(await state()), 1); assert.equal(await page.locator('#tutorial-title').innerText(), '守誓之力・甦醒');
        assert.deepEqual(unchangedResources(await state()), unchangedResources(old));
        assert.equal(await page.evaluate(() => localStorage.getItem(PRE_SHIELD_AWAKENING_BACKUP_KEY)), oldRaw);
        await dismiss(); await resume();
        assert.equal(await page.evaluate(() => localStorage.getItem(PRE_SHIELD_AWAKENING_BACKUP_KEY)), oldRaw);
        assert.deepEqual(await page.evaluate(() => [localStorage.getItem(LEGACY_BACKUP_KEY), localStorage.getItem(PRE_COMBAT_BACKUP_KEY)]), ['unchanged legacy backup', 'unchanged combat backup']);
        // Backfill also precedes a previously saved final-boss heavy turn.
        const interrupted = copy(old); interrupted.currentNode = 'captain_encounter'; interrupted.battle = { enemyPhase: 2 };
        await install(interrupted, false); assert.equal(level(await state()), 1);
        assert.equal(await page.locator('#combat-defend').isDisabled(), true);
        await dismiss(); await act('defend'); assert.equal((await state()).hp, interrupted.hp - 21);
        for (const existing of [1, 2]) {
            const high = copy(old); high.inventory.find(i => i.id === 'old_royal_shield').upgradeLevel = existing;
            await install(high, false); assert.equal(level(await state()), existing);
            assert((await state()).completedEvents.includes(event)); assert.equal(await page.locator('#tutorialModal').isVisible(), false);
            assert.equal(await page.evaluate(() => isValidSave(gameState)), true); await resume(false);
            assert.equal(level(await state()), existing);
        }
        for (const invalid of [-1, 3, 1.5, '1']) assert.equal(await page.evaluate(value => {
            const s = JSON.parse(JSON.stringify(gameState)); s.inventory.find(i => i.id === ROYAL_SHIELD.id).upgradeLevel = value;
            return isValidSave(s);
        }, invalid), false);
        console.log('PASS old chapter-5 +0 and interrupted-combat backfill, exact non-overwriting V2 backup, +1/+2 retained / no fake upgrade notice, invalid levels rejected');

        const without = copy(old); without.currentNode = 'corridor';
        without.inventory = without.inventory.filter(i => i.id !== 'old_royal_shield');
        without.completedEvents = without.completedEvents.filter(id => !['item:old_royal_shield:acquired', 'tutorial:royal_shield:read'].includes(id));
        await install(without, false); assert.equal(level(await state()), undefined); assert.equal((await state()).completedEvents.includes(event), false);
        assert.equal(await page.locator('#tutorialModal').isVisible(), false);
        await click('調查守衛遺骸'); assert.equal(level(await state()), 1);
        assert.equal(await page.locator('#tutorial-title').innerText(), '獲得關鍵物品｜舊王城之盾');
        await page.locator('#tutorialModal button').click(); assert.equal(await page.locator('#tutorial-title').innerText(), '守誓之力・甦醒');
        await dismiss(); await resume(false); assert.equal(await page.locator('#tutorialModal').isVisible(), false);
        assert.equal((await state()).inventory.filter(i => i.id === 'old_royal_shield').length, 1);
        console.log('PASS no invented shield / no upgrade event before ownership; late real acquisition queues original tutorial before awakening once');

        const memory = copy(old); memory.currentNode = 'oath_corridor';
        memory.completedEvents = memory.completedEvents.filter(id => id !== 'memory:stone_court_battle:completed');
        await install(memory); const beforeMemory = await state();
        await click('循著信物重訪石庭殘影'); await click('深入這段記憶');
        // The existing entrance records its discovery; temporary combat starts after that checkpoint.
        const real = await state(), realSave = await stored();
        for (const key of ['hp', 'power', 'exploration', 'inventory', 'equippedWeapon', 'lastGraceNode']) assert.deepEqual(real[key], beforeMemory[key]);
        assert.deepEqual(real.completedEvents, [...beforeMemory.completedEvents, 'chapter3:stone_court:visited']);
        await click('追隨扭曲的火光'); await click('迎戰黃金軍先鋒');
        assert.equal(await page.evaluate(() => awakenRoyalShield()), false);
        assert.match(await page.locator('#quick-shield').innerText(), /雙族盟誓之盾[\s\S]*30%/);
        await act('defend'); assert.equal(await page.evaluate(() => memorySession.player.hp), 93);
        await act('defend'); await act('defend'); assert.equal(await page.evaluate(() => memorySession.player.hp), 75); // round(25 * .7)
        await act('heal'); assert.equal(await page.evaluate(() => memorySession.flask.quantity), 2);
        assert.deepEqual(await state(), real); assert.equal(await stored(), realSave);
        await resume(false); assert.equal((await state()).currentNode, 'oath_corridor');
        assert.deepEqual(await state(), real); assert.equal(await page.locator('#tutorialModal').isVisible(), false);
        await click('循著信物重訪石庭殘影'); await click('深入這段記憶'); await click('追隨扭曲的火光'); await click('迎戰黃金軍先鋒');
        for (let n = 0; n < 35 && await page.evaluate(() => !!combat); n++) await act('defend');
        assert.equal(await page.evaluate(() => memorySession.stage), 'lost');
        assert.deepEqual(await state(), real); assert.equal(await stored(), realSave);
        await click('從記憶中甦醒'); assert.deepEqual(await state(), real);
        console.log('PASS +1 real shield cannot strengthen temporary 30% shield; temporary damage / bottle use / loss / refresh preserve real state and save exactly');

        // Storage failures roll back both the level and event, and remain retryable.
        for (const failure of ['backup', 'save']) {
            await install(base);
            await page.evaluate(() => { completeEvent(CITY_FALL_COMPLETE); saveGame(); });
            const before = await state(), raw = await stored();
            assert.equal(await page.evaluate(failure => {
                const original = Storage.prototype.setItem;
                Storage.prototype.setItem = function(key, value) {
                    if (key === (failure === 'backup' ? PRE_SHIELD_AWAKENING_BACKUP_KEY : SAVE_KEY)) throw Error('test quota');
                    return original.call(this, key, value);
                };
                try { return awakenRoyalShield(); } finally { Storage.prototype.setItem = original; }
            }, failure), false);
            assert.deepEqual(await state(), before); assert.equal(await stored(), raw);
            assert.equal(await page.evaluate(() => awakenRoyalShield()), true); assert.equal(level(await state()), 1);
        }
        await page.reload(); await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
        assert.equal(level(await state()), undefined); assert.deepEqual((await state()).inventory, fresh.inventory);
        assert.equal((await state()).completedEvents.includes(event), false); assert.equal((await state()).completedEvents.includes(notice), false);
        assert.deepEqual(errors, []);
        console.log('PASS failed backup / save preserve exact prior state, successful retry and fresh-game reset, no JavaScript exceptions');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
