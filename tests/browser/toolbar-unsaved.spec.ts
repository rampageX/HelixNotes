import { expect, test } from '@playwright/test';

// The Unsaved label must not change the toolbar's height in a narrow pane: it made the toolbar
// wrap, so the note jumped down while a save was pending and back up after it. It must not cover
// the title either. The width at which the label tipped the row over depends on fonts, so a range
// of widths is checked, each time comparing the editor's position with the label pending and not.
test('the Unsaved label neither moves the note nor covers the title in a desktop editor', async ({ page }) => {
	await page.setViewportSize({ width: 900, height: 700 });
	await page.goto('/?fixture=typewriter&mode=rich');
	const editor = page.locator('.tiptap[contenteditable=true]');
	const label = page.locator('.save-indicator');
	await expect(editor).toContainText('Paragraph 1');
	// The scroll area's top edge moves when the toolbar above it changes height.
	const top = () => page.locator('.editor-body').evaluate((element) => element.getBoundingClientRect().top);
	await expect(label).toBeHidden();
	await editor.press('Control+End');
	await page.keyboard.insertText('x');
	await expect(label).toBeVisible();
	for (let width = 300; width <= 900; width += 20) {
		await page.setViewportSize({ width, height: 700 });
		const shown = await top();
		await label.evaluate((element) => element.classList.remove('pending'));
		const saved = await top();
		await label.evaluate((element) => element.classList.add('pending'));
		expect(shown, `width ${width}`).toBe(saved);
		const [title, mark] = await Promise.all([page.locator('.editor-title input').boundingBox(), label.boundingBox()]);
		const overlaps = mark!.x < title!.x + title!.width && title!.x < mark!.x + mark!.width
			&& mark!.y < title!.y + title!.height && title!.y < mark!.y + mark!.height;
		expect(overlaps, `width ${width}`).toBe(false);
	}
});
