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

	// geometry, recalculated at the start of every transition (viewport may have changed)
	let size = $state(160); // width of the track in px
	let trackLength = $state(2000); // length of the track in px
	let sleepers = $state([]); // x-positions of the sleepers along the track

	let overlay; // fixed full-screen wrapper
	let track; // rotated track container
	let rails; // both rails (clipped when the track is laid / broken down)
	const SLEEPER_GAP = 0.42; // distance between sleepers, relative to the track width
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
		const width = window.innerWidth;
		const height = window.innerHeight;

		size = gsap.utils.clamp(90, 190, Math.min(width, height) * 0.17);
		trackLength = Math.hypot(width, height) + size * 2;

		const gap = size * SLEEPER_GAP;
		const count = Math.ceil(trackLength / gap) + 1;
		sleepers = Array.from({ length: count }, (_, i) => i * gap);

		await tick(); // wait until svelte rendered the sleepers
		gsap.set(rails, { clipPath: 'inset(0% 100% 0% 0%)' });
		gsap.set(track.querySelectorAll('.sleeper'), {
			scaleY: 0,
			opacity: 0,
			rotation: () => gsap.utils.random(-12, 12)
		});
	}

	/** The actual GSAP choreography. */
	function play(viewTransition) {
		const sleeperEls = gsap.utils.toArray(track.querySelectorAll('.sleeper'));
		const removed = new Set();
		const tailGap = size * 0.6; // how far behind the train the track is broken down
		// 1. lay the track from bottom-left to top-right
		tl.to(rails, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power1.inOut' }, 0.1).to(
			sleeperEls,
			{
				scaleY: 1,
				opacity: 1,
				rotation: 0,
				duration: 0.35,
				ease: 'back.out(2.2)',
				stagger: { amount: 0.6, from: 'start' }
			},
			0
		);
					// everything behind the tail of the train (minus a small gap) gets removed
					const cut = gsap.utils.clamp(0, trackLength, x - tailGap);
					// nothing to break down yet (also skips GSAP's immediate render of the start values,
					// which would otherwise overwrite the "laying" animation of the rails)
					if (cut <= 0) return;
					gsap.set(rails, { clipPath: `inset(0% 0% 0% ${(cut / trackLength) * 100}%)` });

					sleeperEls.forEach((el, i) => {
						if (removed.has(i) || sleepers[i] > cut) return;
						removed.add(i);
						gsap.to(el, {
							scaleY: 0,
							opacity: 0,
							y: gsap.utils.random(-size * 0.15, size * 0.15),
							rotation: gsap.utils.random(-25, 25),
							duration: 0.4,
							ease: 'power2.in'
						});
					});
		// make sure the last pieces are gone before the transition ends
		tl.to({}, { duration: 0.4 });
	}
	/** Put everything back in its resting state. */
	function cleanup() {
		const root = document.documentElement;
		root.classList.remove('train-transition');
		root.style.removeProperty('--train-reveal');
		if (!overlay) return;
		gsap.killTweensOf([train, trainBody, rails, ...track.querySelectorAll('.sleeper')]);
		overlay.classList.remove('is-running');
		gsap.set(overlay, { autoAlpha: 0 });
	}
<div class="train-overlay" bind:this={overlay} aria-hidden="true">
	<div class="track" bind:this={track} style="--size: {size}px; --length: {trackLength}px;">
		{#each sleepers as x, i (i)}
			<span class="sleeper" style="left: {x}px"></span>
		{/each}

		<div class="rails" bind:this={rails}>
			<span class="rail rail-top"></span>
			<span class="rail rail-bottom"></span>
		</div>
	</div>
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
	/* the track is laid out horizontally and rotated 45deg around the screen centre */
	.track {
		position: absolute;
		top: 50%;
		left: 50%;
		width: var(--length);
		height: var(--size);
		transform: translate(-50%, -50%) rotate(-45deg);
	}

	.sleeper {
		position: absolute;
		top: calc(var(--size) * -0.08);
		width: calc(var(--size) * 0.2);
		height: calc(var(--size) * 1.16);
		border-radius: calc(var(--size) * 0.025);
		background:
			radial-gradient(circle, #3a3f45 0 22%, transparent 26%) 50% 19% / 100% 12% no-repeat,
			radial-gradient(circle, #3a3f45 0 22%, transparent 26%) 50% 81% / 100% 12% no-repeat,
			linear-gradient(90deg, #6b4022, #a8713f 35%, #c08a55 55%, #7d4c27);
		box-shadow: calc(var(--size) * 0.03) calc(var(--size) * 0.04) 0 #4a2a12;
		transform-origin: 50% 50%;
	}

	.rails {
		position: absolute;
		inset: 0;
	}

	.rail {
		position: absolute;
		left: 0;
		right: 0;
		height: calc(var(--size) * 0.085);
		border-radius: calc(var(--size) * 0.02);
		background: linear-gradient(#e7ebee, #a9b2ba 45%, #6d7780 70%, #4b535b);
		box-shadow: 0 calc(var(--size) * 0.03) calc(var(--size) * 0.03) rgb(0 0 0 / 0.35);
	}

	.rail-top {
		top: calc(var(--size) * 0.18);
	}

	.rail-bottom {
		bottom: calc(var(--size) * 0.18);
	}
