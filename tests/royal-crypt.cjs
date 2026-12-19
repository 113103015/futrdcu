const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const { fight } = require('./combat-flow.cjs');

const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
    const cleanUrl = decodeURI(req.url.replace(/^\/futrdcu/, '')).split('?')[0];
    const file = cleanUrl === '/' || cleanUrl === '' ? 'index.html' : cleanUrl.replace(/^\//, '');
    try {
        res.end(fs.readFileSync(path.join(root, file)));
    } catch {
        res.statusCode = 404;
        res.end('missing');
    }
});

(async () => {
    await new Promise(resolve => server.listen(3107, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({
            executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
            headless: true,
            args: ['--no-sandbox']
        });
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = [];
        page.on('pageerror', err => errors.push(err.message));

        const url = 'http://127.0.0.1:3107/futrdcu/';
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const closeTutorials = () => page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
        const clickChoice = async (text) => {
            await page.locator('#choices-container button.choice-btn', { hasText: text }).click();
            await page.waitForTimeout(380);
            await closeTutorials();
        };

        await page.goto(url);
        await page.locator('#titlePanel button').click();
        await page.locator('#new-game-btn').click();
        await page.waitForTimeout(1200);
        await closeTutorials();

        // 1. Progress from start to bronze gate (including pendant, grace_1, sword, hound combat, shield)
        await clickChoice('檢查身上');
        await clickChoice('將護符收好，走向微光');
        await clickChoice('調查旁邊的屍體');

        // Equip rusted sword and read memories once
        await page.locator('#inventory-btn').click();
        await page.locator('.category-btn', { hasText: '武器' }).click();
        await page.locator('.equip-btn').click();
        await page.locator('.modal-close-btn').click();

        await clickChoice('走向深淵長廊');
        await clickChoice('迎戰守靈犬');
        await fight(page, 'win');
        await page.waitForTimeout(380);
        await closeTutorials();
        assert.equal((await state()).currentNode, 'win');

        await clickChoice('返回深淵長廊');
        await clickChoice('調查守衛遺骸');
        await clickChoice('返回賜福點');

        // 2. Open bronze gate -> enter royal_crypt (not restart)
        await clickChoice('嘗試推開長廊底部的青銅大門');
        assert.equal((await state()).currentNode, 'open_gate');
        const beforeCryptExp = (await state()).exploration;
        await clickChoice('走下石階，進入王族墓室');
        assert.equal((await state()).currentNode, 'royal_crypt');
        assert.equal((await state()).exploration, beforeCryptExp + 5);

        // 3. Investigate stele & burned archive -> acquire royal_edict once
        await clickChoice('調查被塗改的王族碑文');
        assert.equal((await state()).currentNode, 'crypt_inscription');
        await clickChoice('返回王族墓室');

        await clickChoice('調查燒毀的文書架');
        assert.equal((await state()).currentNode, 'crypt_archive');
        assert.equal((await state()).inventory.filter(i => i.id === 'royal_edict').length, 1);
        await clickChoice('返回王族墓室');

        // Re-visiting archive does not duplicate royal_edict
        await clickChoice('調查燒毀的文書架');
        assert.equal((await state()).inventory.filter(i => i.id === 'royal_edict').length, 1);
        await clickChoice('返回王族墓室');

        // 4. Read royal_edict memory in 3-layer inventory -> one-time +5 exploration
        const expBeforeMemory = (await state()).exploration;
        await page.locator('#inventory-btn').click();
        await page.locator('.category-btn', { hasText: '重要劇情道具' }).click();
        await page.locator('.item-name', { hasText: '焦黑的王室密詔' }).click();
        assert.equal((await state()).exploration, expBeforeMemory + 5);
        await page.locator('#inventory-modal .back-btn').click();
        await page.locator('.item-name', { hasText: '焦黑的王室密詔' }).click();
        assert.equal((await state()).exploration, expBeforeMemory + 5);
        await page.locator('.modal-close-btn').click();

        // 5. Enter grace_2 -> restores HP, refills flasks to 3, sets lastGraceNode, no duplicate tutorial
        await page.evaluate(() => {
            gameState.hp = 40;
            const flask = gameState.inventory.find(i => i.id === 'crimson_flask');
            if (flask) flask.quantity = 1;
        });
        await clickChoice('走向墓室深處的地底祭壇');
        const grace2State = await state();
        assert.equal(grace2State.currentNode, 'grace_2');
        assert.equal(grace2State.lastGraceNode, 'grace_2');
        assert.equal(grace2State.hp, 100);
        assert.equal(grace2State.inventory.find(i => i.id === 'crimson_flask').quantity, 3);
        const tutorialActive = await page.evaluate(() => tutorialVisible);
        assert.equal(tutorialActive, false);

        // Sealed door should be locked before getting royal_seal
        const lockedDoorText = await page.locator('#choices-container button.choice-btn', { hasText: '誓言迴廊' }).textContent();
        assert.match(lockedDoorText, /缺少關鍵道具：斷裂的王室印記/);

        // 6 & 7 & 8. NPC Loth dialogue, conditional choices, and one-time royal_seal
        await clickChoice('與守誓騎士・洛斯交談');
        assert.equal((await state()).currentNode, 'npc_loth');
        // Asking seal before lore should not grant royal_seal yet
        await clickChoice('詢問封印門與下一段道路');
        assert.equal((await state()).inventory.some(i => i.id === 'royal_seal'), false);
        await clickChoice('繼續與洛斯交談');

        await clickChoice('詢問這座王城');
        await clickChoice('繼續與洛斯交談');
        await clickChoice('出示褪色的護符');
        await clickChoice('繼續與洛斯交談');
        await clickChoice('提起密詔中兩族交好的記載');
        await clickChoice('繼續與洛斯交談');

        await clickChoice('詢問封印門與下一段道路');
        assert.equal((await state()).inventory.filter(i => i.id === 'royal_seal').length, 1);
        await clickChoice('繼續與洛斯交談');
        // Re-asking seal does not duplicate
        await clickChoice('詢問封印門與下一段道路');
        assert.equal((await state()).inventory.filter(i => i.id === 'royal_seal').length, 1);
        await clickChoice('繼續與洛斯交談');
        await clickChoice('結束對話，返回祭壇');
        assert.equal((await state()).currentNode, 'grace_2');

        // Verify royal_seal is viewable in inventory
        await page.locator('#inventory-btn').click();
        await page.locator('.category-btn', { hasText: '重要劇情道具' }).click();
        await page.locator('.item-name', { hasText: '斷裂的王室印記' }).click();
        const sealDetail = await page.locator('.item-detail-name').textContent();
        assert.equal(sealDetail, '斷裂的王室印記');
        await page.locator('.modal-close-btn').click();

        // 9. Open sealed door preview & return cleanly; also test crypt <-> grace_2 round-trip
        await clickChoice('開啟通往「誓言迴廊」的封印門');
        assert.equal((await state()).currentNode, 'oath_corridor_door');
        await clickChoice('返回地底祭壇');
        assert.equal((await state()).currentNode, 'grace_2');
        await clickChoice('返回王族墓室');
        assert.equal((await state()).currentNode, 'royal_crypt');
        await clickChoice('走向墓室深處的地底祭壇');
        assert.equal((await state()).currentNode, 'grace_2');

        // 10. Reload preserves state, and old V2 save at open_gate can continue into royal_crypt
        await page.reload();
        await page.locator('#titlePanel button').click();
        await page.locator('#continue-btn').click();
        await page.waitForTimeout(1200);
        await closeTutorials();
        const reloaded = await state();
        assert.equal(reloaded.currentNode, 'grace_2');
        assert.equal(reloaded.lastGraceNode, 'grace_2');
        assert.equal(reloaded.inventory.some(i => i.id === 'royal_seal'), true);
        assert.equal(reloaded.inventory.some(i => i.id === 'royal_edict'), true);

        // Old V2 save at open_gate compatibility check
        await page.evaluate(() => {
            const oldV2 = {
                hp: 90,
                battle: null,
                saveVersion: 2,
                lastGraceNode: 'grace_1',
                visitedNodes: ['start', 'grace_1', 'corridor', 'win', 'open_gate'],
                completedEvents: ['boss:guardian_hound:defeated', 'item:old_royal_shield:acquired'],
                currentNode: 'open_gate',
                exploration: 50,
                power: 5,
                equippedWeapon: null,
                inventory: [
                    { id: 'gate_key', name: '地下室鑰匙', desc: 'k', isWeapon: false, isUnread: false },
                    { id: 'old_royal_shield', name: '舊王城之盾', desc: 's', isWeapon: false, isShield: true, isUnread: false, upgradeLevel: 0 },
                    { id: 'crimson_flask', name: '緋紅藥瓶', desc: 'f', isWeapon: false, isConsumable: true, isUnread: false, quantity: 2 }
                ],
                hasSeenRelicTutorial: true,
                hasSeenWeaponTutorial: true,
                hasSeenGraceTutorial: true
            };
            localStorage.setItem('eldenRingGameSaveV2', JSON.stringify(oldV2));
        });
        await page.reload();
        await page.locator('#titlePanel button').click();
        await page.locator('#continue-btn').click();
        await page.waitForTimeout(1200);
        await closeTutorials();
        assert.equal((await state()).currentNode, 'open_gate');
        await clickChoice('走下石階，進入王族墓室');
        assert.equal((await state()).currentNode, 'royal_crypt');
        assert.equal((await state()).inventory.some(i => i.id === 'old_royal_shield'), true);

        assert.deepEqual(errors, []);
        console.log('ALL ROYAL CRYPT TESTS PASSED');
    } finally {
        if (browser) await browser.close();
        server.close();
    }
})();
