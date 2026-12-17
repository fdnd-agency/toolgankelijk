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
			<span class="label">
				<Icon showIcon={true} iconName={link.iconName} size="small" />
				<span>{link.label}</span>
			</span>
			<Icon showIcon={true} iconName="chevron" size="small" />
		</a>
	{/each}
</nav>

<style>
    .hamburger-menu {
        display: flex;
        flex-wrap: wrap;
        flex-basis: 100%;
        gap: 0.8em 1.5em;
        padding: 1em;

        @container header (min-width: 700px) {
            display: none;
        }

        a {
            position: relative;
            display: inline-flex;
            align-items: center;
            gap: var(--gap-small);
            font-size: clamp(1.1em, 2dvw, 1.3em);
            color: var(--color-neutral-white);
            text-decoration: none;

            @media (pointer: fine) {
                &:hover::after {
                    background: currentColor;
                }
            }

            &:active .label,
            &:active > :global(.icon svg) {
                scale: 0.95;
            }

            &:focus-visible {
                outline: 2px solid currentColor;
                outline-offset: 6px;
                border-radius: var(--border-radius-s);
            }
        }

        .label {
            position: relative;
            display: inline-flex;
            align-items: center;
            gap: 0.2em;
			padding: 0.2em 0;
			border-bottom: 2px solid transparent;
			transition: border-color 0.1s ease;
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
        }

        .hamburger-menu:popover-open {
            box-sizing: border-box;
            top: 15dvh;
            display: grid;
            align-content: start;
            gap: 0;
            border: none;
            background: var(--color-primary-lightest);
            width: 100%;
            height: 85dvh;
            padding: 0;

            @media (prefers-reduced-motion: no-preference) {
                clip-path: inset(0);
                transition: clip-path 0.3s ease;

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
                    &:hover:not([aria-current='page']) {
                        &::after {
                            background: none;
                        }

                        .label {
                            border-bottom-color: currentColor;
                        }
                    }
                }

                &:focus-visible {
                    outline: 3px solid var(--color-primary);
                    outline-offset: -4px;
                    border-radius: var(--border-radius-m);
                }
            }

            .label::after {
                content: '';
                position: absolute;
                inset: 100% 0 auto;
                height: 2px;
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