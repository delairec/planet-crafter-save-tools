import {type Page} from '@playwright/test';

declare global {
  interface Window {
    releaseTheHeldPaints(): void;
  }
}

export async function holdEveryPaint(page: Page): Promise<void> {
  await page.evaluate(() => {
    const requestPaint = window.requestAnimationFrame.bind(window);
    const paintsReleased = new Promise<void>((resolve) => {
      window.releaseTheHeldPaints = resolve;
    });

    window.requestAnimationFrame = (paint) => {
      void paintsReleased.then(() => requestPaint(paint));
      return 0;
    };
  });
}

export async function releaseTheHeldPaints(page: Page): Promise<void> {
  await page.evaluate(() => window.releaseTheHeldPaints());
}

export async function failEveryPaintOfTheOpenPage(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.requestAnimationFrame = () => {
      throw new Error('The paint is out of reach');
    };
  });
}
