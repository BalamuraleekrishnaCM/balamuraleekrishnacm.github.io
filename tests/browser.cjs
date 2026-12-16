const fs = require('node:fs');
const { chromium, firefox, webkit } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
(async () => {
  const engine = {chromium,firefox,webkit}[process.env.BROWSER || 'chromium'];
  const browser = await engine.launch({headless: true});
  const paths = fs.readdirSync('.').filter(p => p.endsWith('.html') && !p.startsWith('google') && p !== '404.html').map(p => p === 'index.html' ? '/' : '/' + p);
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
    await search.fill('EXARMS');
    if (!(await page.locator('#exarms').isVisible()) || await page.locator('#farmville-2').isVisible()) problems.push(['project search']);
    await search.fill('');
    await page.locator('[data-filter="medical"]').click();
    if (await page.locator('#farmville-2').isVisible()) problems.push(['project category filter']);
    await page.locator('[data-filter="all"]').click();
    await page.locator('[data-theme-buttons] button[value="dark"]').click();
    await page.reload();
    if (await page.locator('html').getAttribute('data-theme') !== 'dark') problems.push(['theme persistence']);
    const response = await page.request.get('http://127.0.0.1:8000/assets/balamuraleekrishna-cm-resume.pdf');
    if (!response.ok() || !(await response.body()).subarray(0,5).equals(Buffer.from('%PDF-'))) problems.push(['resume PDF']);
    await context.close();
  } finally { await browser.close(); }
  fs.mkdirSync('reports',{recursive:true});
  fs.writeFileSync('reports/browser.json',JSON.stringify({pages:paths.length,viewports:4,problems},null,2));
  console.log(JSON.stringify(problems,null,2));
  if(problems.length) process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1});
