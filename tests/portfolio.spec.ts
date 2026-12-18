import { test, expect, type Page } from '@playwright/test';

async function read(page: Page, text: string) {
  await page
    .locator('#content')
    .getByRole('link', { name: new RegExp(text, 'i') })
    .click();
  await page.waitForFunction(() => !document.querySelector('.stage')!.getAnimations().length);
}

test('the static pages keep local and external Markdown links distinct', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gabriel Araujo Rudy');
  await expect(page.locator('header')).not.toContainText('Memex');
  await expect(page.locator('header a')).toHaveAccessibleName('Profile');
  await expect(page.locator('.skills a')).toHaveCount(3);
  await page.getByRole('link', { name: /local-first/i }).click();
  await expect(page).toHaveURL(/\/niv\/$/);
  await expect(page.getByRole('link', { name: 'Visit Niv' })).toHaveAttribute(
    'href',
    'https://niv.md',
  );
  await expect(page.locator('#home')).toBeVisible();
  await page.close();
});

test('the same 3D stack returns a selected memory to the front', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.stage.rendered')).toBeVisible();
  const canvas = await page.locator('canvas').elementHandle();
  await read(page, 'Domain-driven');
  await read(page, 'built Niv');
  await expect(page.locator('#trail .count')).toHaveText('03');
  const { x, y, height, width } = (await page.locator('.stage').boundingBox())!;
  await page.mouse.move(x + 50, y + 30);
  await page.mouse.down();
  await page.mouse.move(x + 280, y + 30, { steps: 6 });
  await expect(page.locator('.stage')).toHaveClass(/ready/);
  await expect(page.locator('.stage')).not.toHaveClass(/reverse/);
  await page.mouse.up();
  await expect(page.locator('#choose')).toBeVisible();
  await page.mouse.move(x + width / 2, y + height * 0.43);
  await expect(page.locator('.preview h2')).toContainText('reasoning');
  await page.mouse.click(x + width / 2, y + height * 0.43);
  await expect(page.locator('#spread')).toBeVisible();
  expect(await canvas!.evaluate((node) => node === document.querySelector('canvas'))).toBe(true);
  expect(await page.evaluate(() => history.state.deck)).toEqual(['index', 'niv', 'vectorvest']);
  await expect(page.locator('#trail .count')).toHaveText('04');
  await expect(page.locator('#location')).toHaveText('Memory 03');
  await page.goBack();
  await expect(page).toHaveURL(/\/niv\/$/);
  expect(await page.evaluate(() => history.state.deck)).toEqual(['index', 'vectorvest', 'niv']);
  expect(errors).toEqual([]);
});

test('theme and trail support keyboard, reload and repeated visits', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('radio', { name: 'Light' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await read(page, 'Domain-driven');
  await read(page, 'built Niv');
  await read(page, 'VectorVest');
  const order = ['index', 'niv', 'vectorvest'];
  expect(await page.evaluate(() => history.state.deck)).toEqual(order);
  await expect(page.locator('#spread .count')).toHaveText('03');
  await expect(page.locator('#trail .count')).toHaveText('04');
  await expect(page.locator('#location')).toHaveText('Memory 03');
  await page.goBack();
  expect(await page.evaluate(() => history.state.deck)).toEqual(['index', 'vectorvest', 'niv']);
  await page.goForward();
  await page.reload();
  expect(await page.evaluate(() => history.state.deck)).toEqual(order);
  await page.locator('#spread').click();
  await expect(page.locator('.preview .meta')).toContainText('03 / 03');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
  await expect(page.locator('#location')).toHaveText('Memory 03');
  await page.locator('#trail').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('Memory trail');
  await expect(dialog.locator('[aria-current=step]')).toContainText('VectorVest');
  await page.keyboard.press('Escape');
  await expect(page.locator('#trail')).toBeFocused();
  await page.locator('#trail').click();
  await dialog.getByRole('button', { name: /02 VectorVest/ }).click();
  await expect(page.locator('#spread .count')).toHaveText('02');
  await expect(page.locator('#location')).toHaveText('Memory 02');
  await page.locator('#back').click();
  await expect(page).toHaveURL('/');
});

test('small touch screens can promote a card without WebGL', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 780 }, hasTouch: true });
  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(type: string, options: unknown) {
        return type === 'webgl2' ? null : Reflect.apply(context, this, [type, options]);
      },
    });
  });
  await page.goto('/');
  await read(page, '3D web');
  await page.locator('#spread').tap();
  await page.locator('#fallback button').first().tap();
  await expect(page.locator('#trail .count')).toHaveText('03');
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.close();
});

test('a late 3D download preserves an open list and enables the next touch shuffle', async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  let resume!: () => void;
  const ready = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route('**/_astro/renderer.*.js', async (request) => {
    await ready;
    await request.continue();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await read(page, 'Local-first');
  await page.locator('#spread').tap();
  await expect(page.locator('#fallback')).toBeVisible();
  resume();
  await expect(page.locator('.stage.rendered')).toHaveCount(1);
  await expect(page.locator('.stage')).toBeHidden();
  await page.locator('#fallback button').first().tap();
  await expect(page.locator('.stage')).toBeVisible();
  await page.locator('#spread').tap();
  await expect(page.locator('#fallback')).toBeHidden();
  await page.getByLabel('Previous card').tap();
  await page.locator('#choose').tap();
  await expect(page).toHaveURL(/\/niv\/$/);
  await expect(page.locator('#trail .count')).toHaveText('04');
  await page.close();
});

test('quick flicks, slow drags and View stack use the same 960 ms turn', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.stage.rendered')).toBeVisible();
  await page.locator('.loading').waitFor({ state: 'detached' });
  const now = new Date('2026-01-01T10:00:00Z');
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(+now + 1000));
  const stage = page.locator('.stage');
  const { x, y } = (await stage.boundingBox())!;
  for (const distance of [480, -130, 0]) {
    if (distance) {
      await page.mouse.move(x + 240, y + 30);
      await page.mouse.down();
      await page.mouse.move(x + 240 + distance, y + 30);
      if (distance < 0) await page.clock.fastForward(1500);
      expect(await stage.evaluate((el) => el.classList.contains('reverse'))).toBe(false);
      await page.mouse.up();
    } else {
      await page.locator('#spread').dispatchEvent('click');
    }
    await page.clock.fastForward(480);
    expect(await stage.evaluate((el) => el.classList.contains('reverse'))).toBe(true);
    await page.clock.fastForward(440);
    expect(await page.locator('#choose').isVisible()).toBe(false);
    await page.clock.fastForward(60);
    expect(await page.locator('#choose').isVisible()).toBe(true);
    await page.keyboard.press('Escape');
    await page.clock.fastForward(800);
  }
});
