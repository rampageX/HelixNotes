import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });

// The first note the rich editor shows must carry its attributes. They were lost when the
// editor was created (TipTap spread a function into an object), so on mobile the first note
// had no side padding until another note was loaded (and later loads dropped role=textbox).
test('the first note opened in the mobile rich editor has its class, spellcheck and padding', async ({ page }) => {
	await page.addInitScript(() => {
		Object.assign(window, { __HELIX_PLATFORM__: { mobile: true, android: true, ios: false } });
	});
	await page.goto('/?fixture=typewriter&mode=rich&bare');
	const editor = page.locator('.tiptap[contenteditable=true]');
	await expect(editor).toContainText('Paragraph 1');
	await expect(editor).toHaveClass(/\beditor-content\b/);
	// Re-applying the old function attributes later replaced TipTap's own role instead.
	await expect(editor).toHaveAttribute('role', 'textbox');
	await expect(editor).toHaveAttribute('spellcheck', 'false');
	await expect(editor).toHaveCSS('padding-left', '16px');
	await expect(editor).toHaveCSS('padding-right', '16px');
});
