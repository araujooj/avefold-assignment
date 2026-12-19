import { test, expect, type Locator, type Page } from '@playwright/test';

async function read(page: Page, text: string) {
  await page
    .locator('#content')
    .getByRole('link', { name: new RegExp(text, 'i') })
    .click();
  await page.waitForFunction(() => !document.querySelector('.stage')!.getAnimations().length);
}

async function checkTrail(page: Page, names: string[]) {
  const count = String(names.length).padStart(2, '0');
  await expect(page.locator('#trail .count')).toHaveText(count);
  await expect(page.locator('#spread .count')).toHaveText(count);
  await expect(page.locator('#trail .marks i')).toHaveCount(Math.min(names.length, 5));
  await page.locator('#trail').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('Memory trail');
  await expect(dialog.locator('li button')).toHaveText(
    names.map(
      (name, i) =>
        String(i + 1).padStart(2, '0') + name + (i === names.length - 1 ? 'Current' : ''),
    ),
  );
  await expect(dialog.locator('[aria-current=step]')).toContainText(names.at(-1)!);
  return dialog;
}

test('the static pages keep local and external Markdown links distinct', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gabriel Araujo Rudy');
  await expect(page.locator('header')).not.toContainText('Memex');
  await expect(page.locator('header .brand')).toHaveAccessibleName('Profile');
  await expect(page.locator('.skills a')).toHaveCount(3);
  await page.getByRole('link', { name: /local-first/i }).click();
  await expect(page).toHaveURL(/\/niv\/$/);
  await expect(page.locator('.stage .graphic > .company-logo')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Visit Niv' })).toHaveAttribute(
    'href',
    'https://niv.md',
  );
  await expect(page.locator('#home')).toBeVisible();
  await page.close();
});

test('project and contact shortcuts work across themes and viewport sizes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto('/');
  const repo = page.getByRole('link', { name: /project on GitHub/ });
  await expect(repo).toHaveAttribute('href', 'https://github.com/araujooj/avefold-assignment');
  await expect(repo).toHaveAttribute('target', '_blank');
  const contact = page.getByRole('link', { name: 'Contact now' });
  const label = contact.getByText('Contact now');
  await expect(contact).toHaveAttribute('href', 'mailto:gabrielrudy575@gmail.com');
  await expect(contact).toHaveCSS('background-color', 'rgb(24, 61, 225)');
  await expect(contact).toHaveCSS('position', 'fixed');
  await expect(label).toHaveCSS('opacity', '0');
  const closed = (await contact.boundingBox())!;
  expect(closed.width).toEqual(closed.height);
  expect(850 - closed.y - closed.height).toBe(87);
  await contact.hover();
  await expect(label).toHaveCSS('opacity', '1');
  const open = (await contact.boundingBox())!;
  expect(open.x).toBeLessThan(closed.x);
  expect(open.x + open.width).toBeCloseTo(closed.x + closed.width);
  await page.getByRole('radio', { name: 'Dark' }).click();
  await expect(contact).toHaveCSS('background-color', 'rgb(227, 252, 84)');
  await expect(label).toHaveCSS('opacity', '0');
  await repo.focus();
  await page.keyboard.press('Tab');
  await expect(contact).toBeFocused();
  await expect(label).toHaveCSS('opacity', '1');
  await page.keyboard.press('Tab');
  await expect(label).toHaveCSS('opacity', '0');
  await expect(label).toHaveCSS('max-width', '0px');
  await page.setViewportSize({ width: 320, height: 568 });
  const mobile = (await contact.boundingBox())!;
  expect(mobile.width).toBe(44);
  expect(mobile.x + mobile.width).toBeCloseTo(320 * 0.96, 1);
  expect(568 - mobile.y - mobile.height).toBe(16);
  await page.locator('footer').evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await expect(contact).toBeInViewport({ ratio: 1 });
  expect((await contact.boundingBox())!.y).toBe(mobile.y);
  const jump = (await page.locator('footer .work-jump').boundingBox())!;
  expect(jump.x + jump.width).toBeLessThan(mobile.x);
});

test('the profile index follows reading position without adding visits', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const index = page.getByRole('navigation', { name: 'Career timeline' });
  const current = index.locator('[aria-current=location]');
  await expect(index.getByRole('link')).toHaveCount(7);
  const logos = page.locator('.work-entries .company-logo');
  await expect(logos).toHaveCount(7);
  await expect
    .poll(() =>
      logos.evaluateAll((images) =>
        images.every((image) => {
          const print = image.closest('.work-print')!.getBoundingClientRect();
          const mark = image.getBoundingClientRect();
          return (
            image instanceof HTMLImageElement &&
            image.naturalWidth > 0 &&
            Math.abs(mark.y + mark.height / 2 - print.y - print.height / 2) < 1 &&
            Math.abs(mark.x + mark.width / 2 - print.x - print.width / 2) < 1
          );
        }),
      ),
    )
    .toBe(true);
  await page.locator('.work-jump').click();
  await expect(current).toContainText('Niv');
  await page.locator('#work-confi').evaluate((el) => el.scrollIntoView());
  await expect(current).toContainText('Confi');
  await expect(index).toBeInViewport({ ratio: 1 });
  await index.getByRole('link', { name: /VectorVest/ }).click();
  await expect(current).toContainText('VectorVest');
  await expect(page.locator('#trail .count')).toHaveText('01');
  const position = await page.evaluate(() => scrollY);
  await page.getByRole('link', { name: 'How we documented decisions' }).click();
  await expect(page).toHaveURL('/vectorvest/');
  await expect(index).toBeHidden();
  await expect(page.locator('#trail .count')).toHaveText('02');
  await expect(page.locator('#content h1')).toBeInViewport();
  await page.locator('#back').click();
  await expect(page).toHaveURL('/');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(position);
  await expect(current).toContainText('VectorVest');
  await page.getByRole('link', { name: 'Back to card' }).click();
  await expect(page.locator('#content h1')).toBeFocused();
  await expect(page.locator('#spread')).toBeInViewport();
  await expect(page.locator('#trail .count')).toHaveText('01');
  expect(await page.evaluate(() => history.state.route)).toEqual(['index']);
});

test('every company opens its own illustrated memory from the work index', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const jobs = page.locator('.work-entries section');
  await expect(jobs).toHaveCount(7);
  for (const [i, job] of (await jobs.all()).entries()) {
    if (i === 3) await page.setViewportSize({ width: 375, height: 812 });
    const id = (await job.getAttribute('id'))!.replace(/^work-/, '');
    const logo = await job.locator('.company-logo').getAttribute('src');
    await job.locator('.story-link').click();
    await expect(page).toHaveURL('/' + id + '/');
    await expect(page.locator('#trail .count')).toHaveText('02');
    const graphic = page.locator('.stage .graphic');
    await expect(graphic.locator('> .company-drawing')).toHaveAttribute(
      'src',
      '/figures/' + id + '.svg',
    );
    await expect(graphic.locator('> .company-logo')).toHaveAttribute('src', logo!);
    await expect
      .poll(() =>
        graphic.evaluate((element) => {
          const frame = element.getBoundingClientRect();
          const mark = element.querySelector('.company-logo')!.getBoundingClientRect();
          return (
            mark.width > 0 &&
            Array.from(element.querySelectorAll('img')).every((img) => img.naturalWidth > 0) &&
            Math.abs(mark.x + mark.width / 2 - frame.x - frame.width / 2) < 1 &&
            Math.abs(mark.y + mark.height / 2 - frame.y - frame.height / 2) < 1
          );
        }),
      )
      .toBe(true);
    await page.goBack();
    await expect(page).toHaveURL('/');
  }
});

test('linked company memories can be brought back from the stack', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/confi/');
  await expect(page.locator('.stage.rendered')).toBeVisible();
  await read(page, 'Sekr');
  await read(page, 'Niv');
  await page.locator('#spread').click();
  await page.getByRole('button', { name: 'Previous card' }).click();
  await page.locator('#choose').click();
  await expect(page).toHaveURL('/sekr/');
  await expect(page.locator('.stage .graphic > .company-drawing')).toHaveAttribute(
    'src',
    '/figures/sekr.svg',
  );
  await checkTrail(page, ['Confi', 'Niv', 'Sekr']);
});

test('mobile timeline reveals the active company and keeps the card within reach', async ({
  browser,
}) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true });
  await page.goto('/');
  await page.locator('.work-jump').tap();
  await expect(page.locator('#work-title')).toBeInViewport();
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const active = page.locator('#work [aria-current=location]');
  await expect(active).toContainText('Unimble');
  await expect(page.locator('#work-unimble')).toContainText('Apr 2019 – Mar 2020');
  await expect(page.locator('#work-unimble')).toContainText('Junior Frontend Developer');
  await expect(active).toBeInViewport({ ratio: 0.98 });
  await expect(page.locator('.back-to-card')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.locator('.back-to-card').tap();
  await expect(page.locator('#content h1')).toBeInViewport();
  await page.close();
});

test('ASCII background updates in place and stays still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.loading').waitFor({ state: 'detached' });
  const canvas = page.locator('.gradient-ascii-canvas');
  await expect(canvas).toHaveAttribute('data-ready', 'true');
  await expect(canvas).toHaveCSS('pointer-events', 'none');
  const original = await canvas.elementHandle();
  const sample = () => page.screenshot({ clip: { x: 8, y: 440, width: 150, height: 150 } });
  const light = await sample();
  await page.mouse.move(80, 510);
  expect((await sample()).equals(light)).toBe(true);
  await page.getByRole('radio', { name: 'Dark' }).click();
  await expect.poll(async () => (await sample()).equals(light)).toBe(false);
  await page.getByRole('radio', { name: 'Light' }).click();
  await expect.poll(async () => (await sample()).equals(light)).toBe(true);
  await read(page, 'Local-first');
  await expect(page.locator('.work-jump')).toBeHidden();
  expect(
    await original!.evaluate((node) => node === document.querySelector('.gradient-ascii-canvas')),
  ).toBe(true);
});

test('the ASCII horizon ends at the Work Index link and scrolls away with the card', async ({
  page,
}) => {
  await page.goto('/');
  const field = page.locator('.gradient-ascii-container');
  const grid = page.locator('.draft-grid');
  await expect(grid).toHaveCSS('pointer-events', 'none');
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(field).toBeInViewport();
    await expect(grid).toBeInViewport();
    await expect(page.locator('footer')).toHaveText('Work Index');
    await expect(page.locator('footer .scale')).toHaveCount(2);
    await expect(page.locator('footer .work-jump')).toHaveCSS('color', 'rgb(227, 252, 84)');
    await expect(page.locator('footer')).toHaveCSS('background-color', 'rgb(10, 20, 42)');
    const background = (await field.boundingBox())!;
    const footer = (await page.locator('footer').boundingBox())!;
    expect(Math.abs(background.y + background.height - footer.y - footer.height)).toBeLessThan(1);
    await page.locator('#work').evaluate((el) => el.scrollIntoView());
    await expect(grid).not.toBeInViewport();
    await expect(field).not.toBeInViewport();
  }
});

test('profile keeps one accessible skill row and adapts the theme labels to screen width', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.place .flag')).toHaveText('🇧🇷');
  await expect(page.locator('.bio')).toContainText('7+ years of experience');
  await expect(page.locator('.bio')).toContainText('TypeScript, React, and Node.js');
  const pills = page.getByRole('navigation', { name: 'Technical skills' }).getByRole('link');
  await expect(pills).toHaveText(['DDD', 'Local-first', '3D web']);
  await expect(pills.locator('svg use')).toHaveCount(6);
  for (const width of [320, 360, 375, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 860 });
    const tops = await pills.evaluateAll((links) =>
      links.map((link) => link.getBoundingClientRect().top),
    );
    expect(new Set(tops).size, 'Rows at ' + width + 'px').toBe(1);
    const mobile = width <= 760;
    await expect(page.locator('.themes').getByText('Light')).toBeVisible({ visible: !mobile });
    await expect(page.getByRole('radio', { name: 'Dark' })).toBeVisible();
    await expect(pills).toHaveCount(3);
    await expect
      .poll(() => page.locator('.skills').evaluate((el) => el.scrollWidth > el.clientWidth))
      .toBe(mobile);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.locator('.bio').getByRole('link', { name: 'Niv' }).click();
  await expect(page).toHaveURL('/niv/');
  await expect(page.locator('.place .flag')).toBeHidden();
  await page.goBack();
  await expect(page.locator('.place .flag')).toBeVisible();
});

function centeredPill(rail: Locator) {
  return rail.evaluate((row) => {
    const center = row.scrollLeft + row.clientWidth / 2;
    const pill = Array.from(row.querySelectorAll<HTMLAnchorElement>('a:not([aria-hidden])')).find(
      (a) => Math.abs(a.offsetLeft + a.offsetWidth / 2 - center) < 1.5,
    );
    return pill?.textContent?.trim();
  });
}

test('the wheel loops the pills only while the pointer is over the carousel', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 710 });
  await page.goto('/');
  await page.locator('.loading').waitFor({ state: 'detached' });
  const rail = page.locator('.stage .skills');
  await rail.hover();
  const before = await page.evaluate(() => scrollY);
  await expect.poll(() => centeredPill(rail)).toBe('Local-first');
  for (const [i, label] of [
    '3D web',
    'DDD',
    'Local-first',
    'DDD',
    '3D web',
    'Local-first',
  ].entries()) {
    await page.mouse.wheel(0, i < 3 ? 100 : -100);
    await expect.poll(() => centeredPill(rail)).toBe(label);
  }
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await page.mouse.move(10, 200);
  await page.mouse.wheel(0, 100);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
});

test('touch swipes loop through the skills without turning the card', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 820 }, hasTouch: true });
  await page.goto('/');
  await page.locator('.loading').waitFor({ state: 'detached' });
  await page.getByRole('radio', { name: 'Dark' }).tap();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const rail = page.locator('.stage .skills');
  const bounds = (await rail.boundingBox())!;
  const x = bounds.x + bounds.width / 2,
    y = bounds.y + bounds.height / 2;
  const touch = await page.context().newCDPSession(page);
  await expect.poll(() => centeredPill(rail)).toBe('Local-first');
  const steps = ['3D web', 'DDD', 'Local-first', 'DDD', '3D web', 'Local-first'];
  for (const [i, name] of steps.entries()) {
    const direction = i < 3 ? 1 : -1;
    for (let step = 0; step <= 8; step++) {
      await touch.send('Input.dispatchTouchEvent', {
        type: step ? 'touchMove' : 'touchStart',
        touchPoints: [{ x: x + direction * (4 - step) * 15, y }],
      });
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => centeredPill(rail)).toBe(name);
  }
  await expect(page.locator('#spread')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#trail .count')).toHaveText('01');
  await page.touchscreen.tap(x, y);
  await expect(page).toHaveURL('/niv/');
  await page.close();
});

test('stack controls center the action and the close button sits under the theme picker', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.stage.rendered')).toBeVisible();
  const close = page.getByRole('button', { name: 'Close stack' });
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 780 });
    await page.locator('#spread').click();
    await expect(close).toBeInViewport({ ratio: 1 });
    const picker = (await page.locator('.themes').boundingBox())!;
    const x = (await close.boundingBox())!;
    const action = (await page.locator('#choose').boundingBox())!;
    expect(Math.abs(action.x + action.width / 2 - width / 2)).toBeLessThan(1);
    expect(Math.abs(x.x + x.width - picker.x - picker.width)).toBeLessThan(1);
    expect(x.y).toBeGreaterThan(picker.y + picker.height);
    await close.click();
    await expect(close).toBeHidden();
    await expect(page.locator('#spread')).toBeFocused();
  }
});

test('a mobile drag moves several 3D cards before release and keeps controls within reach', async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 360, height: 780 },
    hasTouch: true,
    isMobile: true,
  });
  await page.goto('/');
  await page.evaluate(() =>
    history.replaceState(
      {
        route: ['vectorvest', 'bundleiq', 'niv', 'connected-writing', 'index'],
      },
      '',
    ),
  );
  await page.reload();
  await expect(page.locator('.stage.rendered')).toBeVisible();
  await page.locator('#spread').tap();
  const controls = page.locator('.controls');
  const counter = page.locator('.preview .meta');
  await expect(counter).toContainText('05 / 05');
  await expect(controls).toBeInViewport({ ratio: 1 });
  const touch = await page.context().newCDPSession(page);
  const deck = (await page.locator('.deck').boundingBox())!;
  const y = deck.y + deck.height / 2;
  const drag = async (from: number, to: number, count: string) => {
    for (let i = 0; i <= 8; i++) {
      await touch.send('Input.dispatchTouchEvent', {
        type: i === 0 ? 'touchStart' : 'touchMove',
        touchPoints: [{ x: from + ((to - from) * i) / 8, y }],
      });
    }
    await expect(counter).toContainText(count);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.locator('#spread')).toHaveAttribute('aria-expanded', 'true');
  };
  await drag(40, 260, '03 / 05');
  await drag(90, 192, '02 / 05');
  await expect(counter).toContainText('bundleIQ');
  const buttons = (await controls.boundingBox())!;
  expect(buttons.y - deck.y - deck.height).toBeLessThan(36);
  expect(buttons.y).toBeGreaterThan(deck.y + deck.height);
  await drag(265, 60, '04 / 05');
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(controls).toBeInViewport({ ratio: 1 });
  await page.locator('#choose').tap();
  await expect(page).toHaveURL('/connected-writing/');
  await expect(page.locator('#spread')).toBeVisible();
  await page.close();
});

test('the same 3D stack returns a selected memory to the front', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.stage.rendered')).toBeVisible();
  const canvas = await page.locator('.stage canvas').elementHandle();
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
  expect(await canvas!.evaluate((node) => node === document.querySelector('.stage canvas'))).toBe(
    true,
  );
  await checkTrail(page, ['Profile', 'Niv', 'VectorVest']);
  await page.keyboard.press('Escape');
  await expect(page.locator('#location')).toHaveText('Memory 03');
  await page.goBack();
  await expect(page).toHaveURL(/\/niv\/$/);
  await checkTrail(page, ['Profile', 'VectorVest', 'Niv']);
  await page.keyboard.press('Escape');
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
  const order = ['Profile', 'Niv', 'VectorVest'];
  await checkTrail(page, order);
  await page.keyboard.press('Escape');
  await expect(page.locator('#location')).toHaveText('Memory 03');
  await page.goBack();
  await checkTrail(page, ['Profile', 'VectorVest', 'Niv']);
  await page.keyboard.press('Escape');
  await page.goForward();
  await page.reload();
  await page.locator('#spread').click();
  await expect(page.locator('.preview .meta')).toContainText('03 / 03');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
  await expect(page.locator('#location')).toHaveText('Memory 03');
  const dialog = await checkTrail(page, order);
  await page.keyboard.press('Escape');
  await expect(page.locator('#trail')).toBeFocused();
  await page.locator('#trail').click();
  await dialog.getByRole('button', { name: /02 Niv/ }).click();
  await expect(page).toHaveURL('/niv/');
  await expect(page.locator('#location')).toHaveText('Memory 03');
  await page.locator('#back').click();
  await expect(page).toHaveURL('/vectorvest/');
  await expect(page.locator('#location')).toHaveText('Memory 02');
  await page.locator('#home').click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('#trail .count')).toHaveText('01');
});

test('eight visits share three memories and retrace the actual browser steps', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/niv/');
  await page.locator('header .brand').click();
  await read(page, 'Local-first');
  await read(page, 'VectorVest');
  await read(page, 'built Niv');
  await page.locator('header .brand').click();
  await read(page, 'Local-first');
  await page.locator('header .brand').click();
  await page.reload();
  const dialog = await checkTrail(page, ['VectorVest', 'Niv', 'Profile']);
  await dialog.getByRole('button', { name: /01 VectorVest/ }).click();
  await expect(page).toHaveURL('/vectorvest/');
  await expect(page.locator('#location')).toHaveText('Memory 03');
  await checkTrail(page, ['Profile', 'Niv', 'VectorVest']);
  await page.goForward();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL('/niv/');
  await checkTrail(page, ['Profile', 'VectorVest', 'Niv']);
});

test('old sessions restore from visits even when their saved deck disagrees', async ({ page }) => {
  await page.goto('/niv/');
  await page.evaluate(() =>
    history.replaceState(
      {
        route: ['index', 'niv', 'vectorvest', 'niv'],
        deck: ['index', 'niv', 'niv'],
      },
      '',
    ),
  );
  await page.reload();
  await expect(page.locator('#location')).toHaveText('Memory 03');
  await checkTrail(page, ['Profile', 'VectorVest', 'Niv']);
});

test('the standalone card study uses the same trail order and counts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(new URL('../card-study.html', import.meta.url).href);
  await read(page, 'Domain-driven');
  await read(page, 'built Niv');
  await read(page, 'VectorVest');
  await checkTrail(page, ['Profile', 'Niv', 'VectorVest']);
  await page.locator('dialog li button').first().click();
  await expect(page.locator('#trail .count')).toHaveText('01');
  await expect(page.locator('#spread .count')).toHaveText('01');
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
  await expect(page.locator('.gradient-ascii-canvas')).not.toHaveAttribute('data-ready', 'true');
  await read(page, '3D web');
  await page.locator('#spread').tap();
  await page.locator('#fallback button').first().tap();
  await expect(page.locator('#trail .count')).toHaveText('02');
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
  await expect(page.locator('#trail .count')).toHaveText('02');
  await page.close();
});

test('quick flicks, slow drags and View stack use 450 ms for both opening and returning', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.stage.rendered')).toBeVisible();
  await page.locator('.loading').waitFor({ state: 'detached' });
  await read(page, 'Local-first');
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
    await page.clock.fastForward(225);
    expect(await stage.evaluate((el) => el.classList.contains('reverse'))).toBe(true);
    await page.clock.fastForward(205);
    expect(await page.locator('#choose').isVisible()).toBe(false);
    await page.clock.fastForward(40);
    expect(await page.locator('#choose').isVisible()).toBe(true);
    if (distance > 0) {
      await page.keyboard.press('Escape');
    } else {
      if (distance === 0) {
        await page.keyboard.press('ArrowLeft');
        await page.clock.fastForward(250);
      }
      await page.locator('#choose').dispatchEvent('click');
    }
    await page.clock.fastForward(430);
    expect(await page.locator('#spread').getAttribute('aria-expanded')).toBe('true');
    await page.clock.fastForward(40);
    expect(await page.locator('#spread').getAttribute('aria-expanded')).toBe('false');
    await expect(page).toHaveURL(distance === 0 ? '/' : '/niv/');
  }
});
