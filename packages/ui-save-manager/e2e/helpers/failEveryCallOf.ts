import {type Page} from '@playwright/test';

export async function failEveryCallOf(page: Page, controllerMethodName: string, cause: string): Promise<void> {
  await page.route((url) => url.pathname.endsWith('.js'), async (route) => {
    const response = await route.fetch();
    const script = await response.text();

    await route.fulfill({
      response,
      body: script.replace(
        `async ${controllerMethodName}(`,
        `async ${controllerMethodName}(){throw new Error(${JSON.stringify(cause)})}async replaced(`
      )
    });
  });
}
