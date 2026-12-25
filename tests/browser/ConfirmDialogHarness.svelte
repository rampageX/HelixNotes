<script lang="ts">
	import ConfirmDialog from '../../src/lib/components/ConfirmDialog.svelte';
	let open = $state(true);
	let info = $state(false);
	const mobile = new URLSearchParams(location.search).has('mobile');
	const choices: string[] = [];
	const choose = (choice: string) => () => { choices.push(choice); open = false; };
	Object.assign(window, { confirmDialogFixture: { choices, reopen: (asInfo = false) => { info = asInfo; open = true; } } });
</script>
{#if open && info}
	<ConfirmDialog title="Notebook exists" message="Rename one of them." cancelLabel="Close" oncancel={choose('cancel')} />
{:else if open}
	<ConfirmDialog
		title="A note with this name already exists"
		message="Replace it, or keep both notes?"
		confirmLabel="Replace"
		altLabel="Keep both"
		cancelLabel="Cancel"
		{mobile}
		onconfirm={choose('replace')}
		onalt={choose('keep_both')}
		oncancel={choose('cancel')}
	/>
{/if}
<style>
	:global(:root){--bg-primary:#fff;--bg-secondary:#f3f5f7;--bg-hover:#e7edf0;--text-primary:#20252b;--text-secondary:#626e79;--border-color:#ced6dc;}
</style>
