<script>
	/**
	 * TrainTransition
	 * ---------------
	 * Creative coding spike: a page (view) transition where a train drives
	 * diagonally (bottom-left -> top-right) over a railway track.
	 *
	 * All motion is done with GSAP:
	 *  1. the track is "laid": rails draw in, sleepers pop in with a stagger
	 *  2. the train drives over the track and reveals the new page behind it
	 *     (GSAP tweens a CSS variable that masks ::view-transition-new(root))
	 *  3. the track is broken down piece by piece right behind the train,
	 *     so it shortens smoothly instead of disappearing at once.
	 *
	 * Usage (in +layout.svelte):
	 *   let train;
	 *   onNavigate((navigation) => train?.transition(navigation));
	 *   <TrainTransition bind:this={train} />
	 */
	import { tick } from 'svelte';
	import gsap from 'gsap';
	let overlay; // fixed full-screen wrapper
	/**
	 * Hook for SvelteKit's onNavigate. Returns a promise (so SvelteKit waits
	 * with updating the DOM until the old page has been captured) or nothing
	 * when the transition should be skipped.
	 */
	export function transition(navigation) {
		if (!document.startViewTransition || prefersReducedMotion()) return;

		// filters / search params on the same page: keep the default (short) cross-fade
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) {
			return new Promise((resolve) => {
				document.startViewTransition(async () => {
					resolve();
					await navigation.complete;
				});
			});
		}


		return new Promise((resolve) => {
			const viewTransition = document.startViewTransition(async () => {
				await prepare();
				resolve(); // let SvelteKit swap the page ...
				await navigation.complete; // ... and wait until the new page is rendered
			});

			viewTransition.ready.then(() => play(viewTransition)).catch(cleanup);
			viewTransition.finished.finally(cleanup);
		});
	}

	/** Build the track for the current viewport and put everything in its start state. */
	async function prepare() {
	}

	/** The actual GSAP choreography. */
	function play(viewTransition) {
	}
	/** Put everything back in its resting state. */
	function cleanup() {
		const root = document.documentElement;
		root.classList.remove('train-transition');
		root.style.removeProperty('--train-reveal');
		if (!overlay) return;
		overlay.classList.remove('is-running');
		gsap.set(overlay, { autoAlpha: 0 });
	}
<div class="train-overlay" bind:this={overlay} aria-hidden="true">
</div>
<style>
	.train-overlay {
		position: fixed;
		inset: 0;
		z-index: 1000;
		overflow: hidden;
		pointer-events: none;
		visibility: hidden;
		opacity: 0;
	}
