const { captureArt } = require('./scene-art.cjs');
const { openStoryItems } = require('./inventory-flow.cjs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..'), url = 'http://127.0.0.1:3112/futrdcu/';
const server = http.createServer((req, res) => {
    try { res.end(fs.readFileSync(path.join(root, req.url === '/futrdcu/' ? 'index.html' : req.url.replace(/^\/futrdcu\//, '')))); }
    catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
    await new Promise(resolve => server.listen(3112, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        let page; const errors = [], mainSaves = [], branchSaves = [];
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const text = () => page.locator('#text-display').innerText();
        const dismiss = async () => { while (await page.locator('#tutorialModal').isVisible()) await page.locator('#tutorialModal button').click(); };
        const click = async label => {
            const scope = await page.locator('#inventory-modal').isVisible() ? page.locator('#inventory-modal') : page;
            await scope.getByRole('button', { name: label, exact: true }).click(); await page.waitForTimeout(380); await dismiss(); await captureArt(page);
        };
        const resume = async () => { await page.reload(); await click('開始遊戲'); await page.locator('#continue-btn').click(); await page.waitForTimeout(1400); await dismiss(); };
        const read = async name => { await openStoryItems(page); await page.locator('.item-name').filter({ hasText: name }).click(); };
        const resources = s => ({ hp: s.hp, power: s.power, exploration: s.exploration, equippedWeapon: s.equippedWeapon, lastGraceNode: s.lastGraceNode, inventory: s.inventory.filter(i => i.id !== 'last_oath_order') });
        const choiceFlags = s => s.completedEvents.filter(e => e.startsWith('chapter4:choice:'));
        const noLeaks = async () => {
            assert.doesNotMatch(await text(), /梅琳娜|先王不朽誓約|先王殘骸|先王造成詛咒/);
            assert.equal(await page.locator('#combat-panel').isVisible(), false);
            const s = await state();
            const expected = s.currentNode.startsWith('npc_loth') ? 'ch2_npc_loth.webp' : { war_memorial_hall: 'ch4_war_memorial_hall.webp', conquest_stele: 'ch4_war_memorial_hall.webp', guard_war_record: 'ch4_war_memorial_hall.webp', memory_city_fall: s.completedEvents.some(e=>e.startsWith('chapter4:choice:')) ? null : 'ch4_city_fall_narrow_gate.webp', memory_blackflame_bequest: 'ch4_broken_throne_queens.webp', memory_seal_awakening: 'ch4_last_seal_chamber.webp', final_throne_approach: s.completedEvents.includes('boss:black_flame_captain:defeated') ? null : 'ch5_captain_vaeltha.webp' }[s.currentNode];
            assert.equal(await page.locator('#scene-image').getAttribute('src'), expected ? './images/' + expected : null);
        };
        const openCorridor = async () => { await click('開啟通往「誓言迴廊」的封印門'); await click('走入誓言迴廊'); };
        const fightHound = async () => {
            for (let n = 0; n < 20 && await page.evaluate(() => !!gameState.battle); n++) {
                await page.locator('#combat-attack').click(); await page.waitForTimeout(300);
            }
            await page.waitForTimeout(380); await dismiss();
            assert.equal((await state()).currentNode, 'win');
        };
        // Both routes start with an empty browser context and use real controls all the way
        // through chapters 1-3 and both battles. No prerequisite/choice flags are injected.
        for (const branch of ['rescue', 'records']) {
            const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
            page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
            await page.goto(url); await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
            await click('檢查身上'); await click('將護符收好，走向微光'); await click('調查旁邊的屍體');
            await page.locator('#quick-weapon').click(); await page.locator('.equip-btn').click(); if (!process.env.FINAL_ENDINGS_TEST || branch !== 'records') await page.locator('.item-name').click(); await click('關閉背包');
            await click('走向深淵長廊'); await click('迎戰守靈犬'); await fightHound();
            await click('返回深淵長廊'); await click('調查守衛遺骸'); await click('返回賜福點');
            await click('嘗試推開長廊底部的青銅大門'); await click('走下石階，進入王族墓室');
            await click('調查燒毀的文書架'); await read('焦黑的王室密詔'); await click('關閉背包'); await click('返回王族墓室');
            await click('走向墓室深處的地底祭壇'); await click('與守誓騎士・洛斯交談');
            await click('詢問這座王城'); await click('繼續與洛斯交談'); await click('詢問封印門與下一段道路'); await click('繼續與洛斯交談'); await click('結束對話，返回祭壇');
            await openCorridor(); await click('調查雙王石壁'); await click('返回誓言迴廊'); await click('調查破碎神諭碑'); await click('返回誓言迴廊');
            await click('調查祭壇上的古老信物'); await read('褪金的誓約信物'); await click('關閉背包'); await click('返回誓言迴廊');
            await click('走向戰爭紀念廳的門扉');
            assert.equal(await page.getByRole('button', { name: '進入戰爭紀念廳', exact: true }).count(), 0);
            assert.match(await text(), /未能承受的火光/);
            await click('返回誓言迴廊'); await click('循著信物重訪石庭殘影'); await click('深入這段記憶');
            await click('追隨扭曲的火光'); await click('迎戰黃金軍先鋒');
            for (let n = 0; n < 5; n++) { await page.locator('#combat-attack').click(); await page.waitForTimeout(300); }
            assert.equal(await page.evaluate(() => memorySession.stage), 'won'); await click('返回現實');
            await click('走向戰爭紀念廳的門扉'); mainSaves.push(await state());
            assert((await state()).completedEvents.includes('memory:stone_court_battle:completed'));
            await click('進入戰爭紀念廳');
            assert.equal(await page.locator('#scene-title').innerText(), '戰爭紀念廳'); await noLeaks();
            const baseline = resources(await state());
            assert.equal(await page.getByRole('button', { name: '走向舊王座廳', exact: true }).count(), 0);
            await click('調查黃金律法的征服碑文'); assert.match(await text(), /背棄神意[\s\S]*神聖庇護/); await noLeaks();
            await click('返回紀念廳'); await click('調查守衛的私人戰爭記錄'); assert.match(await text(), /沒有兵刃的人[\s\S]*沒有勝軍的年月/);
            await click('返回紀念廳');
            // Observe the actual queued acquisition notice, not just a registered flag.
            await page.getByRole('button', { name: '前往禁衛軍文書室', exact: true }).click(); await page.waitForTimeout(380);
            assert.equal(await page.locator('#tutorial-title').innerText(), '獲得關鍵物品');
            assert.match(await page.locator('#tutorial-text').innerText(), /最後的守誓軍令/);
            assert.equal((await state()).inventory.filter(i => i.id === 'last_oath_order').length, 1);
            await dismiss();
            assert.equal(await page.getByRole('button', { name: '循著軍令重返最後一日', exact: true }).count(), 0);
            await read('最後的守誓軍令'); assert.match(await page.locator('.item-detail-memory').innerText(), /最後軍令的殘響/);
            assert.deepEqual(resources(await state()), baseline);
            await click('關閉背包'); await resume(); // Read but unfinished remains reachable.
            await read('最後的守誓軍令'); assert.equal(await page.locator('.item-detail-memory').count(), 0);
            await click('循著軍令重返最後一日'); assert.equal((await state()).currentNode, 'memory_city_fall');
            assert.match(await text(), /城牆[\s\S]*淡金灼傷[\s\S]*受傷/); await noLeaks();
            await click('暫離記憶，返回文書室');
            assert.match(await text(), /早已被你取走/); assert.equal(await page.locator('#tutorialModal').isVisible(), false);
            await click('循著軍令重返最後一日');
            await click(branch === 'rescue' ? '救援受傷的同袍' : '優先護送王族文書');
            assert.deepEqual(choiceFlags(await state()), [`chapter4:choice:${branch}`]);
            assert.equal(await page.evaluate(other => chooseCityFall(other), branch === 'rescue' ? 'records' : 'rescue'), false);
            assert.match(await text(), branch === 'rescue' ? /我記得你[\s\S]*核心卷束/ : /沒有回頭[\s\S]*更完整/);
            const selected = await state(); await resume(); assert.deepEqual(await state(), selected);
            await click('循側門進入王座廳'); assert.match(await text(), /瑪利喀斯已將她擊敗[\s\S]*瑪莉卡[\s\S]*石庭/); await noLeaks();
            await click('聽她們說完未盡的約定'); assert.match(await text(), /是我選了這條路[\s\S]*稀人[\s\S]*無上意志/); await noLeaks();
            assert.doesNotMatch(await text(), /主動攤開掌心|自願忘記/); // Later revelations have not appeared yet.
            await click('見證黑焰的託付'); assert.match(await text(), /主動攤開掌心[\s\S]*沒有伸手奪取[\s\S]*願她能自己決定/); await noLeaks();
            await click('抓住封存以前的最後片段'); assert.match(await text(), /宵眼女王麾下的王城守誓者[\s\S]*這是我的意思/); await noLeaks();
            assert.match(await text(), branch === 'rescue' ? /燒毀的副卷/ : /未落|下落/);
            await click('記起自己接受封印的時刻'); assert.match(await text(), /依你的請求[\s\S]*漫長歲月[\s\S]*自願忘記/);
            if (process.env.CITY_FALL_SCREENSHOT && branch === 'rescue') {
                await page.waitForTimeout(900); // Let the existing narrative fade finish before visual review.
                await page.screenshot({ path: process.env.CITY_FALL_SCREENSHOT, fullPage: true });
            }
            await page.getByRole('button', { name: '帶著見證返回現實', exact: true }).click(); await page.waitForTimeout(380);
            assert.equal(await page.locator('#tutorial-title').innerText(), '守誓之力・甦醒');
            assert.match(await page.locator('#tutorial-text').innerText(), /舊王城之盾 \+0 → \+1[\s\S]*30% → 45%/);
            assert.equal((await state()).currentNode, 'city_fall_return');
            assert.equal((await state()).completedEvents.filter(e => e === 'upgrade:royal_shield:memory_awakening').length, 1);
            // The only real-resource change on returning is the specified +0 → +1 shield awakening.
            baseline.inventory.find(i => i.id === 'old_royal_shield').upgradeLevel = 1;
            await dismiss();
            assert.deepEqual(resources(await state()), baseline); await noLeaks();
            assert.equal((await state()).completedEvents.filter(e => e === 'chapter4:memory:completed').length, 1);
            branchSaves.push(await state());
            await resume(); assert.deepEqual(resources(await state()), baseline);
            await click('走向舊王座廳'); assert.match(await text(), /最後一道盾列/); await noLeaks();
            assert.equal(await page.getByRole('button', { name: '接近黑焰禁衛長', exact: true }).count(), 1);
            for (const width of [1280, 1024, 390]) {
                await page.setViewportSize({ width, height: 900 });
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
                assert.equal(await page.locator('.choice-btn').evaluateAll(bs => bs.every(b => b.scrollWidth <= b.clientWidth + 1)), true);
            }
            await page.setViewportSize({ width: 1280, height: 900 });
            await click('返回紀念廳'); await click('循著軍令重返最後一日');
            assert.equal(await page.getByRole('button', { name: '救援受傷的同袍', exact: true }).count(), 0);
            assert.equal(await page.getByRole('button', { name: '優先護送王族文書', exact: true }).count(), 0);
            await click('回看那個已作出的抉擇'); await click('循側門進入王座廳'); await click('聽她們說完未盡的約定');
            await click('見證黑焰的託付'); await click('抓住封存以前的最後片段'); await click('記起自己接受封印的時刻'); await click('帶著見證返回現實');
            assert.deepEqual(resources(await state()), baseline); assert.deepEqual(choiceFlags(await state()), [`chapter4:choice:${branch}`]);
            assert.equal((await state()).inventory.filter(i => i.id === 'last_oath_order').length, 1);
            assert.equal((await state()).completedEvents.filter(e => e === 'chapter4:memory:completed').length, 1);
            await click('返回地底祭壇，向洛斯求證'); await click('與守誓騎士・洛斯交談'); await click('我想起了王座廳的最後一日。');
            assert.match(await text(), /我的同袍[\s\S]*我親手刻[\s\S]*舊王座廳/); await noLeaks();
            assert.match(await text(), branch === 'rescue' ? /被你救出的人/ : /完整的附頁/);
            await click('返回地底祭壇'); assert.equal((await state()).hp, 100);
            assert.equal((await state()).inventory.find(i => i.id === 'crimson_flask').quantity, 3);
            const atGrace = await state(); await resume(); assert.deepEqual(await state(), atGrace);
            assert.equal(await page.evaluate(() => Object.values(storyTree).every(n => n.choices.every(c => !c.nextId || Object.hasOwn(storyTree, c.nextId)))), true);
            console.log(`PASS ${branch}: complete new-game UI playthrough of chapters 1-4, hound and vanguard battles, branch persistence, queens / identity / seal reveals, no secret-name leak, repeat / Loth / safe ending / grace / layout`);
            if (process.env.FINAL_ENDINGS_TEST) await require('./final-chapter.cjs').completeEnding(page, branch);
            await context.close();
        }
        // Compatibility and adversarial entry fixtures derived from real played progress.
        const context = await browser.newContext(); page = await context.newPage(); page.on('pageerror', e => errors.push(e.message)); await page.goto(url);
        const install = async s => {
            await page.evaluate(raw => { localStorage.clear(); localStorage.setItem(SAVE_KEY, raw); localStorage.setItem(LEGACY_BACKUP_KEY, 'original-backup'); localStorage.setItem(PRE_COMBAT_BACKUP_KEY, 'original-combat-backup'); }, JSON.stringify(s));
            await resume();
        };
        const old = mainSaves[0]; old.hp = 41; old.inventory.find(i => i.id === 'crimson_flask').quantity = 1;
        await install(old); assert.deepEqual(await state(), old);
        await click('進入戰爭紀念廳'); await click('前往禁衛軍文書室'); await read('最後的守誓軍令'); await click('循著軍令重返最後一日');
        const noChoice = await state();
        for (const target of ['memory_fall_aftermath', 'memory_broken_throne', 'memory_blackflame_bequest', 'memory_last_seal', 'memory_seal_awakening', 'city_fall_return', 'final_throne_approach', 'npc_loth_city_fall']) {
            await page.evaluate(id => renderNode(id), target); await page.waitForTimeout(380);
            assert.equal((await state()).currentNode, 'oath_corridor'); assert.deepEqual(resources(await state()), resources(old));
        }
        await install(noChoice);
        const beforeChoice = await state();
        assert.equal(await page.evaluate(() => {
            const original = Storage.prototype.setItem;
            Storage.prototype.setItem = function(key, value) {
                if (key === SAVE_KEY) throw new Error('test: storage full');
                return original.call(this, key, value);
            };
            try { return chooseCityFall('rescue'); }
            finally { Storage.prototype.setItem = original; }
        }), false);
        assert.deepEqual(await state(), beforeChoice);
        assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem(SAVE_KEY))), beforeChoice);
        await click('救援受傷的同袍');
        const good = await state();
        assert.equal(await page.evaluate(s => isValidSave({ ...s, completedEvents: [...s.completedEvents, CITY_FALL_RECORDS] }), good), false);
        assert.equal(await page.evaluate(s => {
            const original = localStorage.getItem(SAVE_KEY);
            const invalid = JSON.stringify({ ...s, completedEvents: [...s.completedEvents, CITY_FALL_RECORDS] });
            try {
                localStorage.setItem(SAVE_KEY, invalid);
                return readSave() === null && localStorage.getItem(SAVE_KEY) === invalid;
            } finally { localStorage.setItem(SAVE_KEY, original); }
        }, good), true);
        // Existing acquired/read order and no acquisition flag: owner recognition must retain its object.
        good.currentNode = 'royal_guard_archive'; good.completedEvents = good.completedEvents.filter(e => e !== 'item:last_oath_order:acquired');
        await install(good); assert.equal((await state()).inventory.filter(i => i.id === 'last_oath_order').length, 1);
        assert.equal(await page.locator('#tutorialModal').isVisible(), false);
        const retained = (await state()).inventory.find(i => i.id === 'last_oath_order');
        await read('最後的守誓軍令'); await click('關閉背包'); assert.deepEqual((await state()).inventory.find(i => i.id === 'last_oath_order'), retained);
        assert.deepEqual(await page.evaluate(() => [localStorage.getItem(LEGACY_BACKUP_KEY), localStorage.getItem(PRE_COMBAT_BACKUP_KEY)]), ['original-backup', 'original-combat-backup']);
        for (const absent of ['memory:stone_court_battle:completed', 'chapter3:oracle:examined', 'chapter3:mural:examined', 'memory:faded_oath_token']) {
            const locked = JSON.parse(JSON.stringify(old)); locked.completedEvents = locked.completedEvents.filter(e => e !== absent);
            locked.currentNode = 'war_memorial_hall'; await install(locked);
            assert(['war_memorial_gate', 'oath_corridor'].includes((await state()).currentNode));
            assert.deepEqual(resources(await state()), resources(old));
            assert.equal(await page.evaluate(() => beginCityFallMemory()), false);
        }
        await install(branchSaves[0]);
        await page.reload(); await click('開始遊戲'); await page.locator('#new-game-btn').click(); await page.waitForTimeout(1400);
        assert.equal((await state()).inventory.length, 0);
        assert(!(await state()).completedEvents.some(e => e.startsWith('chapter4:') || e.includes('last_oath_order')));
        assert.deepEqual(errors, []);
        console.log('PASS old pre-chapter V2 retains all real resources / backups, illegal stage jumps blocked, owned order recognizes once, contradictory branch save rejected, incomplete prerequisite saves redirected safely, new game resets');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
