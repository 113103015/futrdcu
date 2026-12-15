const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const { fight } = require('./combat-flow.cjs');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
    try { res.end(fs.readFileSync(path.join(root, req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '')))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(3105, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = []; page.on('pageerror', e => errors.push(e.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const runtime = () => page.evaluate(() => combat && JSON.parse(JSON.stringify(combat)));
        const click = async name => { await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(350); await dismiss(); };
        const dismiss = () => page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        const continueUI = async () => {
            await page.reload(); await click('開始遊戲'); await page.locator('#continue-btn').click(); await page.waitForTimeout(1400); await dismiss();
        };
        const fresh = async () => {
            await page.reload(); await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
        };
        const act = async action => { await page.locator('#combat-' + action).click(); await page.waitForTimeout(300); await dismiss(); };
        // Controlled battle fixtures isolate damage rules; progression is separately clicked below.
        const fixture = async (hp, phase, quantity = 3) => page.evaluate(({ hp, phase, quantity }) => {
            gameState.hp = hp; gameState.battle.enemyPhase = phase;
            gameState.inventory.find(i => i.id === CRIMSON_FLASK.id).quantity = quantity;
            combat.enemyHp = 80; combat.locked = false; updatePowerDisplay();
        }, { hp, phase, quantity });
        await page.goto('http://127.0.0.1:3105/futrdcu/');
        await fresh(); assert.equal((await state()).hp, 100);
        await click('起身，走向微光'); await click('走向深淵長廊'); await click('迎戰守靈犬');
        assert.equal((await runtime()).enemyHp, 80); assert.equal((await state()).currentNode, 'corridor');
        await page.locator('#combat-attack').evaluate(button => { button.click(); button.click(); button.click(); });
        assert.equal((await runtime()).enemyHp, 67); assert.equal((await state()).hp, 88);
        assert.equal((await state()).battle.enemyPhase, 1);
        await page.waitForTimeout(300);
        await act('defend'); assert.equal((await state()).hp, 88); assert.equal((await state()).battle.enemyPhase, 2);
        assert.match(await page.locator('#enemy-intent').innerText(), /30 傷害/);
        await act('defend'); assert.equal((await state()).hp, 62); // round(30 * .85) = 26
        await fixture(100, 0); await act('defend'); assert.equal((await state()).hp, 90); // round(12 * .85) = 10
        console.log('PASS UI encounter replaces threshold; 13 unarmed attack; rapid clicks settle once; normal / charge / heavy; 15% defense');

        await page.evaluate(() => {
            gameState.inventory.push({ ...ROYAL_SHIELD });
            completeEvent(SHIELD_ACQUIRED_EVENT); completeEvent(SHIELD_TUTORIAL_EVENT);
        });
        await fixture(100, 0); await act('defend'); assert.equal((await state()).hp, 92);
        await fixture(100, 2); await act('defend'); assert.equal((await state()).hp, 79);
        await fixture(100, 0); await act('attack'); assert.equal((await state()).hp, 88);
        await fixture(50, 0); await act('heal'); assert.equal((await state()).hp, 73);
        assert.equal((await state()).inventory.find(i => i.id === 'crimson_flask').quantity, 2);
        assert.match(await page.locator('#quick-consumable').innerText(), /數量：2/);
        await fixture(90, 0); await act('heal'); assert.equal((await state()).hp, 88); // capped heal then 12 damage
        await fixture(100, 0);
        const full = await state(); await act('heal'); assert.deepEqual(await state(), full);
        assert.match(await page.locator('#combat-notice').innerText(), /生命值已滿/);
        await fixture(50, 0, 0);
        assert.equal(await page.locator('#combat-heal').isDisabled(), true);
        assert.equal(await page.evaluate(() => performCombatAction('heal')), false);
        assert.equal((await state()).hp, 50);
        console.log('PASS shield 30% only when defending, 35 HP / capped heal costs bottle and turn, no bottle / full HP protection');

        await page.evaluate(() => {
            gameState.inventory.push({ ...storyTree.get_sword.itemGain });
            completeEvent('tutorial:royal_shield:read');
        });
        await fixture(100, 1); await act('attack'); assert.equal((await runtime()).enemyHp, 67);
        await page.evaluate(() => equipItem('rusted_sword', { stopPropagation() {} }));
        await fixture(100, 1); await act('attack'); assert.equal((await runtime()).enemyHp, 52);
        assert.equal(await page.evaluate(() => getTotalPower()), 20);
        await page.evaluate(() => equipItem('rusted_sword', { stopPropagation() {} }));
        await fixture(60, 1, 1); await act('defend');
        const mid = await state(); assert.equal(mid.battle.enemyPhase, 2);
        await continueUI();
        assert.equal((await runtime()).enemyHp, 80);
        assert.equal((await state()).hp, mid.hp); assert.equal((await state()).battle.enemyPhase, 2);
        assert.equal((await state()).inventory.find(i => i.id === 'crimson_flask').quantity, 1);
        await act('defend'); assert.equal((await state()).hp, 39);
        const persisted = await state();
        // Reload immediately after a real action, during its debounce period.
        await page.locator('#combat-heal').click();
        const immediate = await state(); assert.equal(immediate.hp, 62);
        await continueUI(); assert.equal((await state()).hp, immediate.hp);
        assert.equal((await state()).inventory.find(i => i.id === 'crimson_flask').quantity, 0);
        assert.equal((await runtime()).enemyHp, 80);
        assert.equal((await state()).exploration, persisted.exploration);
        console.log('PASS sword 28 vs unarmed 13, no doubled equipment; refresh preserves HP / bottles / heavy phase and resets enemy only');

        const old = await state(); delete old.hp; delete old.battle;
        old.inventory = old.inventory.filter(i => i.id !== 'old_royal_shield');
        const raw = JSON.stringify(old);
        await page.evaluate(raw => { localStorage.clear(); localStorage.setItem(SAVE_KEY, raw); }, raw);
        await continueUI(); assert.equal((await state()).hp, 100);
        assert.equal((await state()).battle, null);
        assert.deepEqual((await state()).inventory, old.inventory);
        assert.equal(await page.evaluate(() => localStorage.getItem(PRE_COMBAT_BACKUP_KEY)), raw);
        for (const hp of [-1, 101]) {
            assert.equal(await page.evaluate(hp => {
                const original = localStorage.getItem(SAVE_KEY);
                const bad = JSON.stringify({ ...JSON.parse(original), hp }); localStorage.setItem(SAVE_KEY, bad);
                const protectedSave = readSave() === null && localStorage.getItem(SAVE_KEY) === bad;
                localStorage.setItem(SAVE_KEY, original); return protectedSave;
            }, hp), true);
        }
        await click('迎戰守靈犬'); await fight(page, 'lose');
        assert.equal((await state()).hp, 0); assert.equal((await state()).currentNode, 'death');
        const deadExploration = (await state()).exploration;
        await continueUI(); assert.equal((await state()).hp, 0);
        await click('從最後的賜福復活');
        assert.equal((await state()).hp, 100); assert.equal((await state()).inventory.find(i => i.id === 'crimson_flask').quantity, 3);
        await click('走向深淵長廊'); assert.equal((await state()).exploration, deadExploration);
        await click('迎戰守靈犬'); assert.equal((await runtime()).enemyHp, 80);
        console.log('PASS V2 missing HP safe migration / backup, invalid HP protected, death reload cannot heal, respawn restores and permits retry');
        for (const action of ['attack', 'attack', 'defend', 'heal', 'attack', 'defend', 'heal', 'attack', 'defend', 'attack', 'attack', 'attack']) await act(action);
        assert.equal((await state()).currentNode, 'win');
        assert.equal((await state()).hp, 44);
        assert.equal((await state()).inventory.find(i => i.id === 'crimson_flask').quantity, 1);
        console.log('PASS starting unarmed attack / defend / heal strategy wins with 44 HP and one bottle remaining');

        await fresh(); await click('起身，走向微光'); await click('調查旁邊的屍體');
        await page.locator('#quick-weapon').click(); await page.locator('.equip-btn').click(); await click('關閉背包');
        await click('走向深淵長廊'); await click('迎戰守靈犬');
        if (process.env.COMBAT_SCREENSHOT) await page.screenshot({ path: process.env.COMBAT_SCREENSHOT, fullPage: true });
        await page.evaluate(() => { window.staleAttack = document.getElementById('combat-attack').onclick; });
        await act('attack'); await act('attack'); await act('attack');
        assert.equal((await state()).currentNode, 'win'); assert.equal((await state()).hp, 88); // killing blow prevents heavy
        assert((await state()).completedEvents.includes('boss:guardian_hound:defeated'));
        assert.equal((await state()).inventory.filter(i => i.id === 'gate_key').length, 1);
        const victory = await state();
        await page.evaluate(() => window.staleAttack()); assert.deepEqual(await state(), victory);
        await click('返回深淵長廊'); assert.equal(await page.getByRole('button', { name: '迎戰守靈犬', exact: true }).count(), 0);
        await click('調查守衛遺骸'); assert((await state()).inventory.some(i => i.id === 'old_royal_shield'));
        await continueUI(); assert.equal(await page.getByRole('button', { name: '迎戰守靈犬', exact: true }).count(), 0);
        assert.equal((await state()).inventory.filter(i => i.id === 'gate_key').length, 1);
        const oldBoss = JSON.parse(JSON.stringify(victory)); delete oldBoss.hp; delete oldBoss.battle;
        await page.evaluate(raw => { localStorage.clear(); localStorage.setItem(SAVE_KEY, raw); }, JSON.stringify(oldBoss));
        await continueUI();
        assert.equal((await state()).hp, 100);
        assert.equal((await state()).battle, null);
        assert.deepEqual((await state()).inventory, oldBoss.inventory);
        assert.equal(await page.getByRole('button', { name: '迎戰守靈犬', exact: true }).count(), 0);
        await click('返回深淵長廊');
        await click('調查守衛遺骸');
        assert((await state()).inventory.some(i => i.id === 'old_royal_shield'));
        console.log('PASS old boss-complete V2 without HP retains victory and can acquire shield without a new battle');
        await fresh(); assert.equal((await state()).hp, 100);
        assert(!(await state()).completedEvents.includes('boss:guardian_hound:defeated'));
        assert.equal((await state()).inventory.length, 0);
        assert.deepEqual(errors, []);
        console.log('PASS real sword strategy wins in 3 turns / 12 HP lost, no killing-blow counterattack, stale input inert, key once / shield / no respawn / fresh reset');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
