const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { fight } = require('./combat-flow.cjs');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const art = {
    title: 'title_castle.webp', hall: 'ch1_awakening_hall.webp', hound: 'ch1_guardian_hound.webp',
    cleared: 'ch1_corridor_cleared.webp', gate: 'ch2_bronze_gate.webp', crypt: 'ch2_royal_crypt.webp'
};
const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/futrdcu\//, '') || 'index.html';
    try {
        res.setHeader('Content-Type', name.endsWith('.webp') ? 'image/webp' : name.endsWith('.jpg') ? 'image/jpeg' : 'text/html; charset=utf-8');
        res.end(fs.readFileSync(path.join(root, name)));
    } catch { res.statusCode = 404; res.end('missing'); }
});
(async () => {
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
        await page.goto(url); await page.waitForLoadState('networkidle');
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
        await click('調查旁邊的屍體'); await absent();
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
        await click('返回王族墓室'); await click('走向墓室深處的地底祭壇'); await absent();
        await click('與守誓騎士・洛斯交談'); await absent();
        // A late response from a previous scene cannot resurrect its art at a text-only node.
        const before=await state();
        await page.evaluate(() => {
            displaySceneImage('./images/ch2_royal_crypt.webp');
            const late=document.getElementById('scene-image').onload;
            displaySceneImage(null); if(late) late();
        });
        await absent(); assert.deepEqual(await state(),before);
        // Simulate a failed response for an existing image, without making a nonexistent request.
        await page.route('**/images/ch1_awakening_hall.webp',r=>r.fulfill({status:200,contentType:'image/webp',body:'invalid image'}));
        await page.evaluate(() => renderNode('start', {restore:true})); await page.waitForTimeout(500);
        assert.equal(await page.locator('#image-container').isVisible(),false);
        assert.equal(await page.getByRole('button',{name:'起身，走向微光',exact:true}).isVisible(),true);
        await page.unroute('**/images/ch1_awakening_hall.webp');
        await page.reload(); await click('開始遊戲'); await click('開始新旅程'); await page.waitForTimeout(1100);
        await picture(art.hall); await click('起身，走向微光'); await click('走向深淵長廊'); await picture(art.hound);
        assert.equal((await state()).completedEvents.includes('boss:guardian_hound:defeated'),false);
        for(const name of Object.values(art)) assert.equal((await page.request.get(url+'images/'+name)).status(),200);
        assert.deepEqual(errors,[]); assert.deepEqual(badImages,[]);
        console.log('PASS six decoded WebP assets / Pages subpath, title and guide backgrounds / lazy requests, aspect and layout, real hound victory / shield / return / old V2 reload / new game, gate lock / crypt sharing / text-only fallback / stale callback protection, desktop battle controls, no image 404 or JS exceptions');
    } finally { if(browser) await browser.close(); await new Promise(resolve=>server.close(resolve)); }
})().catch(e=>{console.error(e);process.exitCode=1;});
