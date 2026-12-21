const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { fight } = require('./combat-flow.cjs');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const art = {
    title: 'title_castle.webp', hall: 'ch1_awakening_hall.webp', hound: 'ch1_guardian_hound.webp',
    cleared: 'ch1_corridor_cleared.webp', gate: 'ch2_bronze_gate.webp', crypt: 'ch2_royal_crypt.webp',
    sword: 'ch1_fallen_guard_sword.webp', altar: 'ch2_underground_altar.webp', loth: 'ch2_npc_loth.webp',
    corridor: 'ch3_oath_corridor.webp', peace: 'ch3_stone_court_peace.webp', burning: 'ch3_stone_court_burning.webp',
    memorialGate: 'ch3_war_memorial_gate.webp', narrowGate: 'ch4_city_fall_narrow_gate.webp', bequest: 'ch4_broken_throne_queens.webp',
    memorial: 'ch4_war_memorial_hall.webp', seal: 'ch4_last_seal_chamber.webp', captain: 'ch5_captain_vaeltha.webp', reliquary: 'ch5_queen_reliquary.webp',
    keeper: 'ending_keeper.webp', messenger: 'ending_messenger.webp'
};
const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/futrdcu\//, '') || 'index.html';
    try {
        res.setHeader('Content-Type', name.endsWith('.webp') ? 'image/webp' : name.endsWith('.jpg') ? 'image/jpeg' : 'text/html; charset=utf-8');
        res.end(fs.readFileSync(path.join(root, name)));
    } catch { res.statusCode = 404; res.end('missing'); }
});
async function run() {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        const url = `http://127.0.0.1:${server.address().port}/futrdcu/`;
        const errors = [], badImages = [], requested = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('request', r => { if (r.url().includes('/images/')) requested.push(new URL(r.url()).pathname.split('/').at(-1)); });
        page.on('response', r => { if (r.status() >= 400 && r.request().resourceType() === 'image') badImages.push(r.url()); });
        page.on('requestfailed', r => { if (r.resourceType() === 'image') badImages.push(r.url()); });
        const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const dismiss = async () => { while (await page.evaluate(() => tutorialVisible)) await page.locator('#tutorialModal button').click(); };
        const click = async name => { await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(380); await dismiss(); };
        const picture = async name => {
            await page.waitForFunction(name => {
                const img = document.getElementById('scene-image');
                return img.getAttribute('src') === './images/' + name && img.complete && img.naturalWidth > 0 && document.getElementById('image-container').classList.contains('visible');
            }, name);
            const details = await page.locator('#scene-image').evaluate(img => ({
                alt: img.alt, width: img.naturalWidth, height: img.naturalHeight,
                ratio: img.getBoundingClientRect().width / img.getBoundingClientRect().height,
                fit: getComputedStyle(img).objectFit
            }));
            assert(details.alt.length > 8); assert.equal(details.fit, 'contain');
            assert.equal(details.width, name === 'grace.jpg' ? 1200 : 1536);
            assert.equal(details.height, name === 'grace.jpg' ? 1200 : 864);
            assert(Math.abs(details.ratio - details.width / details.height) < .01);
            assert.equal(await page.locator('#scene-image').evaluate(img => { const box=img.getBoundingClientRect(); return box.left>=0 && box.right<=innerWidth && document.documentElement.scrollWidth<=innerWidth; }), true);
        };
        const absent = async () => {
            assert.equal(await page.locator('#image-container').isVisible(), false);
            assert.equal(await page.locator('#scene-image').getAttribute('src'), null);
        };
        const shot = async name => {
            if (!process.env.SCENE_ART_SCREENSHOT_DIR) return;
            fs.mkdirSync(process.env.SCENE_ART_SCREENSHOT_DIR, { recursive: true });
            await page.waitForFunction(() => !document.getElementById('toast').classList.contains('visible'));
            await page.mouse.move(0, 0); await page.waitForTimeout(850);
            await page.screenshot({ path: path.join(process.env.SCENE_ART_SCREENSHOT_DIR, name + '.png'), fullPage: true });
        };
        const resume = async () => { await page.reload(); await click('開始遊戲'); await click('繼續旅程'); await page.waitForTimeout(1100); await dismiss(); };
        await page.goto(url); await page.waitForFunction(() => performance.getEntriesByType('resource').some(r => r.name.endsWith('/images/title_castle.webp')));
        assert.deepEqual([...new Set(requested)], [art.title]); // No eager loading of scene art or source backups.
        const background = await page.locator('#introScreen').evaluate(e => getComputedStyle(e).backgroundImage);
        assert(background.includes(art.title) && background.includes('linear-gradient'));
        await shot('title'); await click('開始遊戲');
        assert.match(await page.locator('#homeStory').innerText(), /王朝已然覆滅，誓言卻未曾消亡/);
        assert.equal(await page.locator('#continue-btn').isDisabled(), true); await shot('home');
        await click('玩法介紹');
        assert((await page.locator('#instructions-dialog').evaluate(e => getComputedStyle(e).backgroundImage)).includes(art.title));
        await page.keyboard.press('Escape');
        for (const size of [{width:1440,height:900},{width:1280,height:720},{width:1024,height:768}]) {
            await page.setViewportSize(size);
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
            for (const id of ['new-game-btn','continue-btn','prologue-btn','instructions-btn']) {
                await page.locator('#' + id).scrollIntoViewIfNeeded();
                assert.equal(await page.locator('#' + id).evaluate(e => { const b=e.getBoundingClientRect();return b.left>=0 && b.right<=innerWidth && b.top>=0 && b.bottom<=innerHeight; }), true);
            }
        }
        await page.setViewportSize({width:1440,height:900});
        await click('開始新旅程'); await page.waitForTimeout(1100); await picture(art.hall);
        const order = await page.evaluate(() => {
            const bottom = id => document.getElementById(id).getBoundingClientRect().bottom;
            const top = id => document.getElementById(id).getBoundingClientRect().top;
            return bottom('image-container') <= top('scene-heading') && bottom('scene-heading') <= top('text-display');
        });
        assert(order); await shot('awakening');
        await click('檢查身上'); await picture(art.hall);
        await click('將護符收好，走向微光'); await picture('grace.jpg');
        assert.equal(await page.getByRole('button', {name:/嘗試推開長廊底部的青銅大門/}).isDisabled(), true);
        assert(!requested.includes(art.gate)); // Closed gate is never previewed by its locked option.
        await click('調查旁邊的屍體'); await picture(art.sword);
        const swordSave = await state(); await resume(); await absent(); assert.deepEqual(await state(), swordSave);
        await page.locator('#quick-weapon').click(); await page.locator('.equip-btn').click(); await click('關閉背包');
        await click('走向深淵長廊'); await picture(art.hound); await shot('hound-before');
        await click('迎戰守靈犬'); await picture(art.hound);
        for (const size of [{width:1440,height:900},{width:1280,height:720},{width:1024,height:768}]) {
            await page.setViewportSize(size); await page.evaluate(() => scrollTo(0, 0));
            assert.equal(await page.locator('.combat-actions').evaluate(e => {
                const b=e.getBoundingClientRect(); return b.top>=0 && b.bottom<=innerHeight && b.right<=innerWidth;
            }), true, `combat controls outside viewport ${size.width}x${size.height}`);
            assert.equal(await page.locator('#choices-container').isVisible(), false);
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth),true);
        }
        await page.setViewportSize({width:1440,height:900}); await shot('hound-combat');
        await fight(page); await page.waitForTimeout(380); await dismiss();
        assert.equal((await state()).currentNode, 'win'); await picture(art.cleared); await shot('hound-victory');
        assert.equal((await state()).inventory.filter(i=>i.id==='gate_key').length, 1);
        await click('返回深淵長廊'); await picture(art.cleared); await shot('hound-after');
        await click('調查守衛遺骸'); await picture(art.cleared);
        assert.equal((await state()).inventory.filter(i=>i.id==='old_royal_shield').length,1);
        await click('返回賜福點'); await picture('grace.jpg');
        await click('走向深淵長廊'); await picture(art.cleared);
        const won = await state(); await resume(); await picture(art.cleared); assert.deepEqual(await state(),won);
        // Old completed V2 fixture: same existing progress, no new image/save fields.
        const old = {...won, currentNode:'corridor'};
        await page.evaluate(s=>localStorage.setItem(SAVE_KEY,JSON.stringify(s)),old);
        await resume(); await picture(art.cleared); assert.deepEqual(await state(),old);
        await click('返回賜福點'); await click('嘗試推開長廊底部的青銅大門'); await picture(art.gate); await shot('bronze-gate');
        await click('走下石階，進入王族墓室'); await picture(art.crypt); await shot('royal-crypt');
        const cryptRequests=requested.filter(n=>n===art.crypt).length;
        await click('調查被塗改的王族碑文'); await picture(art.crypt);
        await click('返回王族墓室'); await click('調查燒毀的文書架'); await picture(art.crypt);
        assert.equal(requested.filter(n=>n===art.crypt).length,cryptRequests,'shared crypt art should not reload');
        await click('返回王族墓室'); await click('走向墓室深處的地底祭壇'); await picture(art.altar);
        await click('與守誓騎士・洛斯交談'); await picture(art.loth);
        await narrativeTransitions(page, { state, dismiss, click, picture, absent, resume, shot });
        // A late response from a previous scene cannot resurrect its art at a text-only node.
        const before=await state();
        await page.evaluate(() => {
            displaySceneImage('./images/ch2_royal_crypt.webp');
            const late=document.getElementById('scene-image').onload;
            displaySceneImage(null); if(late) late();
        });
        await absent(); assert.deepEqual(await state(),before);
        // A slow scene image must not block text, choices or the original inventory.
        let releaseImage;
        const pendingImage = new Promise(resolve => { releaseImage = resolve; });
        await page.route('**/images/ch1_awakening_hall.webp', async route => { await pendingImage; await route.continue(); });
        await page.evaluate(() => renderNode('start', {restore:true})); await page.waitForTimeout(500);
        assert.equal(await page.getByRole('button',{name:'起身，走向微光',exact:true}).isEnabled(),true);
        assert.equal(await page.locator('#image-container').isVisible(),false);
        await click('背包'); assert.equal(await page.locator('#inventory-modal').isVisible(),true);
        await click('關閉背包'); releaseImage(); await picture(art.hall);
        await page.unroute('**/images/ch1_awakening_hall.webp');
        await page.evaluate(() => renderNode('grace_2', {restore:true})); await page.waitForTimeout(380); await picture(art.altar);
        // Simulate a failed response for an existing image, without making a nonexistent request.
        await page.route('**/images/ch1_awakening_hall.webp*',r=>r.fulfill({status:200,contentType:'image/webp',body:'invalid image'}));
        await page.evaluate(() => renderNode('start', {restore:true})); await page.waitForTimeout(500);
        assert.equal(await page.locator('#image-container').isVisible(),false);
        assert.equal(await page.getByRole('button',{name:'起身，走向微光',exact:true}).isVisible(),true);
        await page.unroute('**/images/ch1_awakening_hall.webp*');
        await page.reload(); await click('開始遊戲'); await click('開始新旅程'); await page.waitForTimeout(1100);
        await picture(art.hall); await click('起身，走向微光'); await click('走向深淵長廊'); await picture(art.hound);
        assert.equal((await state()).completedEvents.includes('boss:guardian_hound:defeated'),false);
        for(const name of Object.values(art)) {
            assert.equal((await page.request.get(url+'images/'+name)).status(),200);
            assert.equal(await page.evaluate(name => new Promise(resolve => {
                const img = new Image(); img.onload = () => resolve(img.naturalWidth === 1536 && img.naturalHeight === 864);
                img.onerror = () => resolve(false); img.src = './images/' + name;
            }),name),true);
        }
        assert.deepEqual(errors,[]); assert.deepEqual(badImages,[]);
        console.log('PASS all 21 decoded WebP assets / Pages subpath, title and guide backgrounds / lazy requests, aspect and layout, real hound victory / shield / return / old V2 reload / new game, gate lock / crypt sharing / text-only fallback / stale callback protection, desktop battle controls, no image 404 or JS exceptions');
    } finally { if(browser) await browser.close(); await new Promise(resolve=>server.close(resolve)); }
}
if (require.main === module) run().catch(e=>{console.error(e);process.exitCode=1;});


async function narrativeTransitions(page, { state, dismiss, click, picture, absent, resume, shot }) {
    // Independent V2 fixture, separate from the user's real browser or website saves.
    const fixture = await page.evaluate(() => ({
        ...gameState, currentNode: 'oath_corridor', lastGraceNode: 'grace_2', hp: 63, battle: null,
        inventory: [...gameState.inventory.filter(i => !['old_royal_shield','royal_seal','faded_oath_token','last_oath_order','marika_secret_letter'].includes(i.id)), {...ROYAL_SEAL}, {...FADED_OATH_TOKEN,isUnread:false}, {...LAST_OATH_ORDER,isUnread:false}],
        completedEvents: [...new Set([...gameState.completedEvents.filter(e=>!e.startsWith('chapter4:') && !e.startsWith('chapter5:') && !e.startsWith('ending:') && e!==STONE_COURT_BATTLE_EVENT && e!==SHIELD_ACQUIRED_EVENT), KEY_NOTICES_READY, OATH_DOOR_OPEN_EVENT, OATH_TOKEN_EVENT, OATH_MURAL_EVENT, OATH_ORACLE_EVENT, 'memory:faded_oath_token', 'memory:last_oath_order', 'notice:royal_seal:read','notice:faded_oath_token:read','notice:last_oath_order:read'])]
    }));
    fixture.inventory.find(i=>i.id==='crimson_flask').quantity=1;
    const load = async s => { await page.evaluate(s=>localStorage.setItem(SAVE_KEY,JSON.stringify(s)),s); await resume(); };
    const realResources = s => ({hp:s.hp,inventory:s.inventory,equippedWeapon:s.equippedWeapon,lastGraceNode:s.lastGraceNode,power:s.power,exploration:s.exploration});
    const act = async action => { await page.locator('#combat-'+action).click(); await page.waitForTimeout(300); };
    await load(fixture); await picture(art.corridor);
    await click('調查祭壇上的古老信物'); await picture(art.corridor);
    await click('返回誓言迴廊'); await click('調查雙王石壁'); await absent();
    await click('返回誓言迴廊'); await click('調查破碎神諭碑'); await absent();
    await click('返回誓言迴廊'); await click('走向戰爭紀念廳的門扉'); await picture(art.memorialGate);
    assert.equal(await page.getByRole('button',{name:'進入戰爭紀念廳',exact:true}).count(),0);
    await click('返回誓言迴廊'); await click('循著信物重訪石庭殘影'); await picture(art.peace);
    await click('深入這段記憶'); await picture(art.peace); await shot('stone-court-peace');
    await click('返回現實'); await picture(art.corridor);
    await click('循著信物重訪石庭殘影'); await click('深入這段記憶');
    const reality=await state();
    await click('追隨扭曲的火光'); await picture(art.burning); await shot('stone-court-fire');
    await click('迎戰黃金軍先鋒'); await picture(art.burning);
    await act('defend'); assert.equal(await page.evaluate(()=>memorySession.player.hp),93);
    await act('heal'); assert.equal(await page.evaluate(()=>memorySession.flask.quantity),2);
    assert.deepEqual(realResources(await state()),realResources(reality));
    await resume(); await picture(art.corridor); assert.deepEqual(realResources(await state()),realResources(reality));
    await click('循著信物重訪石庭殘影'); await click('深入這段記憶'); await click('追隨扭曲的火光'); await click('迎戰黃金軍先鋒');
    for(let i=0;i<25 && await page.evaluate(()=>memorySession.stage==='battle');i++) await act('defend');
    assert.equal(await page.evaluate(()=>memorySession.stage),'lost'); await absent();
    assert.equal((await state()).completedEvents.includes('memory:stone_court_battle:completed'),false);
    assert.deepEqual(realResources(await state()),realResources(reality));
    await click('從記憶中甦醒'); await picture(art.corridor);
    await click('循著信物重訪石庭殘影'); await click('深入這段記憶'); await click('追隨扭曲的火光'); await click('迎戰黃金軍先鋒');
    for(let i=0;i<5;i++) await act('attack');
    assert.equal(await page.evaluate(()=>memorySession.stage),'won'); await absent();
    assert.deepEqual(realResources(await state()),realResources(reality));
    await click('返回現實'); await picture(art.corridor);
    await click('循著信物重訪石庭殘影'); await click('重溫燃燒石庭的線索'); await absent();
    await click('返回現實'); await click('走向戰爭紀念廳的門扉'); await absent();
    const beforeHall=await state();
    await click('進入戰爭紀念廳'); await picture(art.memorial); await shot('war-memorial-hall');
    const inHall=await state();
    for(const key of ['hp','lastGraceNode','inventory','power','exploration']) assert.deepEqual(inHall[key],beforeHall[key]); // Seeing the painted grace does not rest or award items.
    await resume(); await picture(art.memorial);
    await click('調查黃金律法的征服碑文'); await picture(art.memorial);
    await click('返回紀念廳'); await click('調查守衛的私人戰爭記錄'); await picture(art.memorial);
    await click('返回紀念廳'); await click('前往禁衛軍文書室'); await absent();
    await click('返回紀念廳'); await picture(art.memorial);
    await click('循著軍令重返最後一日'); await picture(art.narrowGate);
    const beforeChoice=await state();
    for(const branch of ['rescue','records']) {
        if(branch==='records') { await load(beforeChoice); await picture(art.narrowGate); }
        await click(branch==='rescue'?'救援受傷的同袍':'優先護送王族文書'); await absent();
        await resume(); await absent();
        assert.equal((await state()).completedEvents.filter(e=>e.startsWith('chapter4:choice:')).length,1);
        await click('循側門進入王座廳'); await absent();
        await click('聽她們說完未盡的約定'); await absent();
        await click('見證黑焰的託付'); await picture(art.bequest);
        assert.equal(await page.locator('#scene-image').evaluate(e=>e.getBoundingClientRect().height<=160),true);
        assert.equal(await page.getByRole('button',{name:'抓住封存以前的最後片段',exact:true}).evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),true);
        await shot('bequest-'+branch);
        await click('抓住封存以前的最後片段'); await absent();
        await click('記起自己接受封印的時刻'); await picture(art.seal);
        await click('帶著見證返回現實'); await absent();
        await click('返回紀念廳'); await click('循著軍令重返最後一日'); await absent(); // No rescued/passed guard in replay.
        await click('回看那個已作出的抉擇'); await absent();
        await click('暫離記憶，返回文書室'); await absent(); await click('返回地底祭壇'); await picture(art.altar);
    }
    await click('與守誓騎士・洛斯交談'); await picture(art.loth);
    await click('結束對話，返回祭壇');
    const ready=await state();
    ready.currentNode='captain_encounter';
    await load(ready); await picture(art.captain);
    await click('迎戰黑焰禁衛長'); await picture(art.captain);
    for(const size of [{width:1440,height:900},{width:1280,height:720},{width:1024,height:768}]) {
        await page.setViewportSize(size);await page.evaluate(()=>scrollTo(0,0));
        assert.equal(await page.locator('.combat-actions').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),true);
    }
    await page.setViewportSize({width:1440,height:900});await shot('captain-battle');
    await act('defend'); await resume(); await picture(art.captain);
    // Historical defeated-captain V2: no art state needs to be saved or migrated.
    const defeated=await state();defeated.battle=null;defeated.completedEvents.push('boss:black_flame_captain:defeated');
    await load(defeated);await absent();
    await click('聽完維爾薩的告別'); await absent();
    await click('記住他的話，走入密藏'); await picture(art.reliquary); await shot('queen-reliquary');
    await click('調查黑焰封存裝置'); await picture(art.reliquary);
    await click('返回女王密藏'); await click('取出瑪莉卡的秘密密函'); await absent();
    await click('返回女王密藏'); await absent(); await resume(); await absent();
    await click('返回前庭'); await absent();
    assert.equal(await page.getByRole('button',{name:'接近黑焰禁衛長',exact:true}).count(),1);
    const letterSave=await state();
    for(const ending of ['keeper','messenger']) {
        const ended=JSON.parse(JSON.stringify(letterSave));ended.currentNode='ending_'+ending;
        ended.inventory.find(i=>i.id==='marika_secret_letter').isUnread=false;
        ended.completedEvents.push('memory:marika_secret_letter','ending:'+ending+':completed');
        await load(ended);await picture(art[ending]);
        const before=await page.evaluate(()=>({state:JSON.stringify(gameState),storage:Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])),image:document.getElementById('scene-image').getAttribute('src')}));
        await click('▤ 王城紀事');
        await page.getByRole('tab',{name:/記憶殘片/}).click();
        await page.keyboard.press('Escape'); await picture(art[ending]);
        assert.deepEqual(await page.evaluate(()=>({state:JSON.stringify(gameState),storage:Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])),image:document.getElementById('scene-image').getAttribute('src')})),before);
        await resume();await picture(art[ending]);await shot('ending-'+ending);
    }
    await load(letterSave); // Leave a nonterminal fixture for the generic failure/race checks.
    const pure = await page.evaluate(() => {
        const snapshot = () => JSON.stringify({state:gameState,storage:Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))});
        const before=snapshot();
        for(const [id,node] of Object.entries(storyTree)) resolveSceneArtwork(id,node);
        for(const stage of ['peace','fire','battle','won','lost','recap']) stoneCourtArtwork(stage);
        return snapshot()===before;
    });
    assert.equal(pure,true);
    console.log('PASS chapter 2/3 NPC and old read-token art, peace/fire/battle/failure/win/recap with isolated reality, interrupted memory, both chapter 4 choices and chronological spoiler guards, captain old-V2/battle/defeat/farewell, letter pickup art removed, exclusive saved ending art and read-only chronicles');
}

// Used by the existing full new-game playthroughs, so delivery captures are actual gameplay.
const capturedPages = new WeakMap();
exports.captureArt = async page => {
    if(!process.env.SCENE_ART_SCREENSHOT_DIR)return;
    const info=await page.evaluate(()=>({visible:document.getElementById('gameUI').classList.contains('visible'),node:gameState.currentNode,stage:memorySession?.stage,combat:combat?.kind,boss:gameState.completedEvents.includes('boss:guardian_hound:defeated'),branch:getCityFallChoice(),letter:hasItem('marika_secret_letter')}));
    if(!info.visible)return;
    let key=info.stage?'memory-'+info.stage:info.node;
    if(info.combat==='real')key=info.node==='corridor'?'hound-battle':'captain-battle';
    else if(info.node==='corridor')key=info.boss?'hound-after':'hound-before';
    if(!['start','hound-before','hound-battle','hound-after','royal_crypt','npc_loth','memory-peace','memory-fire','memory-battle','memory-won','war_memorial_hall','memory_city_fall','memory_fall_aftermath','memory_broken_throne','memory_queens_last_words','memory_blackflame_bequest','memory_last_seal','memory_seal_awakening','captain-battle','captain_farewell','queen_reliquary','ending_keeper','ending_messenger'].includes(key))return;
    const directory=path.join(process.env.SCENE_ART_SCREENSHOT_DIR,'full-playthrough',info.branch||'shared');
    const stamp=directory+'/'+key+(info.letter?'-letter-owned':'');
    const seen=capturedPages.get(page)||new Set();if(seen.has(stamp))return;seen.add(stamp);capturedPages.set(page,seen);
    await page.waitForTimeout(850);
    await page.waitForFunction(()=>!document.getElementById('toast').classList.contains('visible'));
    await page.evaluate(()=>{ const img=document.getElementById('scene-image');return img.getAttribute('src')&&!img.complete?new Promise(r=>{img.addEventListener('load',r,{once:true});img.addEventListener('error',r,{once:true});}):null; });
    fs.mkdirSync(directory,{recursive:true});await page.mouse.move(0,0);
    await page.screenshot({path:stamp+'.png',fullPage:true});
};
