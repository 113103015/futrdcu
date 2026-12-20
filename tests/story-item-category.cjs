const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {openStoryItems}=require('./inventory-flow.cjs');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),url='http://127.0.0.1:3114/futrdcu/';
const server=http.createServer((req,res)=>{try{res.end(fs.readFileSync(path.join(root,req.url==='/futrdcu/'?'index.html':req.url.replace(/^\/futrdcu\//,''))));}catch{res.statusCode=404;res.end('missing');}});
(async()=>{await new Promise(r=>server.listen(3114,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const state=()=>page.evaluate(()=>JSON.parse(JSON.stringify(gameState)));
 const stored=()=>page.evaluate(()=>localStorage.getItem(SAVE_KEY));
 const dismiss=()=>page.evaluate(()=>{while(tutorialVisible)closeTutorial();});
 const click=async name=>{await page.getByRole('button',{name,exact:true}).click();await page.waitForTimeout(380);await dismiss();};
 const resume=async()=>{await page.reload();await click('開始遊戲');await page.locator('#continue-btn').click();await page.waitForTimeout(1400);await dismiss();};
 await page.goto(url);await click('開始遊戲');await page.locator('#new-game-btn').click();await page.waitForTimeout(1400);
 await page.locator('#inventory-btn').click();assert.equal(await page.getByRole('button',{name:'✦ 重要劇情道具 (0)',exact:true}).count(),1);
 await click('✦ 重要劇情道具 (0)');assert.equal(await page.locator('.item-name').count(),0);assert.match(await page.locator('.empty-inventory').innerText(),/此分類沒有物品/);
 assert.doesNotMatch(await page.locator('#inventory-content').innerText(),/地下室鑰匙|護符|密詔|印記|信物|軍令|密函/);
 await click('返回分類');await click('道具 (0)');assert.equal(await page.locator('.item-name').count(),0);await click('關閉背包');
 await click('檢查身上');const acquired=await state();await openStoryItems(page);assert.equal(await page.locator('.item-name').innerText(),'褪色的護符');assert.deepEqual(await state(),acquired);
 await page.locator('.item-name').click();assert.equal((await state()).exploration,acquired.exploration+5);
 assert.equal(await page.locator('.item-detail-desc').innerText(),acquired.inventory[0].desc);assert.match(await page.locator('.item-detail-memory').innerText(),/誓言成王/);
 assert.equal(await page.evaluate(()=>storyTree.npc_loth.choices.find(c=>c.nextId==='npc_loth_pendant').condition()),true);
 await click('返回列表');await page.locator('.item-name').click();assert.equal((await state()).exploration,acquired.exploration+5);await click('關閉背包');
 console.log('PASS new game empty category / no spoilers, real pendant acquisition / unchanged story / memory once / NPC ownership check');
 // Historical V2 objects contain only existing core fields, with no display classification.
 const old=await page.evaluate(()=>({...gameState,currentNode:'queen_reliquary',lastGraceNode:'grace_4',hp:73,power:10,exploration:60,
 inventory:[{...storyTree.win.itemGain},{...storyTree.items.itemGain,isUnread:false},{...ROYAL_EDICT},{...ROYAL_SEAL},{...FADED_OATH_TOKEN,isUnread:false},{...LAST_OATH_ORDER,isUnread:false},{...MARIKA_LETTER,isUnread:false},{...storyTree.get_sword.itemGain,isUnread:false},{...ROYAL_SHIELD},{...CRIMSON_FLASK,quantity:1}],
 equippedWeapon:{...storyTree.get_sword.itemGain,isUnread:false},completedEvents:[KEY_NOTICES_READY,GUARDIAN_DEFEATED_EVENT,OATH_DOOR_OPEN_EVENT,OATH_MURAL_EVENT,OATH_ORACLE_EVENT,STONE_COURT_BATTLE_EVENT,CITY_FALL_COMPLETE,CITY_FALL_RESCUE,LAST_ORDER_ACQUIRED,CAPTAIN_DEFEATED,CAPTAIN_FAREWELL,LETTER_ACQUIRED,LETTER_READ,SHIELD_ACQUIRED_EVENT,SHIELD_TUTORIAL_EVENT,FLASK_ACQUIRED_EVENT,FLASK_TUTORIAL_EVENT,'memory:old_pendant','memory:rusted_sword','memory:faded_oath_token','memory:last_oath_order'],hasSeenGraceTutorial:true,hasSeenRelicTutorial:true,hasSeenWeaponTutorial:true}));
 await page.evaluate(s=>{localStorage.setItem(SAVE_KEY,JSON.stringify(s));localStorage.setItem(LEGACY_BACKUP_KEY,'exact-old-backup');},old);await resume();
 // This completed-chapter-4 V2 fixture now receives exactly the one shield awakening on load.
 old.inventory.find(i=>i.id==='old_royal_shield').upgradeLevel=1;
 old.completedEvents.push('upgrade:royal_shield:memory_awakening','tutorial:royal_shield:memory_awakening:read');
 assert.deepEqual(await state(),old);
 const raw=await stored();await page.locator('#inventory-btn').click();
 assert.equal(await page.getByRole('button',{name:'武器 (1)',exact:true}).count(),1);assert.equal(await page.getByRole('button',{name:'道具 (2)',exact:true}).count(),1);
 await click('✦ 重要劇情道具 (7)');const names=await page.locator('.item-name').allTextContents();assert.deepEqual(names,old.inventory.slice(0,7).map(i=>i.name));
 assert.deepEqual(await state(),old);assert.equal(await stored(),raw);
 if(process.env.STORY_CATEGORY_SCREENSHOT){await page.waitForTimeout(600);await page.screenshot({path:process.env.STORY_CATEGORY_SCREENSHOT,fullPage:true});}
 for(const item of old.inventory.slice(0,7)) {
   const before=await state();await page.locator('.item-name').filter({hasText:item.name}).click();
   assert.equal(await page.locator('.item-detail-name').innerText(),item.name);assert.equal(await page.locator('.item-detail-desc').innerText(),item.desc);
   if(item.id==='royal_edict'){assert.equal((await state()).exploration,65);assert.equal((await state()).completedEvents.filter(e=>e==='memory:royal_edict').length,1);}
   else assert.deepEqual(await state(),before);
   if(item.id==='faded_oath_token')assert.equal(await page.getByRole('button',{name:'重溫燃燒石庭的線索',exact:true}).count(),1);
   if(item.id==='last_oath_order')assert.equal(await page.getByRole('button',{name:'循著軍令重返最後一日',exact:true}).count(),1);
   if(item.id==='marika_secret_letter')assert.equal(await page.getByRole('button',{name:'分段閱讀瑪莉卡密函',exact:true}).count(),1);
   await click('返回列表');
 }
 const read=await state();await page.locator('.item-name').filter({hasText:'焦黑的王室密詔'}).click();assert.deepEqual(await state(),read);await click('返回列表');await click('返回分類');
 await click('道具 (2)');assert.deepEqual(await page.locator('.item-name').allTextContents(),['舊王城之盾','緋紅藥瓶']);assert.match(await page.locator('.item-quantity').innerText(),/1/);
 await page.locator('.item-name').filter({hasText:'緋紅藥瓶'}).click();assert.match(await page.locator('.item-detail-desc').allTextContents().then(a=>a.join(' ')),/數量：1\/3/);assert.equal(await page.locator('#inventory-content .equip-btn').count(),0);await click('返回列表');await click('返回分類');
 await click('武器 (1)');await page.locator('.equip-btn').click();assert.equal((await state()).equippedWeapon,null);await page.locator('.equip-btn').click();assert.equal((await state()).equippedWeapon.id,'rusted_sword');await click('關閉背包');
 await page.locator('#quick-consumable').click();assert.equal(await page.evaluate(()=>selectedCategory),'item');assert.deepEqual(await page.locator('.item-name').allTextContents(),['舊王城之盾','緋紅藥瓶']);await click('關閉背包');
 const stable=await state();await resume();assert.deepEqual(await state(),stable);await openStoryItems(page);assert.equal(await page.locator('.item-name').count(),7);assert.deepEqual(await state(),stable);await click('關閉背包');
 assert.equal(await page.evaluate(()=>hasItem('gate_key')&&canEnterOathCorridor()&&canBeMessenger()),true);
 assert.equal(await page.evaluate(()=>storyTree.grace_1.choices.find(c=>c.nextId==='open_gate').requiredItem==='gate_key'&&hasItem('gate_key')),true);
 assert.equal(await page.evaluate(()=>JSON.stringify(gameState.inventory).includes('inventoryCategory')),false);
 // Unknown future / ordinary items retain the original general category without name heuristics.
 assert.deepEqual(await page.evaluate(()=>[getInventoryCategory({id:'ordinary',name:'地下室鑰匙',isWeapon:false}),getInventoryCategory({id:'other_weapon',isWeapon:true})]),['item','weapon']);
 assert.equal(await page.evaluate(()=>localStorage.getItem(LEGACY_BACKUP_KEY)),'exact-old-backup');assert.deepEqual(errors,[]);
 console.log('PASS seven stable IDs / single category membership, all detail / memory links, edict +5 once, general shield / flask / weapons and shortcuts unchanged, exact old V2 / counts / flags / backup, gate / seal / ending predicates, no JS exceptions');
}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
