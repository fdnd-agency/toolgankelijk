<a href="#main" class="skip-link">Ga direct naar de inhoud</a>

<style>
	.skip-link {
		position: absolute;
		top: -10em;
		left: 50%;
		transform: translateX(-50%);
		padding: 0.5em 1em;
		border-radius: var(--border-radius-m);
		font-weight: 600;
		background: var(--color-primary-lightest);
		color: var(--color-primary);
		z-index: 100;
		text-decoration: none;
		box-shadow: 0 4px 12px rgb(0 0 0 / 20%);
	}

	.skip-link:focus {
		animation: --skip-link-drop 0.1s ease-in-out forwards;
		outline: 2px solid var(--color-neutral-white);
		outline-offset: 4px;

		@media (prefers-reduced-motion: no-preference) {
			animation: --skip-link-drop 0.3s ease-in-out forwards;
		}
	}

	@keyframes --skip-link-drop {
		0% { top: 0; }
		100% { top: 2em; }
	}
</style>
