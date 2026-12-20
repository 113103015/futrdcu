const { captureArt } = require('./scene-art.cjs');
const { openStoryItems } = require('./inventory-flow.cjs');
const assert = require('assert/strict');
exports.completeEnding = async (page, branch) => {
    const state = () => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
    const dismiss = async () => { while (await page.locator('#tutorialModal').isVisible()) await page.locator('#tutorialModal button').click(); };
    const click = async name => { const scope = await page.locator('#inventory-modal').isVisible() ? page.locator('#inventory-modal') : page; await scope.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(380); await dismiss(); await captureArt(page); };
    const resume = async () => { await page.reload(); await click('開始遊戲'); await page.locator('#continue-btn').click(); await page.waitForTimeout(1400); await dismiss(); };
    const act = async name => { await page.locator('#combat-' + name).click(); await page.waitForTimeout(300); };
    const approach = async () => { await click('開啟通往「誓言迴廊」的封印門'); await click('走入誓言迴廊'); await click('走向戰爭紀念廳的門扉'); await click('進入戰爭紀念廳'); await click('走向舊王座廳'); };
    await approach(); await click('調查最後的禁衛軍訓練記錄');
    assert.match(await page.locator('#text-display').innerText(), /維爾薩[\s\S]*學生姓名被刮去/);
    const trained = await state(); await click('返回前庭'); await click('調查最後的禁衛軍訓練記錄');
    for (const k of ['hp','power','exploration','inventory']) assert.deepEqual((await state())[k], trained[k]);
    await click('返回前庭'); await click('接近黑焰禁衛長');
    assert.match(await page.locator('#text-display').innerText(), /仍記得我的命令[\s\S]*持有信物/);
    assert.equal(await page.getByRole('button', { name: '進入女王密藏', exact: true }).count(), 0);
    const preBattle = await state(); await click('迎戰黑焰禁衛長');
    assert.equal(await page.locator('#enemy-hp').innerText(), 'HP 150 / 150');
    await act('attack'); assert.equal((await state()).hp, preBattle.hp - 16);
    await act('attack'); assert.match(await page.locator('#enemy-intent').innerText(), /38 傷害/);
    assert.equal((await state()).inventory.find(i=>i.id==='old_royal_shield').upgradeLevel, 1);
    const hp = (await state()).hp; await act('defend'); assert.equal((await state()).hp, hp - 21); // round(38 * .55), awakened shield
    const interrupted = await state(); await resume();
    assert.deepEqual(await state(), interrupted); assert.equal(await page.locator('#enemy-hp').innerText(), 'HP 150 / 150');
    for (let n=0; n<30 && (await state()).battle; n++) await act('defend');
    assert.equal((await state()).currentNode, 'death'); await click('於賜福處甦醒');
    assert.equal((await state()).hp, 100); assert.equal((await state()).inventory.find(i=>i.id==='crimson_flask').quantity,3);
    assert(!(await state()).completedEvents.includes('boss:black_flame_captain:defeated'));
    await approach(); await click('接近黑焰禁衛長'); await click('迎戰黑焰禁衛長');
    // Fixed normal-progress strategy: attack / charge attack / defend heavy, heal as needed.
    for (let n=0;n<25 && (await state()).battle;n++) {
        const s=await state(); const phase=s.battle.enemyPhase;
        const action=s.hp<=60 && s.inventory.find(i=>i.id==='crimson_flask').quantity>0 ? 'heal' : phase===2 ? 'defend':'attack';
        await act(action);
    }
    assert.equal((await state()).currentNode,'captain_farewell'); assert.match(await page.locator('#text-display').innerText(),/原來……是你/);
    assert.equal((await state()).completedEvents.filter(e=>e==='boss:black_flame_captain:defeated').length,1);
    await resume(); assert.equal((await state()).currentNode,'captain_farewell');
    await click('記住他的話，走入密藏'); await click('調查黑焰封存裝置'); await click('返回女王密藏');
    await page.getByRole('button',{name:'取出瑪莉卡的秘密密函',exact:true}).click(); await page.waitForTimeout(380);
    assert.match(await page.locator('#tutorial-text').innerText(),/瑪莉卡的秘密密函/); await dismiss();
    await click('返回女王密藏'); assert.equal(await page.getByRole('button',{name:'走向最後的抉擇',exact:true}).count(),0);
    await click('取出瑪莉卡的秘密密函'); assert.match(await page.locator('#text-display').innerText(),/早已被你收好/);
    const beforeRead=await state();
    await openStoryItems(page); await page.locator('.item-name').filter({hasText:'瑪莉卡的秘密密函'}).click();
    await click('分段閱讀瑪莉卡密函'); assert.match(await page.locator('#scene-chapter').innerText(),/非原作已確認/);
    assert.doesNotMatch(await page.locator('#text-display').innerText(),/梅琳娜/);
    await click('讀下一頁：後來誕生的生命'); assert.match(await page.locator('#text-display').innerText(),/創造一個新的生命[\s\S]*不欠我們/);
    assert.doesNotMatch(await page.locator('#text-display').innerText(),/梅琳娜/);
    await resume(); await click('讀末頁：她的名字'); assert.match(await page.locator('#text-display').innerText(),/梅琳娜[\s\S]*把選擇留給她/);
    await click('記下密函的見證'); await click('走向最後的抉擇');
    assert.equal((await state()).inventory.filter(i=>i.id==='marika_secret_letter').length,1);
    for(const k of ['hp','power','exploration']) assert.equal((await state())[k],beforeRead[k]);
    if(branch==='rescue') {
        // Historical completed-boss fixture: each missing memory must lock B, while A stays available.
        for(const missing of ['memory:stone_court_battle:completed','chapter4:memory:completed']) {
            await page.evaluate(missing=>{gameState.completedEvents=gameState.completedEvents.filter(e=>e!==missing);renderNode('final_choice',{restore:true});},missing); await page.waitForTimeout(380);
            assert.equal(await page.getByRole('button',{name:/帶走歷史/}).isDisabled(),true);
            assert.equal(await page.evaluate(()=>chooseEnding('messenger')),false);
            await click('返回地底祭壇補齊記憶'); assert.equal((await state()).currentNode,'grace_2');
            await click('開啟通往「誓言迴廊」的封印門'); await click('走入誓言迴廊');
            if(missing==='memory:stone_court_battle:completed') {
                await click('循著信物重訪石庭殘影'); await click('深入這段記憶'); await click('追隨扭曲的火光'); await click('迎戰黃金軍先鋒');
                for(let n=0;n<5;n++) await act('attack');
                await click('返回現實');
            } else {
                await click('走向戰爭紀念廳的門扉'); await click('進入戰爭紀念廳'); await click('循著軍令重返最後一日');
                await click('回看那個已作出的抉擇'); await click('循側門進入王座廳'); await click('聽她們說完未盡的約定');
                await click('見證黑焰的託付'); await click('抓住封存以前的最後片段'); await click('記起自己接受封印的時刻');
                await click('帶著見證返回現實'); await click('返回紀念廳'); await click('返回誓言迴廊');
            }
            await click('走向戰爭紀念廳的門扉'); await click('進入戰爭紀念廳'); await click('走向舊王座廳'); await click('進入女王密藏'); await click('走向最後的抉擇');
            assert.equal((await state()).completedEvents.filter(e=>e==='boss:black_flame_captain:defeated').length,1);
            assert.equal(await page.getByRole('button',{name:/帶走歷史/}).isDisabled(),false);
        }
    }
    assert.equal(await page.evaluate(() => isValidSave({...gameState, completedEvents:[...gameState.completedEvents,ENDING_KEEPER,ENDING_MESSENGER]})),false);
    const ending=branch==='rescue'?'keeper':'messenger';
    await click(ending==='keeper'?'留下守護秘密：最後的守墓人':'帶走歷史：黑焰的傳信者');
    assert.equal((await state()).currentNode,'ending_'+ending);
    assert.equal((await state()).completedEvents.filter(e=>e.startsWith('ending:')).length,1);
    const ended=await state(); await resume(); assert.deepEqual(await state(),ended);
    await page.evaluate(()=>renderNode('start')); await page.waitForTimeout(380); assert.equal((await state()).currentNode,'ending_'+ending);
    if(process.env.FINAL_SCREENSHOT && branch==='records') {await page.waitForTimeout(900);await page.screenshot({path:process.env.FINAL_SCREENSHOT,fullPage:true});}
    page.once('dialog',d=>d.dismiss()); await click('開始新旅途'); assert.deepEqual(await state(),ended);
    page.once('dialog',d=>d.accept()); await click('開始新旅途');
    assert.equal((await state()).currentNode,'start'); assert.equal((await state()).inventory.length,0);
    assert.equal((await state()).completedEvents.some(e=>e.startsWith('ending:')),false);
    await click('起身，走向微光'); assert.equal((await state()).currentNode,'grace_1');
    console.log(`PASS chapter 5 ${ending}: full new-game ending, captain stats / loss / reload / retry / no respawn, letter once / staged reveal / ending locks, saved terminal screen, cancel / confirm restart`);
};
if(require.main===module){
    const {spawnSync}=require('child_process');
    const result=spawnSync(process.execPath,[require.resolve('./fall-of-royal-city.cjs')],{stdio:'inherit',env:{...process.env,FINAL_ENDINGS_TEST:'1'}});
    process.exitCode=result.status??1;
}
