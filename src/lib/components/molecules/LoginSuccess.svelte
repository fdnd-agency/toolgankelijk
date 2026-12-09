<script>
	import Icon from '$lib/components/atoms/icon.svelte';
</script>

<!-- full-screen confirmation shown right after a successful login (Figma frame 1).
     Visual only: the login page announces "Ingelogd" in its own status message. -->
<div class="login-success" aria-hidden="true">
	<span class="login-success__text">
		Ingelogd
		<span class="login-success__icon">
			<Icon showIcon={true} iconName="check" />
		</span>
	</span>
</div>

<style>
	.login-success {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: grid;
		place-items: center;
		background-color: var(--color-primary);
		color: var(--color-neutral-white);
		/* same names as the login button, so the button grows into this screen */
		view-transition-name: login-surface;
	}

	.login-success__text {
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
		font-size: 2.5rem;
		font-weight: 700;
		view-transition-name: login-status;
	}

	.login-success__icon {
		display: inline-flex;
	}
</style>
