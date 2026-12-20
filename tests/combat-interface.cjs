const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const { fight } = require('./combat-flow.cjs');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
    try { res.end(fs.readFileSync(path.join(root, req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '')))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(3106, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = []; page.on('pageerror', e => errors.push(e.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const dismiss = () => page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        const click = async name => { await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(350); await dismiss(); };
        const act = async action => { await page.locator('#combat-' + action).click(); await page.waitForTimeout(300); };
        const fresh = async () => { await page.reload(); await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400); };
        const continueUI = async () => { await page.reload(); await click('開始遊戲'); await page.locator('#continue-btn').click(); await page.waitForTimeout(1400); await dismiss(); };
        const fixture = (hp, phase, quantity = 3) => page.evaluate(({ hp, phase, quantity }) => {
            gameState.hp = hp; gameState.battle.enemyPhase = phase;
            gameState.inventory.find(i => i.id === CRIMSON_FLASK.id).quantity = quantity;
            combat.locked = false; updatePowerDisplay();
        }, { hp, phase, quantity });
        await page.goto('http://127.0.0.1:3106/futrdcu/');
        await fresh(); await click('起身，走向微光'); await click('走向深淵長廊');
        const story = await page.locator('#scene-heading').boundingBox();
        const imageSource = await page.locator('#scene-image').getAttribute('src');
        await click('迎戰守靈犬');
        assert.equal(await page.locator('#text-display').isVisible(), false);
        assert.equal(await page.locator('#choices-container').isVisible(), false);
        assert.equal(await page.getByRole('button', { name: '驚慌退回賜福點', exact: true }).count(), 0);
        const panel = await page.locator('#combat-panel').boundingBox();
        const image = await page.locator('#image-container').boundingBox();
        assert(panel.y <= story.y && image && panel.y >= image.y + image.height); // Same story area, with compact combat art above it.
        assert.equal(await page.locator('#scene-image').getAttribute('src'), imageSource);
        assert.match(await page.locator('#combat-turn').innerText(), /第 1 回合.*請選擇行動/);
        assert.equal(await page.locator('#combat-log').isVisible(), false);
        assert.equal(await page.locator('#combat-log .turn-card').count(), 0);
        assert.match(await page.locator('#last-turn-summary').innerText(), /尚未行動/);
        const colors = await page.evaluate(() => [getComputedStyle(document.getElementById('player-health')).accentColor, getComputedStyle(document.getElementById('enemy-health')).accentColor]);
        assert.deepEqual(colors, ['rgb(81, 137, 99)', 'rgb(168, 70, 70)']);
        await page.locator('#combat-attack').evaluate(button => { const callback = button.onclick; callback(); callback(); callback(); });
        assert.equal(await page.locator('#combat-attack').isDisabled(), true);
        assert.match(await page.locator('#combat-turn').innerText(), /第 1 回合.*結算中/);
        assert.equal((await state()).hp, 88);
        assert.equal(await page.locator('#enemy-health').evaluate(p => p.value), 67);
        await page.waitForTimeout(300);
        assert.match(await page.locator('#combat-turn').innerText(), /第 2 回合.*請選擇行動/);
        assert.match(await page.locator('#last-turn-summary').innerText(), /第 1 回合[\s\S]*玩家：普通攻擊造成 13 傷害[\s\S]*敵人：守靈犬普通攻擊造成 12 傷害/);
        const ratios = await page.evaluate(() => ['player-health', 'enemy-health'].map(id => { const p = document.getElementById(id); return p.value / p.max; }));
        assert.deepEqual(ratios, [0.88, 67 / 80]);
        if (process.env.COMBAT_UI_SCREENSHOT) {
            await page.mouse.move(0, 0); await page.waitForTimeout(900);
            await page.screenshot({ path: process.env.COMBAT_UI_SCREENSHOT, fullPage: true });
        }
        console.log('PASS combat replaces story in same position, keeps image, green / red HP and ratios, turn prompt and click lock, initial text is not turn 1');

        await click('查看完整戰鬥紀錄');
        assert.equal(await page.locator('#combat-log').isVisible(), true);
        const beforeRerender = await state();
        await page.evaluate(() => updatePowerDisplay());
        assert.deepEqual(await state(), beforeRerender);
        assert.equal(await page.locator('#combat-log').isVisible(), true);
        await act('defend');
        assert.equal(await page.locator('#combat-log').isVisible(), true);
        assert.match(await page.locator('#last-turn-summary').innerText(), /減少 0 傷害[\s\S]*蓄力/);
        assert.equal(await page.locator('#enemy-intent').evaluate(e => e.classList.contains('heavy-warning')), true);
        await act('defend');
        assert.match(await page.locator('#last-turn-summary').innerText(), /減少 4 傷害[\s\S]*蓄力重擊.*26 傷害/);
        await fixture(65, 1, 3); await act('heal');
        const notice = await page.locator('#combat-notice').innerText();
        assert.equal(notice, '已使用緋紅藥瓶，恢復 35 HP（65 → 100），剩餘 2 瓶。');
        assert.match(await page.locator('#last-turn-summary').innerText(), /玩家：已使用緋紅藥瓶[\s\S]*敵人：.*蓄力/);
        await fixture(90, 0, 3); await act('heal');
        assert.match(await page.locator('#combat-notice').innerText(), /恢復 10 HP（90 → 100），剩餘 2 瓶/);
        assert.equal((await state()).hp, 88); // The notice reports healing before the unchanged enemy hit.
        await fixture(100, 0, 2);
        const full = await state(); const turn = await page.evaluate(() => combat.turnNumber);
        await act('heal');
        assert.equal(await page.locator('#combat-notice').innerText(), '生命值已滿，無須使用藥瓶');
        assert.deepEqual(await state(), full); assert.equal(await page.evaluate(() => combat.turnNumber), turn);
        await fixture(60, 0, 0); const empty = await state();
        assert.equal(await page.locator('#combat-heal').isDisabled(), true);
        assert.equal(await page.evaluate(() => performCombatAction('heal')), false);
        assert.equal(await page.locator('#combat-notice').innerText(), '緋紅藥瓶已耗盡，請返回賜福補充');
        assert.deepEqual(await state(), empty);
        await page.evaluate(() => { combat.turns = []; combat.turnNumber = 1; });
        for (let i = 0; i < 12; i++) { await fixture(100, 0); await act('defend'); }
        assert.equal(await page.locator('#combat-log .turn-card').count(), 10);
        assert.match(await page.locator('#combat-log .turn-card').first().innerText(), /第 3 回合/);
        assert.match(await page.locator('#last-turn-summary').innerText(), /第 12 回合/);
        assert.equal(await page.locator('#combat-log').isVisible(), true);
        await click('收起完整紀錄'); assert.equal(await page.locator('#combat-log').isVisible(), false);
        console.log('PASS player / enemy turn groups, persistent expand / collapse, last 10 turns, heavy warning and exact heal / invalid-use notices');

        for (const width of [1440, 1280, 1024, 390]) {
            await page.setViewportSize({ width, height: 900 });
            assert.equal(await page.evaluate(() => {
                const battle = document.getElementById('combat-panel').getBoundingClientRect();
                const side = document.querySelector('.quick-equipment').getBoundingClientRect();
                const overlaps = battle.left < side.right && battle.right > side.left && battle.top < side.bottom && battle.bottom > side.top;
                return !overlaps && document.documentElement.scrollWidth <= innerWidth;
            }), true);
        }
        await page.setViewportSize({ width: 1280, height: 900 });
        await fight(page, 'lose'); await page.waitForTimeout(350);
        assert.equal((await state()).currentNode, 'death');
        assert.equal(await page.locator('.battle-result-title').innerText(), 'YOU DIED');
        assert.equal(await page.locator('#text-display').isVisible(), true);
        assert.equal(await page.locator('#combat-panel').isVisible(), false);
        const dead = await state(); await continueUI(); assert.deepEqual(await state(), dead);
        assert.match(await page.locator('#text-display').innerText(), /你已死亡，將返回最後的賜福/);
        await click('於賜福處甦醒'); assert.equal((await state()).hp, 100);
        await click('調查旁邊的屍體'); await page.locator('#quick-weapon').click(); await page.locator('.equip-btn').click(); await click('關閉背包');
        await click('走向深淵長廊'); await click('迎戰守靈犬'); await fight(page); await page.waitForTimeout(350);
        assert.equal((await state()).currentNode, 'win');
        assert.match(await page.locator('.battle-result-title').innerText(), /勝利.*守靈犬已被擊敗/);
        assert.match(await page.locator('#text-display').innerText(), /地下室鑰匙已取得/);
        assert.equal(await page.locator('#text-display').isVisible(), true);
        assert.equal(await page.locator('#combat-panel').isVisible(), false);
        const won = await state(); await continueUI();
        assert.deepEqual(await state(), won); // Result survives reload without granting the key again.
        assert.equal((await state()).inventory.filter(i => i.id === 'gate_key').length, 1);
        await click('返回深淵長廊');
        assert.equal(await page.locator('#text-display').isVisible(), true);
        assert.equal(await page.locator('#choices-container').isVisible(), true);
        assert.equal(await page.getByRole('button', { name: '迎戰守靈犬', exact: true }).count(), 0);
        assert.equal(await page.getByRole('button', { name: '調查守衛遺骸', exact: true }).count(), 1);
        assert.deepEqual(errors, []);
        console.log('PASS desktop / narrow layout, explicit death and victory results survive reload, continue restores story, reward remains once');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
