import { createHash } from 'node:crypto';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = ['/', '/cv.html', '/case-studies.html', '/exarms.html'];

for (const route of routes) {
    for (const colorScheme of ['light', 'dark']) {
        test(`${route} passes automated accessibility checks in ${colorScheme} mode`, async ({ page }) => {
            await page.emulateMedia({ colorScheme });
            const response = await page.goto(route);
            expect(response?.status()).toBe(200);
            await expect(page.locator('h1')).toHaveCount(1);

            const results = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
                .analyze();
            expect(results.violations.map(({ id, nodes }) => ({
                id,
                targets: nodes.map(({ target }) => target),
            }))).toEqual([]);
        });
    }
}

test('mobile layout fits and the updated controls are at least 44px high', async ({ page }) => {
    for (const width of [320, 375, 768]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/');
        const layout = await page.locator('html').evaluate((html) => ({
            width: html.clientWidth,
            scrollWidth: html.scrollWidth,
            heights: Array.from(html.querySelectorAll('.topbar nav a, .footer-links a, .filters button'),
                (control) => control.getBoundingClientRect().height),
        }));
        expect(layout.scrollWidth).toBe(layout.width);
        expect(layout.heights).toHaveLength(15);
        expect(Math.min(...layout.heights)).toBeGreaterThanOrEqual(44);
    }
});

test('keyboard navigation and project filters work', async ({ page, baseURL }) => {
    await page.route('https://balamuraleekrishna.in/**', (route) => {
        const { pathname, search, hash } = new URL(route.request().url());
        return route.fulfill({
            status: 302,
            headers: { location: new URL(pathname + search + hash, baseURL).href },
        });
    });
    await page.goto('/');
    await page.getByRole('link', { name: 'Skip to content' }).press('Enter');
    await expect(page).toHaveURL(/#main$/);

    const filters = new Map([['Medical XR', 1], ['Games', 4], ['Education', 2], ['Other XR', 1], ['All', 7]]);
    for (const [name, count] of filters) {
        const filter = page.getByRole('button', { name, exact: true });
        await filter.press('Enter');
        await expect(filter).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('[data-category]:not([hidden])')).toHaveCount(count);
    }

    await page.getByRole('link', { name: 'Résumé', exact: true }).click();
    await expect(page).toHaveURL(/\/cv\.html$/);
    await page.getByRole('link', { name: 'Project case studies', exact: true }).click();
    await expect(page).toHaveURL(/\/case-studies\.html$/);
});

test('structured data parses and matches its CSP hash', async ({ page }) => {
    for (const route of ['/', '/cv.html']) {
        await page.goto(route);
        const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
        const script = await page.locator('script[type="application/ld+json"]').textContent();
        expect(JSON.parse(script)['@context']).toBe('https://schema.org');
        const hash = createHash('sha256').update(script).digest('base64');
        expect(policy).toContain(`'sha256-${hash}'`);
    }
});

test('the CV print control invokes printing and Chromium exports a PDF', async ({ page, browserName }, testInfo) => {
    await page.addInitScript(() => {
        window.print = () => document.documentElement.setAttribute('data-print-invoked', 'true');
    });
    await page.goto('/cv.html');
    await page.getByRole('button', { name: 'Print / save PDF' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-print-invoked', 'true');
    if (browserName === 'chromium') {
        const pdf = await page.pdf({ path: testInfo.outputPath('portfolio-cv.pdf'), format: 'A4' });
        expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
        await testInfo.attach('CV PDF', { body: pdf, contentType: 'application/pdf' });
    }
});
