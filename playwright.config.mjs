import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  use: {
    locale: 'pt-BR',
    viewport: {width: 1280, height: 840},
    reducedMotion: 'reduce',
    launchOptions: {executablePath: process.env.CHROME_BIN || undefined},
  },
  expect: {toHaveScreenshot: {maxDiffPixelRatio: 0.005}},
});
