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
	 * CSS feature (Baseline newly available 2026): the view transition is started
	 * with the type "train", and the CSS only targets it with the pseudo-class
	 * :active-view-transition-type(train). No helper class on <html> is needed.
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
	let train; // the svg train
	let trainBody; // inner group of the train (used for the sway)

	const SLEEPER_GAP = 0.42; // distance between sleepers, relative to the track width
	const TRAIN_LENGTH = 5.4; // length of the train, relative to the track width

	const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// view transition types + :active-view-transition-type() (Baseline newly available, January 2026)
	const supportsTransitionTypes = () =>
		CSS.supports('selector(:active-view-transition-type(train))');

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

		// older browsers without view transition types: no train
		if (!supportsTransitionTypes()) return;

		document.documentElement.style.setProperty('--train-reveal', '0%');

		return new Promise((resolve) => {
			const viewTransition = document.startViewTransition({
				// the type makes :active-view-transition-type(train) match in the CSS
				types: ['train'],
				update: async () => {
					await prepare();
					resolve(); // let SvelteKit swap the page ...
					await navigation.complete; // ... and wait until the new page is rendered
				}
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

		gsap.set(overlay, { autoAlpha: 1 });
		gsap.set(rails, { clipPath: 'inset(0% 100% 0% 0%)' });
		gsap.set(track.querySelectorAll('.sleeper'), {
			scaleY: 0,
			opacity: 0,
			rotation: () => gsap.utils.random(-12, 12)
		});
		gsap.set(train, { x: -size * TRAIN_LENGTH });
		gsap.set(trainBody, { y: 0 });
	}

	/** The actual GSAP choreography. */
	function play(viewTransition) {
		const root = document.documentElement;
		const sleeperEls = gsap.utils.toArray(track.querySelectorAll('.sleeper'));
		const removed = new Set();

		const trainLength = size * TRAIN_LENGTH;
		const tailGap = size * 0.6; // how far behind the train the track is broken down
		const startX = -trainLength; // train fully before the track
		const endX = trackLength + tailGap; // tail (+ gap) past the end of the track

		// length of the gradient line of a 45deg linear-gradient over the viewport
		const gradientLength = (window.innerWidth + window.innerHeight) / Math.SQRT2;

		const tl = gsap.timeline({
			defaults: { ease: 'power2.out' },
			onComplete: () => viewTransition.skipTransition()
		});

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

		// a gentle sway of the carriages while driving
		tl.to(
			trainBody,
			{ y: size * 0.025, duration: 0.12, ease: 'sine.inOut', repeat: 15, yoyo: true },
			0.3
		);

		// 2. the train drives, 3. the track is broken down behind it
		tl.fromTo(
			train,
			{ x: startX },
			{
				x: endX,
				duration: 1.7,
				ease: 'power2.inOut',
				onUpdate() {
					const x = gsap.getProperty(train, 'x');

					// reveal the new page up to the middle of the train
					const middle = x + trainLength / 2 - trackLength / 2; // relative to screen centre
					const reveal = gsap.utils.clamp(-8, 108, 50 + (middle / gradientLength) * 100);
					root.style.setProperty('--train-reveal', `${reveal}%`);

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
				}
			},
			0.3
		);

		// make sure the last pieces are gone before the transition ends
		tl.to({}, { duration: 0.4 });
	}

	/** Put everything back in its resting state. */
	function cleanup() {
		document.documentElement.style.removeProperty('--train-reveal');
		if (!overlay) return;
		gsap.killTweensOf([train, trainBody, rails, ...track.querySelectorAll('.sleeper')]);
		gsap.set(overlay, { autoAlpha: 0 });
	}
</script>

<div class="train-overlay" bind:this={overlay} aria-hidden="true">
	<div class="track" bind:this={track} style="--size: {size}px; --length: {trackLength}px;">
		{#each sleepers as x, i (i)}
			<span class="sleeper" style="left: {x}px"></span>
		{/each}

		<div class="rails" bind:this={rails}>
			<span class="rail rail-top"></span>
			<span class="rail rail-bottom"></span>
		</div>

		<svg
			class="train"
			bind:this={train}
			viewBox="0 0 880 160"
			preserveAspectRatio="none"
			focusable="false"
		>
			<defs>
				<linearGradient id="train-roof" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stop-color="#f1f3f5" />
					<stop offset="0.5" stop-color="#d7dce1" />
					<stop offset="1" stop-color="#b9c0c7" />
				</linearGradient>
				<linearGradient id="train-body" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stop-color="#ffd84a" />
					<stop offset="0.5" stop-color="#ffc917" />
					<stop offset="1" stop-color="#e6a800" />
				</linearGradient>
				<filter id="train-shadow" x="-10%" y="-30%" width="120%" height="160%">
					<feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#000" flood-opacity="0.35" />
				</filter>
				<!-- one carriage, front (nose) on the right side -->
				<g id="train-carriage">
					<rect x="0" y="6" width="420" height="148" rx="72" fill="url(#train-body)" />
					<rect
						x="14"
						y="20"
						width="392"
						height="120"
						rx="60"
						fill="none"
						stroke="#003082"
						stroke-width="9"
					/>
					<rect x="34" y="34" width="352" height="92" rx="46" fill="url(#train-roof)" />
					<!-- windscreen -->
					<path
						d="M 378 30 A 62 62 0 0 1 378 130"
						fill="none"
						stroke="#1d3557"
						stroke-width="16"
						stroke-linecap="round"
					/>
					<path
						d="M 380 40 A 52 52 0 0 1 392 60"
						fill="none"
						stroke="#ffffff"
						stroke-opacity="0.6"
						stroke-width="4"
						stroke-linecap="round"
					/>
					<!-- roof details -->
					<rect
						x="290"
						y="56"
						width="58"
						height="48"
						rx="4"
						fill="#c3cad1"
						stroke="#8e98a2"
						stroke-width="2"
					/>
					<path
						d="M 300 64 h38 M 300 72 h38 M 300 80 h38 M 300 88 h38 M 300 96 h38"
						stroke="#7b8590"
						stroke-width="2"
					/>
					<rect
						x="190"
						y="62"
						width="70"
						height="36"
						rx="4"
						fill="#c3cad1"
						stroke="#8e98a2"
						stroke-width="2"
					/>
					<path
						d="M 198 72 h54 M 198 80 h54 M 198 88 h54"
						stroke="#5f6b77"
						stroke-width="4"
						stroke-dasharray="5 3"
					/>
					<rect
						x="90"
						y="58"
						width="60"
						height="44"
						rx="4"
						fill="#cdd3d9"
						stroke="#8e98a2"
						stroke-width="2"
					/>
				</g>
			</defs>

			<g bind:this={trainBody} filter="url(#train-shadow)">
				<!-- gangway between both carriages -->
				<rect x="405" y="44" width="70" height="72" rx="6" fill="#3a4450" />
				<path
					d="M 420 46 v68 M 432 46 v68 M 444 46 v68 M 456 46 v68"
					stroke="#252c34"
					stroke-width="4"
				/>

				<!-- rear carriage: mirrored, so its windscreen points backwards -->
				<use href="#train-carriage" transform="translate(420 0) scale(-1 1)" />
				<!-- pantograph on the rear carriage -->
				<g transform="translate(250 80)" stroke="#3a4450" stroke-width="5" stroke-linecap="round">
					<rect x="-26" y="-22" width="52" height="44" rx="4" fill="#aeb6be" stroke-width="2" />
					<path d="M -18 -16 L 18 16 M -18 16 L 18 -16 M 0 -20 v40" />
				</g>

				<!-- front carriage -->
				<use href="#train-carriage" x="460" />
				<!-- headlights -->
				<circle cx="870" cy="52" r="5" fill="#fffbe6" />
				<circle cx="870" cy="108" r="5" fill="#fffbe6" />
			</g>
		</svg>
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

	/* during the train transition the overlay is its own live layer above the page snapshots */
	:global(html:active-view-transition-type(train)) .train-overlay {
		view-transition-name: train-track;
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

	.train {
		position: absolute;
		top: calc(var(--size) * -0.06);
		left: 0;
		width: calc(var(--size) * 5.4);
		height: calc(var(--size) * 1.12);
		overflow: visible;
		will-change: transform;
	}

	/* ---------- view transition pseudo-elements (driven by GSAP) ---------- */
	/* :active-view-transition-type(train) only matches during the train transition, */
	/* so the short cross-fade for filters is not affected.                          */

	/* keep the snapshots on screen: GSAP decides when the transition is done */
	:global(html:active-view-transition-type(train)::view-transition-old(root)),
	:global(html:active-view-transition-type(train)::view-transition-new(root)) {
		animation: train-hold 10s linear both;
		mix-blend-mode: normal;
	}

	/* the new page is revealed diagonally, following the train (--train-reveal is set by GSAP) */
	:global(html:active-view-transition-type(train)::view-transition-new(root)) {
		-webkit-mask-image: linear-gradient(
			45deg,
			#000 calc(var(--train-reveal, 0%) - 1.5%),
			transparent calc(var(--train-reveal, 0%) + 1.5%)
		);
		mask-image: linear-gradient(
			45deg,
			#000 calc(var(--train-reveal, 0%) - 1.5%),
			transparent calc(var(--train-reveal, 0%) + 1.5%)
		);
	}

	:global(::view-transition-group(train-track)),
	:global(::view-transition-new(train-track)) {
		animation: none;
	}

	:global(::view-transition-old(train-track)) {
		display: none;
	}

	@keyframes -global-train-hold {
		from {
			opacity: 1;
		}
		to {
			opacity: 1;
		}
	}
</style>
