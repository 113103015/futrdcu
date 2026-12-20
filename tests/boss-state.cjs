const { fight } = require('./combat-flow.cjs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');

const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
    const file = req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '');
    try {
        res.end(fs.readFileSync(path.join(root, file)));
    } catch {
        res.statusCode = 404;
        res.end('missing');
    }
});

(async () => {
    await new Promise(resolve => server.listen(3101, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({
            executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
            headless: true,
            args: ['--no-sandbox']
        });
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const settled = async () => {
            await page.waitForTimeout(350);
            await page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        };
        const click = async name => {
            await page.getByRole('button', { name, exact: true }).click();
            await settled();
        };
        const combat = () => page.getByRole('button', { name: '迎戰守靈犬', exact: true });
        const defeated = s => s.completedEvents.includes('boss:guardian_hound:defeated');
        const keyCount = s => s.inventory.filter(item => item.id === 'gate_key').length;
        const clearCorridor = async () => {
            assert.equal((await state()).currentNode, 'corridor');
            assert.equal(await combat().count(), 0);
            assert.match(await page.locator('#text-display').innerText(), /守靈犬已不復存在/);
            assert.equal(await page.locator('#scene-image').getAttribute('src'), './images/ch1_corridor_cleared.webp');
            assert.equal(await page.getByRole('button', { name: '返回賜福點', exact: true }).count(), 1);
        };
        const continueUI = async () => {
            await page.reload();
            await click('開始遊戲');
            await page.locator('#continue-btn').click();
            await page.waitForTimeout(1400);
            await page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        };

        await page.goto('http://127.0.0.1:3101/futrdcu/');
        await click('開始遊戲');
        await page.locator('#new-game-btn').click();
        await page.waitForTimeout(1400);
        await click('起身，走向微光');
        await click('走向深淵長廊');
        assert.equal(await combat().count(), 1);
        await click('迎戰守靈犬'); await fight(page, 'lose');
        assert.equal((await state()).currentNode, 'death');
        assert.equal(defeated(await state()), false);
        assert.equal(keyCount(await state()), 0);
        await click('於賜福處甦醒');
        await click('走向深淵長廊');
        assert.equal(await combat().count(), 1);
        console.log('PASS first encounter / failed combat / respawn / retry via UI');

        await click('驚慌退回賜福點');
        await click('調查旁邊的屍體');
        await click('背包');
        await click('武器 (1)');
        await page.locator('.equip-btn').click();
        await click('關閉背包');
        await click('走向深淵長廊');
        // Retain an actual callback to verify that old options cannot restart combat.
        await page.evaluate(() => {
            window.staleCombat = document.querySelector('#choices-container button').onclick;
        });
        const beforeWin = await state();
        await click('迎戰守靈犬'); await fight(page, 'win');
        const won = await state();
        assert.equal(won.currentNode, 'win');
        assert.equal(defeated(won), true);
        assert.equal(keyCount(won), 1);
        assert.equal(won.exploration, beforeWin.exploration + 15);
        const victorySave = await page.evaluate(() => localStorage.getItem(SAVE_KEY));
        console.log('PASS victory records event and awards one key / one exploration reward');

        await click('返回深淵長廊');
        await click('返回賜福點');
        await click('走向深淵長廊');
        await clearCorridor();
        assert.equal((await state()).exploration, won.exploration);
        await page.evaluate(() => { window.staleCombat(); });
        await settled();
        await clearCorridor();
        await page.evaluate(() => renderNode('win'));
        await settled();
        await clearCorridor();
        assert.equal(keyCount(await state()), 1);
        assert.equal((await state()).exploration, won.exploration);
        console.log('PASS return from grace / stale combat callback / duplicate victory route');

        await continueUI();
        await clearCorridor();
        assert.equal(defeated(await state()), true);
        assert.equal(keyCount(await state()), 1);
        await click('返回賜福點');
        await continueUI();
        await click('走向深淵長廊');
        await clearCorridor();
        console.log('PASS save / reload / continue from corridor and grace');

        // Simulate both historical V2 and unversioned saves, before the boss flag existed.
        for (const legacy of [false, true]) {
            for (const currentNode of ['grace_1', 'win']) {
                await page.evaluate(({ victorySave, legacy, currentNode }) => {
                    const old = JSON.parse(victorySave);
                    old.completedEvents = ['test:preserved'];
                    old.currentNode = currentNode;
                    // win alone also proves victory when no key is present in a historical save.
                    if (currentNode === 'win') old.inventory = old.inventory.filter(item => item.id !== 'gate_key');
                    if (legacy) {
                        delete old.saveVersion;
                        delete old.visitedNodes;
                        delete old.completedEvents;
                        delete old.lastGraceNode;
                    }
                    localStorage.clear();
                    localStorage.setItem(legacy ? LEGACY_SAVE_KEY : SAVE_KEY, JSON.stringify(old));
                }, { victorySave, legacy, currentNode });
                await continueUI();
                if (currentNode === 'grace_1') await click('走向深淵長廊');
                else await click('返回深淵長廊');
                await clearCorridor();
                const restored = await state();
                assert.equal(defeated(restored), true);
                assert.equal(restored.exploration, won.exploration);
                assert.equal(restored.power, won.power);
                assert.deepEqual(restored.equippedWeapon, won.equippedWeapon);
                assert.equal(keyCount(restored), currentNode === 'win' ? 0 : 1);
                if (!legacy) assert(restored.completedEvents.includes('test:preserved'));
            }
        }
        console.log('PASS historical V2 and unversioned victory saves infer flag without replaying rewards');

        // Legacy migration marks win visited even for unbeaten players: that is NOT victory evidence.
        await page.evaluate(() => {
            localStorage.clear();
            localStorage.setItem(LEGACY_SAVE_KEY, JSON.stringify({
                currentNode: 'grace_1', exploration: 30, power: 5,
                inventory: [], equippedWeapon: null
            }));
        });
        await continueUI();
        assert((await state()).visitedNodes.includes('win'));
        assert.equal(defeated(await state()), false);
        await click('走向深淵長廊');
        assert.equal(await combat().count(), 1);
        console.log('PASS legacy visitedNodes alone does not remove undefeated boss');

        // Restore a completed run, then explicitly choose a fresh journey using the UI.
        await page.evaluate(raw => { localStorage.clear(); localStorage.setItem(SAVE_KEY, raw); }, victorySave);
        await page.reload();
        await click('開始遊戲');
        await page.locator('#new-game-btn').click();
        await page.waitForTimeout(1400);
        assert.equal(defeated(await state()), false);
        assert.equal(keyCount(await state()), 0);
        await click('起身，走向微光');
        await click('走向深淵長廊');
        assert.equal(await combat().count(), 1);
        await click('驚慌退回賜福點');
        await click('調查旁邊的屍體');
        await click('背包');
        await click('武器 (1)');
        await page.locator('.equip-btn').click();
        await click('關閉背包');
        await click('走向深淵長廊');
        await click('迎戰守靈犬'); await fight(page, 'win');
        assert.equal(keyCount(await state()), 1);
        assert.equal(defeated(await state()), true);
        console.log('PASS new game resets boss and permits a fresh victory reward');
        assert.deepEqual(errors, []);
        console.log('PASS no browser JavaScript exceptions');
    } finally {
        if (browser) await browser.close();
        server.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
