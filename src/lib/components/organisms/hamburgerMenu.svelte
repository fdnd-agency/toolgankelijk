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

<nav popover="" id={menuId} class="hamburger-menu" ontoggle={updateOpenState}>
	{#each links as link}
		<a href={link.href} onclick={closeMenu} aria-current={$page.url.pathname === link.href ? 'page' : undefined}>
			<Icon showIcon={true} iconName={link.iconName} size="small" />
			<span>{link.label}</span>
			<Icon showIcon={true} iconName="chevron" size="small" />
		</a>
	{/each}
</nav>

<style>
	.hamburger-wrapper {
		display: block;
		position: absolute;
		right: 5%;

		@container header (min-width: 700px) {
			display: none;
		}

	}

	.hamburger-menu {
		display: none;
		border: none;
		padding: 0;
	}

	@supports selector(:popover-open) {
		.hamburger-menu {
			display: fixed;
			height: 100dvh;
			width: 100%;
			z-index: 100;
			margin: 0;
			inset: 0;
			padding: 1.5em;
			background-color: var(--color-primary-light);

			transition:
				translate 0.4s ease,
				display 0.4s allow-discrete,
				overlay 0.4s allow-discrete;

			translate: 100% 0;

			@media (min-width: 720px) {
				display: none;
			}
		}
	}

	.hamburger-menu:popover-open {
		translate: 0 0;
		display: block;
	}

	@starting-style {
		.hamburger-menu:popover-open {
			translate: 100% 0;
		}
	}

	.menu-header {
		display: flex;
		justify-content: flex-end;
		margin-bottom: 2rem;
	}

	nav {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		width: 100%;
	}

	/* the background will have a backdrop to focus on the menu */
	.hamburger-menu::backdrop {
		background-color: var(--color-neutral-black);
		opacity: 0.3;
	}
</style>
