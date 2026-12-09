<script>
	import LogoMobileIcon from './icons/LogoMobileIcon.svelte'
	import LogoDesktopIcon from './icons/LogoDesktopIcon.svelte'
</script>

<a class="logo-header" href="/" aria-label="Vervoerregio Amsterdam, naar de homepagina">
	<span class="mobile-logo"><LogoMobileIcon /></span>
	<span class="desktop-logo"><LogoDesktopIcon /></span>
</a>

<style>
	a {
		/* fallback for browsers without contrast-color() */
		color: var(--color-neutral-white);
		/* black on a light header, white on a dark header */
		color: contrast-color(var(--header-bg));
		transition: color 0.2s ease;
		text-decoration: none;

		&:focus-visible {
			outline: 2px solid currentColor;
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
