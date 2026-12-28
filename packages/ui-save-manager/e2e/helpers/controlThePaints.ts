import {type Page} from '@playwright/test';

/**
 * A kept save reads no file, so its busy state is held where the load waits for the browser to paint it.
 */
export async function holdEveryPaint(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
  });
}

/**
 * Fails a load in the page already open: a script replaced by failEveryCallOf after a first visit is not fetched
 * again by an engine that holds it in its cache.
 */
export async function failEveryPaint(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.requestAnimationFrame = () => {
      throw new Error('The paint is out of reach');
    };
  });
}
