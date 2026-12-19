import { expect, test } from '@playwright/test';

// Pasting Markdown in the source and Live Preview editors must land in that editor. It used to be
// rendered into the hidden rich editor, so pasting an image link did nothing.
for (const mode of ['source', 'live']) {
	test(`pasting an image link in ${mode} mode inserts it as text`, async ({ page }) => {
		await page.goto(`/?fixture=typewriter&mode=${mode}`);
		const editor = page.locator('.cm-content[contenteditable=true]');
		await expect(editor).toContainText('Paragraph 1');
		await editor.press('Control+End');
		await page.evaluate(() => {
			const data = new DataTransfer();
			data.setData('text/plain', '![Photo](assets/photo.png)');
			document.querySelector('.cm-content')!.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
		});
		// The caret stays on the pasted line, so Live Preview shows its Markdown there too.
		await expect(editor).toContainText('Paragraph 48![Photo](assets/photo.png)');
	});
}
