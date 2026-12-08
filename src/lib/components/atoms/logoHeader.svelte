<script>
	import LogoMobileIcon from './icons/logoMobileIcon.svelte'
	import LogoDesktopIcon from './icons/logoDesktopIcon.svelte'
</script>

<a class="logo-header" href="/" aria-label="Vervoerregio Amsterdam, naar de homepagina">
	<span class="mobile-logo"><LogoMobileIcon /></span>
	<span class="desktop-logo"><LogoDesktopIcon /></span>
</a>

<style>
	a {
		color: var(--color-neutral-white);
		text-decoration: none;

		&:focus-visible {
			outline: 2px solid var(--color-neutral-white);
			outline-offset: 6px;
			border-radius: var(--border-radius-s);
		}
	}

	.desktop-logo {
		display: none;
	}

	@container header (min-width: 450px) {
		.mobile-logo {
			display: none;
		}

		.desktop-logo {
			display: block;
		}
	}
</style>
