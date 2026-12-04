<script>
	// Error page — animated with GSAP (creative coding spike).
	// The "0" in the status code is a metro track with a train riding around it.
	import { page } from '$app/state';
	import { gsap } from 'gsap';
	import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
	import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
	import { SplitText } from 'gsap/SplitText';

	let root;

	const status = $derived(String(page.status ?? 404));
	const message = $derived(
		page.status === 404
			? 'Pagina niet gevonden...'
			: (page.error?.message ?? 'Er is iets misgegaan...')
	);

	// Lay out the characters of the status code next to each other inside the SVG viewBox
	const DIGIT_HEIGHT = 170;
	const GAP = 14;
	const widths = { 4: 130, 0: 100 };
	const digits = $derived.by(() => {
		let x = 0;
		return status.split('').map((char, i) => {
			const width = widths[char] ?? 110;
			const digit = { char, x, width, depth: (i - (status.length - 1) / 2) * 0.6 + 1 };
			x += width + GAP;
			return digit;
		});
	});
	const viewWidth = $derived(
		digits.reduce((sum, d) => sum + d.width, 0) + GAP * (digits.length - 1) + 12
	);

	// A slanted, chunky "4" (130 × 170)
	const FOUR =
		'M58 0 L90 8 L42 110 L80 110 L80 68 L108 68 L108 110 L126 110 L126 136 L108 136 L108 170 L80 170 L80 136 L4 136 L4 110 Z';

	// Stadium shaped track for the "0" (100 × 170): centre line, outer rail, inner rail
	const stadium = (r) =>
		`M${50 - r} 52 A${r} ${r} 0 0 1 ${50 + r} 52 L${50 + r} 118 A${r} ${r} 0 0 1 ${50 - r} 118 Z`;
	const TRACK_CENTER = stadium(35);
	const RAIL_OUTER = stadium(44);
	const RAIL_INNER = stadium(26);

	const CARS = 3;

	$effect(() => {
		// re-run when the status changes (navigating between errors)
		status;

		gsap.registerPlugin(MotionPathPlugin, DrawSVGPlugin, SplitText);

		const mm = gsap.matchMedia(root);

		mm.add(
			{
				motion: '(prefers-reduced-motion: no-preference)',
				finePointer: '(pointer: fine)'
			},
			(context) => {
				const { motion, finePointer } = context.conditions;

				const tracks = gsap.utils.toArray('.track');
				const cleanups = [];

				// ---- Train: every car follows the centre line of every "0" ----
				const trainTl = gsap.timeline({ repeat: -1, paused: true });
				tracks.forEach((track) => {
					const path = track.querySelector('.track-center');
					const length = path.getTotalLength();

					// sleepers are one fat dashed stroke: perfect for a "chain" effect
					const sleeperCount = 26;
					const step = length / sleeperCount;
					const sleepers = track.querySelector('.sleepers');
					gsap.set(sleepers, { attr: { 'stroke-dasharray': `4 ${step - 4}` } });
					track.dataset.length = String(length);

					const carSpacing = 27 / length;
					track.querySelectorAll('.car').forEach((car, i) => {
						const start = 1 - i * carSpacing;
						trainTl.to(
							car,
							{
								motionPath: {
									path,
									align: path,
									alignOrigin: [0.5, 0.5],
									autoRotate: true,
									start,
									end: start + 1
								},
								duration: 7,
								ease: 'none'
							},
							0
						);
					});
				});

				if (!motion) {
					// Reduced motion: show the finished design, train standing still
					trainTl.progress(0.12).pause();
					return () => trainTl.kill();
				}

				// ---- Intro ----
				const split = SplitText.create('.message', { type: 'chars, words' });

				gsap.set('.digit-shadow', { x: 0, y: 0 });
				gsap.set('.train', { autoAlpha: 0 });

				const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
				intro
					.from('.digit-body', {
						y: -420,
						rotation: (i) => (i % 2 ? 25 : -25),
						autoAlpha: 0,
						transformOrigin: '50% 100%',
						duration: 1.1,
						ease: 'bounce.out',
						stagger: 0.15
					})
					.from('.rail', { drawSVG: '0%', duration: 1.2, ease: 'power2.inOut' }, 0.3)
					.from(
						'.sleepers',
						{
							attr: {
								'stroke-dashoffset': (i, el) => Number(el.closest('.track').dataset.length) * 3
							},
							autoAlpha: 0,
							duration: 2.2,
							ease: 'expo.out'
						},
						0.5
					)
					.to(
						'.digit-shadow',
						{ x: 7, y: 7, duration: 0.6, ease: 'back.out(3)', stagger: 0.1 },
						'-=1.2'
					)
					.to('.train', { autoAlpha: 1, duration: 0.4 }, '-=0.8')
					.add(() => trainTl.play(), '<')
					.from(
						split.chars,
						{
							y: 30,
							autoAlpha: 0,
							rotationX: -90,
							duration: 0.5,
							stagger: 0.025,
							ease: 'back.out(2)'
						},
						'-=0.9'
					)
					.from(
						'.home-link',
						{ scale: 0, autoAlpha: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' },
						'-=0.5'
					)
					.from('.home-link-shadow', { x: -8, y: -8, duration: 0.4, ease: 'back.out(3)' }, '-=0.2');

				// ---- Mouse effects (only for mouse / trackpad users) ----
				if (finePointer) {
					const stage = root.querySelector('.stage');
					const tiltX = gsap.quickTo(stage, 'rotationX', { duration: 0.8, ease: 'power3' });
					const tiltY = gsap.quickTo(stage, 'rotationY', { duration: 0.8, ease: 'power3' });

					const layers = gsap.utils.toArray('.digit').map((el) => ({
						depth: Number(el.dataset.depth),
						x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
						y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' })
					}));

					const shadows = gsap.utils.toArray('.digit-shadow, .home-link-shadow').map((el) => ({
						x: gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }),
						y: gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
					}));

					const link = root.querySelector('.home-link');
					const linkX = gsap.quickTo(link, 'x', { duration: 0.4, ease: 'power3' });
					const linkY = gsap.quickTo(link, 'y', { duration: 0.4, ease: 'power3' });

					const onMove = (e) => {
						// -1 … 1 from the centre of the window
						const nx = (e.clientX / window.innerWidth - 0.5) * 2;
						const ny = (e.clientY / window.innerHeight - 0.5) * 2;

						tiltY(nx * 14);
						tiltX(-ny * 10);
						layers.forEach((l) => {
							l.x(nx * 14 * l.depth);
							l.y(ny * 10 * l.depth);
						});

						// the mouse is a light source: shadows fall away from it
						if (!intro.isActive()) {
							shadows.forEach((s) => {
								s.x(7 - nx * 9);
								s.y(7 - ny * 9);
							});
						}

						// magnetic button
						const r = link.getBoundingClientRect();
						const dx = e.clientX - (r.left + r.width / 2);
						const dy = e.clientY - (r.top + r.height / 2);
						if (Math.hypot(dx, dy) < 140) {
							linkX(dx * 0.3);
							linkY(dy * 0.3);
						} else {
							linkX(0);
							linkY(0);
						}
					};

					const onLeave = () => {
						tiltX(0);
						tiltY(0);
						linkX(0);
						linkY(0);
					};

					window.addEventListener('pointermove', onMove);
					document.documentElement.addEventListener('pointerleave', onLeave);
					cleanups.push(() => {
						window.removeEventListener('pointermove', onMove);
						document.documentElement.removeEventListener('pointerleave', onLeave);
					});
				}

				return () => cleanups.forEach((fn) => fn());
			}
		);

		return () => mm.revert();
	});
</script>

<section class="error-page" bind:this={root}>
	<div class="stage-wrap">
		<div class="stage">
			<svg
				class="code"
				viewBox="-4 -4 {viewWidth + 8} {DIGIT_HEIGHT + 20}"
				aria-hidden="true"
				focusable="false"
			>
				{#each digits as digit (digit.x + digit.char)}
					<g class="digit" data-depth={digit.depth}>
						<g transform="translate({digit.x} 0)">
							<g class="digit-body">
								{#if digit.char === '0'}
									<g class="track">
										<path class="sleepers" d={TRACK_CENTER} />
										<path class="rail" d={RAIL_OUTER} />
										<path class="rail" d={RAIL_INNER} />
										<path class="track-center" d={TRACK_CENTER} />
										<g class="train">
											{#each Array(CARS) as _, i}
												<g class="car">
													{#if i === 0}
														<path d="M-12 -7 H6 Q13 -7 13 0 Q13 7 6 7 H-12 Z" />
														<rect class="window" x="4" y="-4" width="4" height="8" rx="1" />
													{:else}
														<rect x="-12" y="-7" width="24" height="14" rx="3" />
													{/if}
													<rect class="window" x="-8" y="-4" width="4" height="8" rx="1" />
													<rect class="window" x="-2" y="-4" width="4" height="8" rx="1" />
												</g>
											{/each}
										</g>
									</g>
								{:else if digit.char === '4'}
									<path class="digit-shadow" d={FOUR} />
									<path class="digit-fill" d={FOUR} />
								{:else}
									<text class="digit-shadow digit-text" x="0" y="160">{digit.char}</text>
									<text class="digit-fill digit-text" x="0" y="160">{digit.char}</text>
								{/if}
							</g>
						</g>
					</g>
				{/each}
			</svg>
		</div>
	</div>

	<div class="content">
		<h1>
			<span class="visually-hidden">Foutcode {status}:</span>
			<span class="message">{message}</span>
		</h1>

		<a class="home-link" href="/">
			<span class="home-link-shadow" aria-hidden="true"></span>
			<span class="home-link-label">Terug naar home</span>
		</a>
	</div>
</section>

<style>
	.error-page {
		--pink: var(--color-primary, #b9005f);
		--white: var(--color-neutral-white, #fff);

		position: relative;
		display: grid;
		justify-items: center;
		gap: 2.5rem;
		padding: 4rem var(--margin-page-inline, 5%) 6rem;
		background: var(--white);
		overflow: hidden;
	}

	/* ---------- 404 ---------- */
	.stage-wrap {
		perspective: 900px;
		width: min(100%, 30rem);
	}

	.stage {
		transform-style: preserve-3d;
	}

	.code {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.digit-fill {
		fill: var(--pink);
	}

	.digit-shadow {
		fill: var(--white);
		stroke: var(--pink);
		stroke-width: 2.5;
		/* starts on the offset position for no-JS / reduced motion users */
		transform: translate(7px, 7px);
	}

	.digit-text {
		font-family: 'Fira Sans', sans-serif;
		font-size: 190px;
		font-weight: 700;
		font-style: italic;
	}

	.rail,
	.sleepers,
	.track-center {
		fill: none;
	}

	.rail {
		stroke: var(--pink);
		stroke-width: 4;
	}

	.sleepers {
		stroke: var(--pink);
		stroke-width: 30;
		stroke-dasharray: 4 10;
	}

	.car > path,
	.car > rect:not(.window) {
		fill: var(--white);
		stroke: var(--color-primary-darkest, #470025);
		stroke-width: 2;
	}

	.window {
		fill: var(--color-accent-secondary, #46becd);
	}

	/* ---------- text + button ---------- */
	.content {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 2rem;
		width: min(100%, 44rem);
	}

	h1 {
		margin: 0;
		color: var(--pink);
		font-size: clamp(1.25rem, 2.5vw, 1.6rem);
		font-weight: 700;
		perspective: 400px;
	}

	.home-link {
		position: relative;
		display: inline-block;
		isolation: isolate;
		text-decoration: none;
		font-weight: 700;
		color: var(--white);
	}

	.home-link-label {
		display: block;
		padding: 0.75em 1.5em;
		background: var(--pink);
		transition: background-color 0.2s;
	}

	.home-link-shadow {
		position: absolute;
		inset: 0;
		z-index: -1;
		border: 2px solid var(--pink);
		background: var(--white);
		transform: translate(7px, 7px);
	}

	.home-link:hover .home-link-label {
		background: var(--color-primary-darkest, #470025);
	}

	.home-link:focus-visible {
		outline: 3px solid var(--color-primary-darkest, #470025);
		outline-offset: 6px;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}

	@media (max-width: 40rem) {
		.content {
			flex-direction: column;
			text-align: center;
		}
	}
</style>
