<script>
	import { page } from '$app/stores';
	import Icon from '$lib/components/atoms/icon.svelte';
	import { links } from '$lib/links.js';
</script>

<nav>
	{#each links as link}
		<a href={link.href} aria-current={$page.url.pathname === link.href ? 'page' : undefined}>
			<Icon showIcon={true} iconName={link.iconName} size="small" />
			<!-- the Account label is where "Ingelogd" lands in the login transition -->
			<span class:nav-account-label={link.href === '/account'}>{link.label}</span>
		</a>
	{/each}
</nav>

<style>
	nav {
		display: none;

		@container header (min-width: 700px) {
			display: flex;
			flex: 1;
			align-items: center;
			gap: var(--gap-big);
		}
	}

	a {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 0.2em;
		padding: 0.2em 0;
		font-size: clamp(1.1em, 2dvw, 1.3em);
		/* fallback for browsers without contrast-color() */
		color: var(--color-neutral-white);
		/* black on a light header, white on a dark header */
		color: contrast-color(var(--header-bg));
		text-decoration: none;
		transition:
			scale 0.1s ease,
			color 0.2s ease;

		&:last-of-type {
			margin-left: auto;
		}

		&:active {
			scale: 0.95;
		}

		&:focus-visible {
			outline: 2px solid currentColor;
			outline-offset: 6px;
			border-radius: var(--border-radius-s);
		}

		&::after {
			content: '';
			position: absolute;
			inset: 100% 0 auto;
			height: 2px;
            transition: background 0.1s ease;
		}

		@media (pointer: fine) {
			&:hover::after {
				background: currentColor;
			}
		}

		&[aria-current='page']::after {
			height: 3px;
			background: currentColor;
		}
	}
</style>
