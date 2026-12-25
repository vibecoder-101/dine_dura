// Run with the local shop running and Playwright + Chromium installed.
// DINE_ORIGIN controls the source. PDF links always use the public storefront.
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs/promises';

async function exportCatalogs() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 1220, height: 1080 } });
    await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
    for (const query of ['', '?edition=bleached']) {
      await page.goto((process.env.DINE_ORIGIN || 'http://localhost:3002') + '/catalog' + query);
      await page.waitForSelector('.catPack', { state: 'attached' });
      const { file, count } = await page.evaluate(async () => {
        const root = document.querySelector('.catPage');
        document.body.replaceChildren(root);
        const file = root.querySelector('[download]').pathname.split('/').pop();
        root.querySelectorAll('a[href^="/"]').forEach(link => {
          link.href = 'https://dine-dura.vercel.app' + link.pathname + link.search;
        });
        // Print at source resolution, including images below the fold.
        await Promise.all(Array.from(root.querySelectorAll('img'), async img => {
          const original = new URL(img.src).searchParams.get('url');
          img.loading = 'eager';
          img.removeAttribute('srcset');
          if (original) img.src = original;
          await img.decode();
        }));
        await document.fonts.ready;
        const sheets = [...root.querySelectorAll('.catSheet')];
        for (const sheet of sheets) {
          const listings = [...sheet.querySelectorAll('.catPack')];
          if (listings.length === 2 && listings[0].querySelector('.catWords').getBoundingClientRect().bottom >
              listings[1].getBoundingClientRect().top) {
            throw Error('Pack rows overlap on ' + sheet.id);
          }
          const bottom = sheet.getBoundingClientRect().bottom;
          const limit = bottom - (sheet.matches('.catCover') ? 0 : 60);
          for (const child of sheet.querySelectorAll(':scope > *, .catWords, .catScene')) {
            if (child.getBoundingClientRect().bottom > limit)
              throw Error('Content overflow on ' + (sheet.id || sheet.className));
          }
        }
        document.title = 'Dine Dura | ' + root.dataset.edition;
        return { file, count: sheets.length };
      });
      const data = await page.pdf({ printBackground: true, preferCSSPageSize: true });
      await fs.writeFile(path.join(import.meta.dirname, '../public/downloads', file), data);
      console.log(file, count, 'sheets', data.length, 'bytes');
    }
  } finally {
    await browser.close();
  }
}

exportCatalogs().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
