// Draws placeholder app icons with the Chromium that is already installed. Replace with your art.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch();
  for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0;display:grid;place-items:center;width:${size}px;height:${size}px;background:linear-gradient(135deg,#6B4DF5,#9D86FF)">
      <div style="font-size:${size * 0.55}px;line-height:1">⭐</div></body>`);
    await page.screenshot({ path: path.join(__dirname, '../public/icons', name + '.png') });
    await page.close();
  }
  await browser.close();
})();
