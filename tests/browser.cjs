const fs = require('node:fs');
const { chromium, firefox, webkit } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
(async () => {
  const engine = {chromium,firefox,webkit}[process.env.BROWSER || 'chromium'];
  const executablePath = process.env.BROWSER_EXECUTABLE;
  const browser = await engine.launch({headless: true, ...(executablePath ? {executablePath} : {})});
  const paths = fs.readdirSync('.').filter(p => p.endsWith('.html') && !p.startsWith('google') && !['404.html','offline.html'].includes(p)).map(p => p === 'index.html' ? '/' : '/' + p);
  paths.push('/ml/', '/ml/contact.html', '/ml/recruiters.html');
  const problems = [];
  const viewports = [{width:320,height:568},{width:390,height:844},{width:768,height:1024},{width:1024,height:768},{width:1280,height:720},{width:1440,height:900},{width:1920,height:1080},{width:2560,height:1440},{width:3840,height:2160}];
  try {
    for (const viewport of viewports) {
      const context = await browser.newContext({viewport});
      const page = await context.newPage();
      for (const path of paths) {
        const errors = [];
        const onError = err => errors.push(err.message);
        const onResponse = response => { if (response.url().startsWith('http://127.0.0.1:8000/') && response.status() >= 400) errors.push('HTTP '+response.status()+' '+new URL(response.url()).pathname); };
        const onFailed = request => { if (request.url().startsWith('http://127.0.0.1:8000/') && !/ABORT|CANCEL/i.test(request.failure()?.errorText || '')) errors.push('Network '+new URL(request.url()).pathname); };
        page.on('pageerror',onError); page.on('response',onResponse); page.on('requestfailed',onFailed);
        try {
          const response = await page.goto('http://127.0.0.1:8000'+path,{waitUntil:'domcontentloaded'});
          if (!response || response.status() !== 200) problems.push([path,viewport.width,'HTTP status',response?.status()]);
          if (await page.locator('h1').count() !== 1) problems.push([path,viewport.width,'H1 count']);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2);
          if (overflow) problems.push([path,viewport.width,'horizontal overflow']);
          if (path === '/') {
            const heading = await page.locator('#name').evaluate(el => {
              const range = document.createRange(); range.selectNodeContents(el);
              const rects = Array.from(range.getClientRects()).filter(r => r.width > 0 && r.height > 0);
              const box = el.getBoundingClientRect();
              return { height: Math.max(...rects.map(r=>r.bottom))-Math.min(...rects.map(r=>r.top)), lineHeight:parseFloat(getComputedStyle(el).lineHeight), clipped: rects.some(r => r.right > box.right + 2 || r.left < box.left - 2) };
            });
            if (heading.clipped || heading.height > heading.lineHeight * 1.5) problems.push([path,viewport.width,'hero name alignment',heading]);
          }
          const axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
          for (const v of axe.violations) problems.push([path,viewport.width,'accessibility',v.id,v.impact,v.nodes.map(n=>n.target)]);
          if (errors.length) problems.push([path,viewport.width,'JavaScript',errors]);
        } catch (err) { problems.push([path,viewport.width,'test error',String(err)]); }
        finally { page.off('pageerror',onError); page.off('response',onResponse); page.off('requestfailed',onFailed); }
      }
      await context.close();
    }
    const context = await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
    const page = await context.newPage();
    const embedRequests = [];
    // Exercise the actual frame navigation and CSP without loading third-party media.
    await context.route('https://www.youtube-nocookie.com/embed/**', async route => {
      embedRequests.push(route.request().url());
      await route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html><title>Test player</title><body>Player loaded</body></html>'});
    });
    await page.goto('http://127.0.0.1:8000/');
    const empty = page.locator('#project-no-results');
    const repositories = page.locator('[data-repository-disclosure]');
    const secondaryRepo = repositories.getByRole('heading', {name:'Grok Build'});
    const summary = repositories.locator('summary');
    if (await empty.isVisible() || (await empty.getAttribute('hidden')) === null ||
        await page.locator('[data-filter="all"]').getAttribute('aria-pressed') !== 'true') problems.push(['initial empty state']);
    if (await repositories.getAttribute('open') !== null || await secondaryRepo.isVisible() ||
        !(await page.getByRole('heading',{name:'Mixed Reality Video Player'}).isVisible())) problems.push(['initial repository disclosure']);
    await summary.press('Enter');
    if (!(await secondaryRepo.isVisible()) || !/Show less/.test(await summary.innerText())) problems.push(['show more repositories']);
    await summary.press('Space');
    if (await secondaryRepo.isVisible() || !/Show more/.test(await summary.innerText())) problems.push(['show less repositories']);
    if (await page.locator('iframe').count() || embedRequests.length) problems.push(['eager YouTube player']);
    const videoButton = page.getByRole('button',{name:'Play Fruit Blade VR gameplay trailer (YouTube)'});
    const previewSize = await videoButton.boundingBox();
    await videoButton.press('Enter');
    const player = page.locator('iframe.video-player');
    await player.waitFor({state:'visible'});
    const playerSize = await player.boundingBox();
    if (await player.count() !== 1 || !previewSize || !playerSize ||
        Math.abs(playerSize.width / playerSize.height - 16/9) > 0.03 ||
        Math.abs(previewSize.height - playerSize.height) > 2 ||
        await player.getAttribute('tabindex') !== '0' ||
        await player.getAttribute('title') !== 'Fruit Blade VR gameplay trailer — YouTube player' ||
        await player.getAttribute('referrerpolicy') !== 'strict-origin-when-cross-origin' ||
        await player.getAttribute('src') !== 'https://www.youtube-nocookie.com/embed/izq3KflpO1A?autoplay=1') problems.push(['lite YouTube embed']);
    try {
      await page.frameLocator('iframe.video-player').getByText('Player loaded').waitFor({timeout:10000});
      if (embedRequests.length !== 1) problems.push(['unexpected embed requests',embedRequests.length]);
    } catch (error) { problems.push(['YouTube frame navigation or CSP',String(error)]); }
    const search = page.locator('#project-search');
    // Regression checks retained from PR #5, adapted to the current site.
    await page.getByRole('link', {name:'Skip to content'}).press('Enter');
    if (!page.url().endsWith('#main')) problems.push(['keyboard skip link']);
    await search.fill('nonexistent-search-regression-12345');
    if (!(await empty.isVisible()) || !/^0 projects found/.test(await page.locator('#filter-status').innerText())) problems.push(['zero result empty state']);
    await search.fill('Grok Build');
    if (await empty.isVisible() || !(await secondaryRepo.isVisible()) ||
        !/^1 project found/.test(await page.locator('#filter-status').innerText())) problems.push(['collapsed repository search']);
    await page.locator('#clear-project-search').click();
    if (await empty.isVisible() || await secondaryRepo.isVisible() || await repositories.getAttribute('open') !== null) problems.push(['clear search restores disclosure']);
    await search.fill('EXARMS');
    if (!(await page.locator('#exarms').isVisible()) || await page.locator('#farmville-2').isVisible()) problems.push(['project search']);
    await search.fill('');
    await page.locator('[data-filter="medical"]').press('Enter');
    if (await page.locator('#farmville-2').isVisible()) problems.push(['project category filter']);
    await page.locator('[data-filter="all"]').click();
    if (await empty.isVisible() || await secondaryRepo.isVisible()) problems.push(['All filter restores browsing state']);
    const themeRoot = page.locator('html');
    for (const mode of ['dark','light','system']) {
      const button = page.locator('[data-theme-buttons] button[value="'+mode+'"]');
      await button.click();
      await page.reload();
      if (await themeRoot.getAttribute('data-theme') !== (mode === 'system' ? null : mode)) problems.push(['theme persistence',mode]);
      if (await button.getAttribute('aria-pressed') !== 'true') problems.push(['theme selected state',mode]);
      if (mode !== 'system' && await themeRoot.evaluate(el => getComputedStyle(el).colorScheme) !== mode) problems.push(['theme color scheme',mode]);
    }
    const systemBackgrounds = [];
    for (const colorScheme of ['light','dark']) {
      await page.emulateMedia({colorScheme});
      systemBackgrounds.push(await themeRoot.evaluate(el => getComputedStyle(el).backgroundColor));
    }
    if (systemBackgrounds[0] === systemBackgrounds[1]) problems.push(['system theme appearance']);
    await page.emulateMedia({colorScheme:'light'});
    const response = await page.request.get('http://127.0.0.1:8000/assets/Balamuraleekrishna-CM-Resume.pdf');
    if (!response.ok() || !(await response.body()).subarray(0,5).equals(Buffer.from('%PDF-'))) problems.push(['resume PDF']);
    const card = await page.request.get('http://127.0.0.1:8000/assets/contact.vcf');
    if (!card.ok() || !/^BEGIN:VCARD\s+VERSION:3\.0[\s\S]*?URL:https:\/\/balamuraleekrishna\.in\/\s+END:VCARD\s*$/.test(await card.text())) problems.push(['contact vCard format']);
    await page.goto('http://127.0.0.1:8000/case-studies.html');
    for (const section of ['#carpevion', '#learning']) {
      const disclosure = page.locator(section + ' .repository-disclosure');
      const card = disclosure.locator('.online-card').first();
      if (await card.isVisible()) problems.push(['case study secondary repository visible initially',section]);
      await disclosure.locator('summary').press('Enter');
      if (!(await card.isVisible())) problems.push(['case study secondary repository not revealed',section]);
      await disclosure.locator('summary').press('Space');
      if (await card.isVisible()) problems.push(['case study secondary repository not collapsed',section]);
    }
    await page.addInitScript(() => { window.print = () => document.documentElement.dataset.printInvoked = 'true'; });
    await page.goto('http://127.0.0.1:8000/cv.html');
    await page.locator('#print-cv').click();
    if (await page.locator('html').getAttribute('data-print-invoked') !== 'true') problems.push(['CV print action']);
    for (const path of ['/', '/cv.html']) {
      await page.goto('http://127.0.0.1:8000'+path);
      const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
      for (const script of await page.locator('script[type="application/ld+json"]').allTextContents()) {
        const hash = require('node:crypto').createHash('sha256').update(script).digest('base64');
        if (!policy.includes("'sha256-"+hash+"'")) problems.push([path,'JSON-LD CSP hash']);
      }
    }
    await context.close();
    if ((process.env.BROWSER || 'chromium') === 'chromium') {
      const offlineContext = await browser.newContext({serviceWorkers:'allow'});
      const offlinePage = await offlineContext.newPage();
      await offlinePage.goto('http://127.0.0.1:8000/offline.html');
      await offlinePage.evaluate(async () => { await caches.open('portfolio-public-obsolete-test'); await caches.open('unrelated-test-cache'); });
      await offlinePage.goto('http://127.0.0.1:8000/');
      await offlinePage.evaluate(async () => {
        await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(new Error('PWA installation timeout')),30000))]);
      });
      await offlinePage.reload();
      await offlinePage.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      const cacheKeys = await offlinePage.evaluate(() => caches.keys());
      if (cacheKeys.includes('portfolio-public-obsolete-test') || !cacheKeys.includes('unrelated-test-cache')) problems.push(['PWA cache invalidation']);
      const cached = await offlinePage.evaluate(async () => {
        const keys = await caches.keys();
        const cache = await caches.open(keys.find(key => key.startsWith('portfolio-public-')));
        return (await cache.keys()).map(request => new URL(request.url).pathname);
      });
      if (cached.includes('/family.html') || cached.includes('/memories.html')) problems.push(['PWA privacy cache']);
      await offlineContext.setOffline(true);
      await offlinePage.goto('http://127.0.0.1:8000/recruiters.html');
      if (!(await offlinePage.locator('h1').isVisible())) problems.push(['PWA offline recruiter']);
      await offlinePage.goto('http://127.0.0.1:8000/ml/');
      if (await offlinePage.locator('html').getAttribute('lang') !== 'ml') problems.push(['PWA offline Malayalam']);
      await offlinePage.goto('http://127.0.0.1:8000/family.html');
      if (!(await offlinePage.getByRole('heading',{name:"You're offline"}).isVisible())) problems.push(['PWA private route not excluded']);
      await offlineContext.close();
    }
  } finally { await browser.close(); }
  fs.mkdirSync('reports',{recursive:true});
  fs.writeFileSync('reports/browser.json',JSON.stringify({pages:paths.length,viewports:viewports.length,problems},null,2));
  console.log(JSON.stringify(problems,null,2));
  if(problems.length) process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1});
