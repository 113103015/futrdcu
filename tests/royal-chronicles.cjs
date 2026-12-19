const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {openStoryItems}=require('./inventory-flow.cjs');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),url='http://127.0.0.1:3115/futrdcu/';
const server=http.createServer((req,res)=>{try{res.end(fs.readFileSync(path.join(root,req.url==='/futrdcu/'?'index.html':req.url.replace(/^\/futrdcu\//,''))));}catch{res.statusCode=404;res.end('missing');}});
(async()=>{await new Promise(r=>server.listen(3115,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const state=()=>page.evaluate(()=>JSON.parse(JSON.stringify(gameState)));
 const snapshot=()=>page.evaluate(()=>({state:JSON.parse(JSON.stringify(gameState)),memory:JSON.parse(JSON.stringify(memorySession)),storage:Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))}));
 const click=async name=>{await page.getByRole('button',{name,exact:true}).click();await page.waitForTimeout(380);};
 const dismiss=async()=>{while(await page.locator('#tutorialModal').isVisible())await page.locator('#tutorialModal button').click();};
 const resume=async()=>{await page.reload();await click('開始遊戲');await page.locator('#continue-btn').click();await page.waitForTimeout(1400);await dismiss();};
 const install=async s=>{await page.evaluate(s=>{localStorage.setItem(SAVE_KEY,JSON.stringify(s));localStorage.setItem(LEGACY_BACKUP_KEY,'preserved-legacy');},s);await resume();};
 const open=async()=>{await page.locator('#chronicles-btn').click();};
 const close=async()=>{await page.getByRole('button',{name:'關閉王城紀事',exact:true}).click();};
 const tab=async name=>page.getByRole('tab',{name,exact:true}).click();
 const card=id=>page.locator(`[data-chronicle-id="${id}"]`);
 const expand=async()=>{while(await page.locator('#chronicles-content details:not([open])').count())await page.locator('#chronicles-content details:not([open]) summary').first().click();};
 const act=async name=>{await page.locator('#combat-'+name).click();await page.waitForTimeout(300);};
 await page.goto(url);assert.equal(await page.locator('#chronicles-btn').isVisible(),false);assert.equal(await page.evaluate(()=>openChronicles()),false);
 await click('開始遊戲');await page.locator('#new-game-btn').click();await page.waitForTimeout(1400);const fresh=await state();
 // Strict side-effect tripwires while exercising the review UI.
 const before=await snapshot();await page.evaluate(()=>{
  window.chronicleOriginals={};for(const name of ['renderNode','saveGame','writeSave','readSave','completeEvent','performCombatAction','startCombat']){window.chronicleOriginals[name]=window[name];window[name]=()=>{throw new Error('chronicle called '+name);};}
  window.chronicleStorage=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('chronicle wrote storage');};
 });
 await open();await expand();let content=await page.locator('#chronicles-content').innerText();
 assert.match(content,/第 1 章.*探索中/);assert.match(content,/第 5 章｜尚未探索/);assert.doesNotMatch(content,/宵眼女王|瑪莉卡|梅琳娜|守誓者|密函|兩位女王|最後的守墓人|黑焰的傳信者|結局必要記憶/);
 await tab('記憶殘片');await expand();assert.equal(await page.locator('#chronicles-ending-guide').count(),0);assert.match(await page.locator('#chronicles-content').innerText(),/已恢復 0/);
 await tab('章節紀事');await expand();await close();assert.deepEqual(await snapshot(),before);
 assert.equal(await page.locator('#chronicles-btn').evaluate(e=>e===document.activeElement),true);
 await page.evaluate(()=>{for(const [name,fn]of Object.entries(window.chronicleOriginals))window[name]=fn;Storage.prototype.setItem=window.chronicleStorage;});
 await click('檢查身上');await dismiss();const unread=await snapshot();await open();await tab('記憶殘片');await card('pendant').locator('summary').click();
 assert.match(await card('pendant').innerText(),/尚未恢復[\s\S]*背包/);assert.doesNotMatch(await card('pendant').innerText(),/誓言成王/);await close();assert.deepEqual(await snapshot(),unread);
 await openStoryItems(page);await page.locator('.item-name').click();await click('關閉背包');const read=await snapshot();await open();await tab('記憶殘片');await card('pendant').locator('summary').click();assert.match(await card('pendant').innerText(),/已恢復[\s\S]*誓言成王/);await page.keyboard.press('Escape');assert.deepEqual(await snapshot(),read);
 console.log('PASS new game / unknown chapters and memories hidden, real item read unlocks recap once, all review actions hit no gameplay functions / storage writes, ESC and focus');
 const firstBoss={...fresh,currentNode:'corridor',hp:100,inventory:[],completedEvents:[await page.evaluate(()=>KEY_NOTICES_READY),await page.evaluate(()=>GUARDIAN_DEFEATED_EVENT)]};
 await install(firstBoss);await open();await expand();assert.match(await card('chapter-1').innerText(),/已完成/);assert.doesNotMatch(await card('chapter-1').innerText(),/鑰匙由你保管|你開啟青銅大門/);assert.match(await card('chapter-2').innerText(),/尚未探索/);await close();
 const base=await page.evaluate(()=>({...gameState,currentNode:'war_memorial_hall',lastGraceNode:'grace_3',hp:61,power:10,exploration:74,
  inventory:[{...storyTree.get_sword.itemGain,isUnread:false},{...ROYAL_SHIELD},{...CRIMSON_FLASK,quantity:1},{...ROYAL_SEAL},{...ROYAL_EDICT},{...FADED_OATH_TOKEN,isUnread:false},{...LAST_OATH_ORDER}],equippedWeapon:{...storyTree.get_sword.itemGain,isUnread:false},
  completedEvents:[KEY_NOTICES_READY,OATH_DOOR_OPEN_EVENT,OATH_MURAL_EVENT,OATH_ORACLE_EVENT,'memory:faded_oath_token',SHIELD_ACQUIRED_EVENT,SHIELD_TUTORIAL_EVENT,FLASK_ACQUIRED_EVENT,FLASK_TUTORIAL_EVENT],visitedNodes:['war_memorial_hall','conquest_stele'],hasSeenGraceTutorial:true,hasSeenRelicTutorial:true,hasSeenWeaponTutorial:true}));
 await install(base);const partial=await snapshot();await open();await expand();content=await page.locator('#chronicles-content').innerText();
 assert.match(content,/征服碑/);assert.doesNotMatch(content,/居民受難|我記得你|優先護送|自願|主動託付|梅琳娜/);
 await tab('記憶殘片');await expand();assert.match(await card('edict').innerText(),/尚未恢復/);
 assert.doesNotMatch(await page.locator('#chronicles-content').innerText(),/梅琳娜|黑焰的傳信者/);await close();assert.deepEqual(await snapshot(),partial);
 for(const branch of ['rescue','records','missing']){
  const s=JSON.parse(JSON.stringify(base));s.completedEvents.push('chapter4:memory:completed', 'memory:stone_court_battle:completed');if(branch!=='missing')s.completedEvents.push('chapter4:choice:'+branch);
  await install(s);const exact=await snapshot();await open();await expand();const chapter=await card('chapter-4').innerText();
  if(branch==='rescue'){assert.match(chapter,/救出了被石柱壓住的同袍/);assert.doesNotMatch(chapter,/優先護送較完整/);}
  else if(branch==='records'){assert.match(chapter,/優先護送較完整/);assert.doesNotMatch(chapter,/救出了被石柱/);}
  else {assert.match(chapter,/沒有留下可驗證的具體抉擇/);assert.doesNotMatch(chapter,/救出了被石柱|優先護送較完整/);}
  await tab('記憶殘片');await card('chapter4:memory:completed').locator('summary').click();assert.match(await card('chapter4:memory:completed').innerText(),/兩位女王|瑪莉卡/);await close();assert.deepEqual(await snapshot(),exact);
 }
 // Memory loss must not recover the recap; victory does, with temporary values unchanged by review.
 const mem=JSON.parse(JSON.stringify(base));mem.currentNode='memory_stone_court';await install(mem);await click('深入這段記憶');await click('追隨扭曲的火光');await click('迎戰黃金軍先鋒');
 assert.equal(await page.locator('#chronicles-btn').isDisabled(),true);assert.equal(await page.evaluate(()=>openChronicles()),false);
 for(let n=0;n<30&&await page.evaluate(()=>!!combat);n++)await act('defend');
 assert.equal(await page.locator('#chronicles-btn').isDisabled(),true);await click('從記憶中甦醒');await open();await tab('記憶殘片');assert.match(await card('memory:stone_court_battle:completed').innerText(),/尚未恢復/);await close();
 await click('循著信物重訪石庭殘影');await click('深入這段記憶');await click('追隨扭曲的火光');await click('迎戰黃金軍先鋒');for(let n=0;n<5;n++)await act('attack');
 assert.equal(await page.locator('#chronicles-btn').isDisabled(),false);const won=await snapshot();await open();await tab('記憶殘片');await card('memory:stone_court_battle:completed').locator('summary').click();assert.match(await card('memory:stone_court_battle:completed').innerText(),/已恢復[\s\S]*把記錄帶走/);await close();assert.deepEqual(await snapshot(),won);await click('返回現實');
 console.log('PASS event-gated optional summaries, unread secrets hidden, both chapter-4 branches / neutral old save, memory combat disabled, defeat unrecovered and victory read-only recap');
 // Ending guide uses the same actual predicate, and only after the decision is discovered.
 const final=JSON.parse(JSON.stringify(base));final.currentNode='final_choice';final.inventory.push(await page.evaluate(()=>({...MARIKA_LETTER,isUnread:false})));final.completedEvents.push('boss:black_flame_captain:defeated','chapter5:farewell:heard','memory:marika_secret_letter','chapter4:memory:completed','chapter4:choice:rescue','memory:stone_court_battle:completed');
 for(const missing of [null,'memory:stone_court_battle:completed','chapter4:memory:completed']){
  const s=JSON.parse(JSON.stringify(final));if(missing)s.completedEvents=s.completedEvents.filter(e=>e!==missing);await install(s);const exact=await snapshot();await open();await tab('記憶殘片');
  const ready=await page.evaluate(()=>canBeMessenger());assert.equal(ready,!missing);assert.match(await page.locator('#chronicles-content').innerText(),/結局必要記憶/);assert.match(await page.locator('#chronicles-ending-guide').innerText(),ready?/條件已齊備/:/仍有條件未齊備/);assert.match(await page.locator('#chronicles-ending-guide').innerText(),/無須重打/);await close();assert.deepEqual(await snapshot(),exact);
 }
 const unowned=JSON.parse(JSON.stringify(final));unowned.inventory=unowned.inventory.filter(i=>!['last_oath_order','faded_oath_token'].includes(i.id));unowned.completedEvents=unowned.completedEvents.filter(e=>!['memory:last_oath_order','memory:faded_oath_token','memory:stone_court_battle:completed','chapter4:memory:completed'].includes(e));await install(unowned);await open();await tab('記憶殘片');assert.doesNotMatch(await page.locator('#chronicles-ending-guide').innerText(),/燃燒石庭|最後軍令|循信物/);await close();
 const hidden=JSON.parse(JSON.stringify(final));hidden.currentNode='queen_reliquary';hidden.completedEvents=hidden.completedEvents.filter(e=>e!=='memory:marika_secret_letter');hidden.visitedNodes=['queen_reliquary'];hidden.inventory.find(i=>i.id==='marika_secret_letter').isUnread=true;
 await install(hidden);await open();await expand();assert.doesNotMatch(await page.locator('#chronicles-content').innerText(),/梅琳娜|創造|黑焰的傳信者/);await tab('記憶殘片');await expand();assert.doesNotMatch(await page.locator('#chronicles-content').innerText(),/梅琳娜|創造|黑焰的傳信者/);await close();
 for(const ending of ['keeper','messenger']){
  const s=JSON.parse(JSON.stringify(final));s.currentNode='ending_'+ending;s.completedEvents.push('ending:'+ending+':completed');await install(s);const exact=await snapshot();await open();await expand();const chapter=await card('chapter-5').innerText();
  assert.match(chapter,ending==='keeper'?/本輪結局：最後的守墓人/:/本輪結局：黑焰的傳信者/);assert.doesNotMatch(chapter,ending==='keeper'?/本輪結局：黑焰的傳信者/:/本輪結局：最後的守墓人/);
  await tab('記憶殘片');await expand();if(process.env.CHRONICLES_SCREENSHOT&&ending==='messenger'){await page.screenshot({path:process.env.CHRONICLES_SCREENSHOT,fullPage:true});}
  await close();if(process.env.CHRONICLES_SCREENSHOT&&ending==='messenger')await page.screenshot({path:process.env.CHRONICLES_SCREENSHOT.replace('.png','-entry.png'),fullPage:true});assert.deepEqual(await snapshot(),exact);await resume();assert.equal((await state()).currentNode,'ending_'+ending);
 }
 console.log('PASS final letter gated, guide matches shared ending predicate / missing memories, no pre-choice ending spoilers, both completed endings shown only for this run, exact state / storage preserved');
 // Overlays, real combat, death and responsive positioning.
 const battle=JSON.parse(JSON.stringify(final));battle.currentNode='captain_encounter';battle.completedEvents=battle.completedEvents.filter(e=>e!=='boss:black_flame_captain:defeated');await install(battle);
 await page.locator('#inventory-btn').click();assert.equal(await page.evaluate(()=>openChronicles()),false);await click('關閉背包');
 await page.locator('#quick-shield').click();assert.equal(await page.evaluate(()=>openChronicles()),false);await page.keyboard.press('Escape');
 await page.evaluate(()=>enqueueTutorial('test','只測試彈窗互斥'));assert.equal(await page.evaluate(()=>openChronicles()),false);await dismiss();
 await click('迎戰黑焰禁衛長');const turn=await snapshot();assert.equal(await page.locator('#chronicles-btn').isDisabled(),true);assert.equal(await page.evaluate(()=>openChronicles()),false);assert.deepEqual(await snapshot(),turn);
 for(let n=0;n<30&&await page.evaluate(()=>!!combat);n++)await act('defend');assert.equal((await state()).currentNode,'death');assert.equal(await page.evaluate(()=>openChronicles()),false);await click('於賜福處甦醒');assert.equal(await page.locator('#chronicles-btn').isDisabled(),false);
 for(const width of [1440,1280,1040,1024,900,390]){
  await page.setViewportSize({width,height:900});const rects=await page.evaluate(()=>{
   const b=document.getElementById('chronicles-btn').getBoundingClientRect();return ['.status-bar','.quick-equipment','.exploration-bar'].map(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top;});});assert.deepEqual(rects,[false,false,false]);
  await open();await tab('記憶殘片');await expand();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.equal(await page.locator('#chronicles-dialog').evaluate(e=>e.getBoundingClientRect().height<=innerHeight),true);assert.equal(await page.locator('#close-chronicles').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}),true);await page.keyboard.press('Escape');
 }
 // Legacy migration's visited-node seals cannot reveal reward-node chapters.
 const legacy=JSON.parse(JSON.stringify(fresh));legacy.currentNode='grace_1';legacy.lastGraceNode='grace_1';legacy.inventory=[];legacy.hasSeenGraceTutorial=true;legacy.completedEvents=[await page.evaluate(()=>KEY_NOTICES_READY)];legacy.visitedNodes=await page.evaluate(()=>Object.keys(storyTree).filter(id=>storyTree[id].explorationGain>0));await install(legacy);await open();await expand();assert.match(await card('chapter-2').innerText(),/尚未探索/);await close();
 // Verified old events remain usable even if a future representation lacks an owned object.
 const flagsOnly=JSON.parse(JSON.stringify(base));flagsOnly.currentNode='oath_corridor';flagsOnly.inventory=flagsOnly.inventory.filter(i=>!['royal_edict','last_oath_order','faded_oath_token'].includes(i.id));flagsOnly.completedEvents.push('memory:royal_edict','memory:last_oath_order','memory:stone_court_battle:completed');
 await install(flagsOnly);const unchanged=await snapshot();await open();await expand();assert.match(await card('chapter-3').innerText(),/擊退黃金軍先鋒/);await tab('記憶殘片');assert.match(await card('edict').innerText(),/已恢復/);await close();assert.deepEqual(await snapshot(),unchanged);
 await page.reload();await click('開始遊戲');await page.locator('#new-game-btn').click();await page.waitForTimeout(1400);await open();await tab('記憶殘片');assert.match(await page.locator('#chronicles-content').innerText(),/已恢復 0/);await close();assert.deepEqual(errors,[]);
 console.log('PASS inventory / shield / tutorial mutual exclusion, captain combat / death disabled, no extra turns, focus / native ESC, viewport bounds / no overlap, legacy reward seals do not reveal chapters, new game resets');
}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
