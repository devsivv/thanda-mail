const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/shiva/.gemini/antigravity-ide/brain/29866d26-d305-4a16-8ccb-b4b8f28210c8';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  const routes = [
    { url: 'http://localhost:5173/', name: 'Overview' },
    { url: 'http://localhost:5173/builder', name: 'Builder' },
    { url: 'http://localhost:5173/templates', name: 'Templates' },
    { url: 'http://localhost:5173/results', name: 'Results' },
    { url: 'http://localhost:5173/history', name: 'History' },
    { url: 'http://localhost:5173/settings', name: 'Settings' }
  ];

  for (const r of routes) {
    try {
      await page.goto(r.url, { waitUntil: 'networkidle', timeout: 5000 });
      // Small wait to ensure React renders everything
      await page.waitForTimeout(500);
      const dest = path.join(ARTIFACT_DIR, `${r.name.toLowerCase()}.png`);
      await page.screenshot({ path: dest });
      console.log(`Saved screenshot to ${dest}`);
    } catch(e) {
      console.log(`Failed ${r.name}: ${e.message}`);
    }
  }

  await browser.close();
})();
