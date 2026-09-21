import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 1300 } });

await page.addInitScript((token) => {
  window.localStorage.setItem('solidare_token', token);
}, 'eyJhbGciOiJIUzM4NCJ9.eyJzdWIiOiJpbnN0aXR1dG9AbWFvc3F1ZWFqdWRhbS5vcmcuYnIiLCJpYXQiOjE3OTAwMTMyMjYsImV4cCI6MTc5MDA5OTYyNn0.ZCCkFBuulHnG0ndgXobobUzCbxk7TZnCrLgLVjG4xz2ePkOIKl_urKuxCfn5m43O');

page.on('response', (res) => { if (res.url().includes('/api/')) console.log(res.status(), res.url()); });

await page.goto('http://localhost:5173/painel', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
await page.screenshot({ path: 'C:/Users/vfaturi/AppData/Local/Temp/claude/c--Users-vfaturi-solidare/6785ed2c-3ec7-4701-a67d-07a7e7b7a3ed/scratchpad/painel1.png' });

await browser.close();
