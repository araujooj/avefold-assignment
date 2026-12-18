import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4322';
export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: 'chrome',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4322 --ignore-lock',
    url: baseURL,
  },
});
