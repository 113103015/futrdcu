const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const hall = 'ch1_awakening_hall.webp';
const server = http.createServer((req, res) => {
    const name = new URL(req.url, 'http://localhost').pathname.replace(/^\/futrdcu\//, '') || 'index.html';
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
        const url = `http://127.0.0.1:${server.address().port}/futrdcu/`, errors = [];
        const newPage = async () => {
            const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
            page.on('pageerror', e => errors.push(e.message));
            return page;
        };
        const state = page => page.evaluate(() => JSON.parse(JSON.stringify(gameState)));
        const click = async (page, label) => { await page.getByRole('button', { name: label, exact: true }).click(); await page.waitForTimeout(380); };
        const start = async page => { await page.goto(url); await click(page, '開始遊戲'); await click(page, '開始新旅程'); };
        const picture = (page, name) => page.waitForFunction(name => {
            const image = document.getElementById('scene-image');
            return image.complete && image.naturalWidth > 0 && new URL(image.src).pathname.endsWith('/' + name)
                && document.getElementById('image-container').classList.contains('visible');
        }, name, { timeout: 6000 });
        const firstState = s => {
            assert.equal(s.currentNode, 'start'); assert.equal(s.hp, 100); assert.equal(s.power, 5);
            assert.equal(s.exploration, 0); assert.deepEqual(s.inventory, []); assert.equal(s.lastGraceNode, null);
        };
        let page = await newPage(); await start(page); await picture(page, hall); firstState(await state(page));
        assert.equal(await page.locator('#scene-image').evaluate(img => {
            const box = img.getBoundingClientRect(), heading = document.getElementById('scene-heading').getBoundingClientRect();
            return img.naturalWidth === 1536 && img.naturalHeight === 864 && box.width > 0 && box.height > 0
                && box.bottom <= heading.top && document.documentElement.scrollWidth <= innerWidth;
        }), true);
        if (process.env.AWAKENING_IMAGE_SCREENSHOT) {
            fs.mkdirSync(path.dirname(process.env.AWAKENING_IMAGE_SCREENSHOT), { recursive: true });
            await page.waitForTimeout(900); await page.screenshot({ path: process.env.AWAKENING_IMAGE_SCREENSHOT, fullPage: true });
        }
        const initial = await state(page);
        await page.reload(); await click(page, '開始遊戲'); await page.locator('#continue-btn').click(); await picture(page, hall);
        assert.deepEqual(await state(page), initial);
        await click(page, '檢查身上');
        while (await page.locator('#tutorialModal').isVisible()) await page.locator('#tutorialModal button').click();
        await picture(page, hall);
        assert.equal((await state(page)).inventory.filter(i => i.id === 'old_pendant').length, 1);
        await page.close();
        console.log('PASS real new game / saved start / inspect body: hall visible above text at desktop size, intact image and unchanged saved state');

        page = await newPage(); let requests = [];
        await page.route('**/images/' + hall + '*', async route => {
            requests.push(route.request().url());
            if (requests.length === 1) await route.fulfill({ status: 200, contentType: 'image/webp', body: 'truncated image' });
            else await route.continue();
        });
        await start(page); await picture(page, hall);
        assert.equal(requests.length, 2); assert.equal(new URL(requests[0]).search, '');
        assert(new URL(requests[1]).searchParams.has('sceneRetry'));
        const recovered = await state(page); firstState(recovered);
        assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem(SAVE_KEY))), recovered);
        await page.close();
        console.log('PASS first awakening image decode failure automatically retries once with a fresh URL; no item, HP, exploration or save side effects');

        page = await newPage(); requests = [];
        await page.route('**/images/' + hall + '*', async route => {
            requests.push(route.request().url());
            await route.fulfill({ status: 200, contentType: 'image/webp', body: 'invalid image' });
        });
        await start(page); await page.getByRole('button', { name: '檢查身上', exact: true }).waitFor(); await page.waitForTimeout(700);
        assert.equal(requests.length, 2); assert.equal(await page.locator('#image-container').isVisible(), false);
        assert.equal(await page.getByRole('button', { name: '起身，走向微光', exact: true }).isEnabled(), true);
        const failed = await state(page); firstState(failed);
        await page.waitForTimeout(500); assert.equal(requests.length, 2); // Bounded, not an infinite retry loop.
        await click(page, '背包'); await click(page, '關閉背包'); assert.deepEqual(await state(page), failed);
        await page.unroute('**/images/' + hall + '*');
        await click(page, '檢查身上');
        while (await page.locator('#tutorialModal').isVisible()) await page.locator('#tutorialModal button').click();
        await picture(page, hall); await page.close();
        console.log('PASS persistent failure keeps text / inventory operable without a blank frame or endless requests; next same-art scene can recover');

        page = await newPage(); let release;
        const blocked = new Promise(resolve => { release = resolve; }); requests = [];
        await page.route('**/images/' + hall + '*', async route => {
            requests.push(route.request().url());
            if (requests.length === 1) await route.fulfill({ status: 200, contentType: 'image/webp', body: 'bad first response' });
            else { await blocked; await route.continue(); }
        });
        try {
            await start(page); await page.waitForFunction(() => document.getElementById('scene-image').src.includes('sceneRetry'));
            await click(page, '起身，走向微光');
            while (await page.locator('#tutorialModal').isVisible()) await page.locator('#tutorialModal button').click();
            await picture(page, 'grace.jpg'); const grace = await state(page);
            release(); await page.waitForTimeout(500); await picture(page, 'grace.jpg');
            assert.deepEqual(await state(page), grace);
        } finally { release(); }
        await page.close(); assert.deepEqual(errors, []);
        console.log('PASS delayed retry cannot resurrect hall art over grace or alter scene / checkpoint; no JavaScript exceptions');
    } finally { if (browser) await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
