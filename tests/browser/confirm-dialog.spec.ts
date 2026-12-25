import { expect, test } from '@playwright/test';

const choices = (page: import('@playwright/test').Page) =>
	page.evaluate(() => [...(window as any).confirmDialogFixture.choices]);
const reopen = (page: import('@playwright/test').Page, info = false) =>
	page.evaluate((asInfo) => (window as any).confirmDialogFixture.reopen(asInfo), info);

test('name conflict dialog offers replace, keep both and cancel, with cancel as the safe default', async ({ page }) => {
	await page.goto('/?fixture=confirm');
	const dialog = page.getByRole('alertdialog');
	await expect(dialog.getByRole('button')).toHaveText(['Cancel', 'Keep both', 'Replace']);
	await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();

	await page.keyboard.press('Escape');
	await expect(dialog).toHaveCount(0);
	await reopen(page);
	await page.mouse.click(5, 5);
	await expect(dialog).toHaveCount(0);
	await reopen(page);
	await dialog.getByRole('button', { name: 'Keep both' }).click();
	await reopen(page);
	await dialog.getByRole('button', { name: 'Replace' }).click();
	expect(await choices(page)).toEqual(['cancel', 'cancel', 'keep_both', 'replace']);
});

test('without a confirm action the dialog only informs and closes', async ({ page }) => {
	await page.goto('/?fixture=confirm');
	await page.getByRole('button', { name: 'Cancel' }).click();
	await reopen(page, true);
	const dialog = page.getByRole('alertdialog');
	await expect(dialog.getByRole('button')).toHaveText(['Close']);
	await dialog.getByRole('button', { name: 'Close' }).click();
	expect(await choices(page)).toEqual(['cancel', 'cancel']);
});

test('on a phone the three choices stack at full width, the main action on top', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 800 });
	await page.goto('/?fixture=confirm&mobile');
	const buttons = page.getByRole('alertdialog').getByRole('button');
	await expect(buttons).toHaveCount(3);
	const boxes = await buttons.evaluateAll((buttons) =>
		buttons.map((button) => { const r = button.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width }; }));
	const [cancel, keepBoth, replace] = boxes;
	expect(replace.y).toBeLessThan(keepBoth.y);
	expect(keepBoth.y).toBeLessThan(cancel.y);
	for (const box of boxes) {
		expect(box.x).toBe(replace.x);
		expect(box.width).toBe(replace.width);
	}
});
