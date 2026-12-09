<script>
	import { tick } from 'svelte';
	import { enhance, applyAction } from '$app/forms';
	import NavButton from '$lib/components/molecules/navButton.svelte';
	import Icon from '$lib/components/atoms/icon.svelte';
	import LoginSuccess from '$lib/components/molecules/LoginSuccess.svelte';
	import { delay } from '$lib/utils/delay.js';
	import {
		isLoginSuccess,
		LOGIN_SUCCESS_HOLD_MS,
		LOGIN_SPREAD_CLASS
	} from '$lib/utils/loginTransition.js';

	let { form } = $props();

	// true once the login worked: the button then says "Ingelogd"
	let loggedIn = $state(false);
	// true while the full-screen pink success screen is shown (not with reduced motion)
	let showOverlay = $state(false);

	// grows the login button into the full-screen success screen (Figma frame 1)
	async function spreadButton() {
		if (!document.startViewTransition) {
			// no view transitions: just show the success screen
			showOverlay = true;
			return;
		}

		// the button only gets its view-transition names (and the spread CSS applies) while this class
		// is on <html>, so other navigations and the reduced-motion login are not affected
		const root = document.documentElement;
		root.classList.add(LOGIN_SPREAD_CLASS);

		const transition = document.startViewTransition(async () => {
			showOverlay = true;
			// wait until Svelte has put the overlay in the DOM, so the browser can take the "new" snapshot
			await tick();
		});

		try {
			await transition.finished;
		} catch {
			// the animation failed or was skipped: the overlay is there anyway, so carry on logging in
		} finally {
			root.classList.remove(LOGIN_SPREAD_CLASS);
		}
	}

	function handleLogin() {
		return async ({ result, update }) => {
			if (isLoginSuccess(result)) {
				loggedIn = true;

				const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
				if (!reducedMotion) {
					await spreadButton();
				}

				await delay(LOGIN_SUCCESS_HOLD_MS);
				// follows the redirect to / (this starts the view transition in +layout.svelte)
				await applyAction(result);
			} else {
				// failed login or /verify-email: behave exactly as before
				await update();
			}
		};
	}
</script>

<svelte:head>
	<title>Login · Vervoerregio Amsterdam</title>
</svelte:head>

<section class="form-container">
	<div class="form-background">
		<form
			method="post"
			action="?/signin"
			use:enhance={handleLogin}
			class:has-overlay={showOverlay}
		>
			<div class="form-login">
				<h1 class="form-title">Inloggen</h1>

				<p>
					<input id="email" type="email" name="email" placeholder="Email" required />
					<span></span>
				</p>
				<p>
					<input
						id="password"
						type="password"
						name="password"
						minlength="6"
						placeholder="Wachtwoord"
						autocomplete="off"
						required
					/>
					<span></span>
					<a class="link-password" href="/info">Wachtwoord vergeten?</a>
				</p>

				<NavButton
					aria={loggedIn ? 'Ingelogd' : 'Inloggen'}
					size="medium"
					variant="primary"
					type="submit"
					disabled={loggedIn}
				>
					{#if loggedIn}
						Ingelogd
						<span class="button-check" aria-hidden="true">
							<Icon showIcon={true} iconName="check" />
						</span>
					{:else}
						Log in
					{/if}
				</NavButton>

				<!-- announces the successful login to screen readers (always rendered, so the change is picked up) -->
				<p class="visually-hidden" role="status">{loggedIn ? 'Ingelogd' : ''}</p>

				<p class="error-message">{form?.message ?? ''}</p>

				<div class="form-link">
					<span class="text-account">Nog geen account?</span>
					<a class="link-account" href="/register">Registreren</a>
				</div>
			</div>
		</form>
	</div>
</section>

{#if showOverlay}
	<LoginSuccess />
{/if}

<style>
	/* names for the spread: the button (and its text) grows into the success screen.
	   Only during the spread (html.login-spread), and only while the success screen is not shown,
	   because a name may exist only once. */
	:global(html.login-spread) form:not(.has-overlay) :global(.navbutton) {
		view-transition-name: login-surface;
	}

	:global(html.login-spread) form:not(.has-overlay) :global(.navbutton .text) {
		view-transition-name: login-status;
	}

	.button-check {
		display: inline-flex;
		vertical-align: middle;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	.form-container {
		display: flex;
		justify-content: center;
		padding: 3rem 1rem;
	}

	.form-background {
		background-color: var(--color-primary);
		padding: 4rem 2rem;
		width: 100%;
		max-width: 45rem;
		border-radius: var(--border-radius-l);
	}

	form {
		width: 100%;
		display: flex;
		justify-content: center;
	}

	.form-login {
		display: flex;
		gap: 1em;
		flex-direction: column;
		align-items: center;
		background-color: var(--color-neutral-white);
		border: none;
		border-radius: var(--border-radius-l);
		padding: 3rem 2.5rem;
		width: 100%;
		max-width: 26rem;
	}

	.form-title {
		color: var(--color-primary);
		text-align: center;
		font-size: 2.2rem;
		font-weight: 700;
		margin: 0 0 1rem 0;
	}

	span::before {
		content: ' ';
	}

	.error-message {
		color: red;
		padding-top: 0;
	}

	input {
		background-color: var(--color-neutral-white);
		border: 1px solid var(--color-neutral-grey);
		border-radius: 8px;
		height: 3.2rem;
		width: 100%;
		padding: 0 1rem;
		font-size: 1rem;
		color: var(--color-neutral-black);
		box-sizing: border-box;
		transition: all 0.2s ease-in-out;
	}

	input::placeholder {
		color: var(--color-neutral-black);
	}

	input:focus {
		border-color: var(--color-primary);
		box-shadow: 0 0 0 4px var(--color-primary-light);
		outline: none;
	}

	span::before {
		content: ' ';
		display: block;
	}

	input:user-invalid {
		border-color: red;
		background-color: #fff5f5;
		outline: none;
		animation: shake 0.6s ease-in-out;
	}

	input:user-invalid:focus {
		border: 1px solid red;
	}

	input:focus {
		border: 4px solid var(--color-primary);
		transition-duration: 0.2s;
		outline: none;
	}

	/* --- Links & Footer --- */
	.form-link {
		padding-top: 1.5rem;
		display: flex;
		gap: 0.4rem;
		color: var(--color-neutral-darkgrey);
		font-size: 0.9rem;
	}

	a:hover {
		color: var(--color-neutral-darkgrey);
		text-decoration: underline;
	}

	.link-password {
		align-self: flex-end;
		padding-top: 0.5rem;
	}

	/* --- Media Queries & Animations --- */
	@media screen and (max-width: 480px) {
		.form-login {
			padding: 2rem 1.5rem;
		}
	}

	@keyframes shake {
		0% {
			transform: rotate(0deg);
		}

		10% {
			transform: rotate(2deg);
		}

		20% {
			transform: rotate(2deg);
		}

		30% {
			transform: rotate(-2deg);
		}

		40% {
			transform: rotate(2deg);
		}

		50% {
			transform: rotate(-2deg);
		}

		60% {
			transform: rotate(2deg);
		}

		70% {
			transform: rotate(-2deg);
		}

		80% {
			transform: rotate(2deg);
		}

		90% {
			transform: rotate(-2deg);
		}

		100% {
			transform: rotate(0deg);
		}
	}
</style>
