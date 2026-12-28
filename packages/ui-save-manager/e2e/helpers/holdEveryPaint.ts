import {type Page} from '@playwright/test';

/**
 * A kept save reads no file, so its busy state is held where the load waits for the browser to paint it.
 */
export async function holdEveryPaint(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
  });
}
