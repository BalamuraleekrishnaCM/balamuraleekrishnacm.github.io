import { defineConfig } from '@playwright/test';

const origin = 'http://localhost:4173';

export default defineConfig({
    testDir: './qa',
    use: { baseURL: origin },
    webServer: {
        command: 'python -m http.server 4173 --bind localhost',
        url: origin,
    },
    projects: [
        { name: 'Chromium', use: { browserName: 'chromium', channel: 'chromium' } },
        { name: 'Firefox', use: { browserName: 'firefox' } },
        { name: 'WebKit', use: { browserName: 'webkit' } },
    ],
});
