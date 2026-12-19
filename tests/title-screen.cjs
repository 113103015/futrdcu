const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),url='http://127.0.0.1:3116/futrdcu/';
const server=http.createServer((req,res)=>{try{res.end(fs.readFileSync(path.join(root,req.url==='/futrdcu/'?'index.html':req.url.replace(/^\/futrdcu\//,''))));}catch{res.statusCode=404;res.end('missing');}});
(async()=>{await new Promise(r=>server.listen(3116,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const state=()=>page.evaluate(()=>JSON.parse(JSON.stringify(gameState)));
 const snapshot=()=>page.evaluate(()=>({state:JSON.parse(JSON.stringify(gameState)),storage:Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))}));
 const click=async label=>{await page.getByRole('button',{name:label,exact:true}).click();await page.waitForTimeout(100);};
 const shot=async name=>{if(process.env.TITLE_SCREENSHOT_DIR){await page.mouse.move(0,0);fs.mkdirSync(process.env.TITLE_SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:path.join(process.env.TITLE_SCREENSHOT_DIR,name+'.png'),fullPage:true});}};
 await page.goto(url);assert.equal(await page.title(),'受詛咒的王城：未熄黑焰');
 assert.equal(await page.locator('#gameTitle').innerText(),'受詛咒的王城');assert.match(await page.locator('#gameSubtitle').innerText(),/未熄黑焰[\s\S]*THE UNEXTINGUISHED FLAME/);
 assert.equal(await page.locator('.title-kicker').innerText(),'THE CURSED ROYAL CITY');assert.match(await page.locator('.title-genre').innerText(),/暗黑奇幻・劇情探索・回合制 RPG/);
 await shot('title');await click('開始遊戲');assert.equal(await page.locator('#titlePanel').isVisible(),false);assert.equal(await page.locator('#introductionPanel').isVisible(),true);
 assert.match(await page.locator('#homeStory').innerText(),/王朝已然覆滅，誓言卻未曾消亡。[\s\S]*歷史最終的歸宿/);
 assert.match(await page.locator('.fan-disclaimer').innerText(),/非官方同人作品[\s\S]*原創架空劇情｜非官方設定｜非商業用途/);
 assert.equal(await page.locator('#continue-btn').isDisabled(),true);assert.equal(await page.locator('#continue-btn').isVisible(),true);await shot('home');
 const before=await snapshot();await page.evaluate(()=>{
  window.titleOriginals={};for(const n of ['startGame','continueGame','readSave','writeSave','saveGame','renderNode','completeEvent']){window.titleOriginals[n]=window[n];window[n]=()=>{throw new Error('prologue called '+n);};}
  window.titleSetItem=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('prologue wrote storage');};
 });
 await click('劇情前情提要');assert.equal(await page.locator('#prologue-dialog').evaluate(e=>e.open),true);
 assert.equal(await page.evaluate(()=>openTitleReading('instructions-dialog',document.getElementById('instructions-btn'))),false);
 const body=await page.locator('#prologue-dialog .title-reading-body').innerText();const count=(body.match(/[\u4e00-\u9fff]/g)||[]).length;assert(count>=600&&count<=900,count);
 assert.equal(await page.locator('#prologue-dialog section').count(),4);assert.match(body,/本傳背景概述[\s\S]*本傳角色定位[\s\S]*本傳線索與未解之處[\s\S]*本作原創架空設定/);
 assert.doesNotMatch(body,/梅琳娜|維爾薩|守誓者|最後會面|最後的守墓人|黑焰的傳信者|封存記憶|黑焰力量託付/);
 await shot('prologue');assert.equal(await page.locator('#prologue-dialog .title-reading-body').evaluate(e=>{e.scrollTop=e.scrollHeight;return e.scrollTop>0;}),true);
 await page.getByRole('button',{name:'關閉前情提要',exact:true}).click();assert.deepEqual(await snapshot(),before);assert.equal(await page.locator('#prologue-btn').evaluate(e=>e===document.activeElement),true);
 await click('劇情前情提要');await page.keyboard.press('Escape');assert.deepEqual(await snapshot(),before);
 await click('劇情前情提要');await page.locator('#prologue-dialog').getByRole('button',{name:'返回主畫面',exact:true}).click();assert.deepEqual(await snapshot(),before);
 await page.evaluate(()=>{for(const [n,f]of Object.entries(window.titleOriginals))window[n]=f;Storage.prototype.setItem=window.titleSetItem;});
 await click('玩法介紹');assert.equal(await page.locator('.play-guide-grid article').count(),4);assert.equal(await page.locator('.play-guide-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),2);
 assert.equal(await page.locator('#introductionTitle').innerText(),'踏入被遺忘的王城');await shot('instructions');await page.keyboard.press('Escape');assert.deepEqual(await snapshot(),before);
 for(const width of [1440,1280,1024]){
  await page.setViewportSize({width,height:768});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  for(const selector of ['#new-game-btn','#continue-btn','#prologue-btn','#instructions-btn']){await page.locator(selector).scrollIntoViewIfNeeded();assert.equal(await page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}),true);}
  await click('劇情前情提要');assert.equal(await page.locator('#prologue-dialog').evaluate(e=>e.getBoundingClientRect().height<=innerHeight),true);await page.keyboard.press('Escape');
 }
 assert.equal(await page.locator('#introScreen img,.title-reading img').count(),0);
 await click('玩法介紹');await click('踏上旅途');await page.waitForTimeout(1400);assert.equal((await state()).currentNode,'start');assert.equal(await page.locator('#instructions-dialog').evaluate(e=>e.open),false);
 console.log('PASS formal title / two-screen flow / fan notices, no-save continue disabled, 600-900 Han prologue / no spoilers / read-only tripwires, scroll / all close modes / focus, four cards / first chapter, desktop bounds / no images');
 const old=await page.evaluate(()=>({...gameState,currentNode:'grace_2',lastGraceNode:'grace_2',hp:61,power:10,exploration:40,inventory:[{...storyTree.get_sword.itemGain,isUnread:false},{...CRIMSON_FLASK,quantity:2},{...ROYAL_SEAL}],equippedWeapon:{...storyTree.get_sword.itemGain,isUnread:false},completedEvents:[KEY_NOTICES_READY,FLASK_ACQUIRED_EVENT,FLASK_TUTORIAL_EVENT],hasSeenGraceTutorial:true,hasSeenWeaponTutorial:true,hasSeenRelicTutorial:true}));
 await page.evaluate(s=>{localStorage.setItem(SAVE_KEY,JSON.stringify(s));localStorage.setItem(LEGACY_BACKUP_KEY,'old-backup-unchanged');},old);await page.reload();await click('開始遊戲');
 assert.equal(await page.locator('#continue-btn').isDisabled(),false);assert.match(await page.locator('#existingSaveNotice').innerText(),/新的存檔將取代原進度/);
 const oldSnap=await snapshot();await click('劇情前情提要');await page.keyboard.press('Escape');assert.deepEqual(await snapshot(),oldSnap);
 await click('玩法介紹');assert.match(await page.locator('#guide-save-notice').innerText(),/取代原進度/);await page.keyboard.press('Escape');assert.deepEqual(await snapshot(),oldSnap);
 await click('繼續旅程');await page.waitForTimeout(1400);assert.deepEqual(await state(),old);
 await page.reload();await click('開始遊戲');await click('玩法介紹');await page.getByRole('button',{name:'關閉玩法介紹',exact:true}).click();assert.equal(await page.evaluate(()=>localStorage.getItem(SAVE_KEY)),JSON.stringify(old));
 await click('開始新旅程');await page.waitForTimeout(1400);assert.equal((await state()).currentNode,'start');assert.equal((await state()).inventory.length,0);assert.equal(await page.evaluate(()=>localStorage.getItem(LEGACY_BACKUP_KEY)),'old-backup-unchanged');
 // Unsupported / corrupt saves stay intact and cannot be continued.
 for(const raw of ['{broken',JSON.stringify({...old,saveVersion:99})]){await page.evaluate(raw=>localStorage.setItem(SAVE_KEY,raw),raw);await page.reload();await click('開始遊戲');assert.equal(await page.locator('#continue-btn').isDisabled(),true);await click('劇情前情提要');await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>localStorage.getItem(SAVE_KEY)),raw);}
 assert.deepEqual(errors,[]);console.log('PASS valid old V2 continues exact HP / flask / equipment / flags, existing new-game warning and explicit replacement, both entry paths, backups / corrupt or future save protection, no JS exceptions');
}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
