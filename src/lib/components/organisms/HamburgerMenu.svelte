<script>
	// page checking the active page
	import { page } from '$app/stores';
	import NavButton from '../molecules/navButton.svelte';
	import Icon from '$lib/components/atoms/icon.svelte';
	import { links } from '$lib/links.js';

	const menuId = 'mobile-nav-menu';

	// true while the menu is open, used to swap the button icon and label
	let open = $state(false);

	// updates `open` whenever the menu opens or closes
	function updateOpenState(event) {
		open = event.newState === 'open';
	}

	// closes the hamburgermenu when a link is clicked
	function closeMenu() {
		document.getElementById(menuId)?.hidePopover();
	}
</script>

<!-- the aria-label and icon follow the menu state -->
<NavButton
	target={menuId}
	aria={open ? 'Sluit menu' : 'Open menu'}
	showIcon={true}
	iconName={open ? 'cross' : 'menu'}
	variant="secondary"
	effect="hamburger"
	size="small"
/>

<nav popover="auto" id={menuId} class="hamburger-menu" ontoggle={updateOpenState}>
	{#each links as link}
		<a href={link.href} onclick={closeMenu} aria-current={$page.url.pathname === link.href ? 'page' : undefined}>
			<Icon showIcon={true} iconName={link.iconName} size="small" />
			<span>{link.label}</span>
			<Icon showIcon={true} iconName="chevron" size="small" />
		</a>
	{/each}
</nav>

<style>
	.hamburger-menu {
		display: flex;
		gap: 0.5em 1.5em;
		flex-wrap: wrap;
		flex-basis: 100%;
		padding: 1em;

		@container header (min-width: 700px) {
			display: none;
		}

		a {
			position: relative;
			display: inline-flex;
			align-items: center;
			gap: 0.2em;
			font-size: clamp(1.1em, 2dvw, 1.3em);
			color: var(--color-neutral-white);
			text-decoration: none;
			transition: scale 0.1s;

			@media (pointer: fine) {
				&:hover::after {
					background: currentColor;
				}
			}

			&:active span,
			&:active :global(.icon svg) {
				scale: 0.95;
			}

			&:focus-visible {
				outline: 3px solid var(--color-primary);
				outline-offset: -4px;
				transition: none;
			}
		}

		a > :global(.icon:last-child svg) {
			display: none;
		}

		a::after {
			content: '';
			position: absolute;
			inset: 100% 0 auto;
			height: 2px;
			transition: background 0.1s ease;
		}

		a[aria-current='page']::after {
			height: 3px;
			background: currentColor;
		}
	}

	@supports selector(:popover-open) {
		/* Turn off scrolling when the menu is open */
		:global(body:has(.hamburger-menu:popover-open)) {
			overflow: hidden;
		}

		.hamburger-menu {
			display: none;

			@media (prefers-reduced-motion: no-preference) {
				clip-path: inset(0 0 100% 0);
				transition:
					clip-path 0.3s ease,
					/* Animate hiding the popover */
					display 0.3s allow-discrete,
					overlay 0.3s allow-discrete;
			}
		}

		.hamburger-menu:popover-open {
			box-sizing: border-box;
			position: fixed;
			top: 15dvh;
			display: grid;
			align-content: start;
			gap: 0;
			overflow: auto;
			border: none;
			background: var(--color-primary-lightest);
			width: 100%;
			height: 85dvh;
			padding: 0;

			@media (prefers-reduced-motion: no-preference) {
				clip-path: inset(0);

				@starting-style {
					clip-path: inset(0 0 100% 0);
				}
			}

			a {
				color: var(--color-primary-dark);
				font-size: clamp(1.1em, 5dvw, 1.3em);
				padding: 1em;
				border-bottom: 2px solid var(--color-primary-light);
				

				@media (pointer: fine) {
					&:hover:not(a[aria-current='page']) {
						span,
						:global(.icon:first-child svg){
							translate: 0.5em 0;
							transition: translate 0.1s ease;
						}

						&::after {
							background: none;
						}
					}
				}
			}

			a > :global(.icon:last-child svg) {
				display: block;
				margin-left: auto;
			}

			a::after {
				inset: 0 auto 0 0;
				width: clamp(5px, 2dvw, 10px);
				height: auto;
			}

			a[aria-current='page']::after {
				background: var(--color-primary);
			}
		}
	}
</style>
