const fs = require('node:fs');
const { chromium, firefox, webkit } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
(async () => {
  const engine = {chromium,firefox,webkit}[process.env.BROWSER || 'chromium'];
  const browser = await engine.launch({headless: true});
  const paths = fs.readdirSync('.').filter(p => p.endsWith('.html') && !p.startsWith('google') && !['404.html','offline.html'].includes(p)).map(p => p === 'index.html' ? '/' : '/' + p);
  paths.push('/ml/', '/ml/contact.html', '/ml/recruiters.html');
  const problems = [];
  try {
    for (const viewport of [{width:390,height:844},{width:768,height:1024},{width:1440,height:900},{width:2560,height:1440}]) {
      const context = await browser.newContext({viewport});
      const page = await context.newPage();
      for (const path of paths) {
        const errors = [];
        const onError = err => errors.push(err.message);
        page.on('pageerror',onError);
        try {
          const response = await page.goto('http://127.0.0.1:8000'+path,{waitUntil:'domcontentloaded'});
          if (!response || response.status() !== 200) problems.push([path,viewport.width,'HTTP status',response?.status()]);
          if (await page.locator('h1').count() !== 1) problems.push([path,viewport.width,'H1 count']);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2);
          if (overflow) problems.push([path,viewport.width,'horizontal overflow']);
          const axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
          for (const v of axe.violations) problems.push([path,viewport.width,'accessibility',v.id,v.impact,v.nodes.map(n=>n.target)]);
          if (errors.length) problems.push([path,viewport.width,'JavaScript',errors]);
        } catch (err) { problems.push([path,viewport.width,'test error',String(err)]); }
        finally { page.off('pageerror',onError); }
      }
      await context.close();
    }
    const context = await browser.newContext({viewport:{width:390,height:844}});
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:8000/');
    const search = page.locator('#project-search');
    // Regression checks retained from PR #5, adapted to the current site.
    await page.getByRole('link', {name:'Skip to content'}).press('Enter');
    if (!page.url().endsWith('#main')) problems.push(['keyboard skip link']);
    await search.fill('EXARMS');
    if (!(await page.locator('#exarms').isVisible()) || await page.locator('#farmville-2').isVisible()) problems.push(['project search']);
    await search.fill('');
    await page.locator('[data-filter="medical"]').press('Enter');
    if (await page.locator('#farmville-2').isVisible()) problems.push(['project category filter']);
    await page.locator('[data-filter="all"]').click();
    await page.locator('[data-theme-buttons] button[value="dark"]').click();
    await page.reload();
    if (await page.locator('html').getAttribute('data-theme') !== 'dark') problems.push(['theme persistence']);
    const response = await page.request.get('http://127.0.0.1:8000/assets/Balamuraleekrishna-CM-Resume.pdf');
    if (!response.ok() || !(await response.body()).subarray(0,5).equals(Buffer.from('%PDF-'))) problems.push(['resume PDF']);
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
      await offlinePage.goto('http://127.0.0.1:8000/');
      await offlinePage.evaluate(async () => {
        await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(new Error('PWA installation timeout')),30000))]);
      });
      await offlinePage.reload();
      await offlinePage.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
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
  fs.writeFileSync('reports/browser.json',JSON.stringify({pages:paths.length,viewports:4,problems},null,2));
  console.log(JSON.stringify(problems,null,2));
  if(problems.length) process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1});
