<div class="shaft">
	<img loading="lazy" src="/cogwheel.webp" alt="" class="cogwheel" width="100" height="100"/>
	<img loading="lazy" src="/cogwheel.webp" alt="" class="cogwheel" width="100" height="100"/>
	<img loading="lazy" src="/cogwheel.webp" alt="" class="cogwheel" width="100" height="100"/>
	<img loading="lazy" src="/cogwheel.webp" alt="" class="cogwheel" width="100" height="100"/>
	<img loading="lazy" src="/cogwheel.webp" alt="" class="cogwheel" width="100" height="100"/>
	<img loading="lazy" src="/cogwheel.webp" alt="" class="cogwheel" width="100" height="100"/>
	<img loading="lazy" src="/cogwheel.webp" alt="" class="cogwheel" width="100" height="100"/>
</div>

<style>
	.shaft {
		position: sticky;
		top: 0;
		align-self: start;
		height: 100vh;
		z-index: 1;
		overflow: hidden;
		background: linear-gradient(90deg, #1c0f08, #5a321c 30% 70%, #1c0f08);
		border-inline: 6px solid #77541c;
		box-shadow: inset 0 0 25px black;
	}

	.cogwheel {
		position: absolute;
		height: auto;

		@supports (animation-timeline: scroll()) {
			@media (prefers-reduced-motion: no-preference) {
				animation: --cogwheel-scroll linear forwards;
				animation-timeline: scroll(root);
				animation-composition: add;
			}
		}
	}

	.cogwheel:nth-of-type(even) {
		animation-direction: reverse;
	}

	.cogwheel:nth-of-type(1) {
		width: 5em;
		top: 0.5em;
		left: 0.1em;
	}

	.cogwheel:nth-of-type(2) {
		width: 4em;
		rotate: 60deg;
		top: 5.35em;
		left: 0;
	}

	.cogwheel:nth-of-type(3) {
		width: 1.8em;
		rotate: 150deg;
		top: 5em;
		left: 3.4em;
	}

	.cogwheel:nth-of-type(4) {
		width: 3.5em;
		rotate: 130deg;
		top: 20em;
		left: 0.1em;
	}

	.cogwheel:nth-of-type(5) {
		width: 4.8em;
		rotate: 180deg;
		top: 23.3em;
		left: 0.3em;
	}
	.cogwheel:nth-of-type(6) {
		width: 4.2em;
		top: 37.5em;
		left: 1em;
	}
	.cogwheel:nth-of-type(7) {
		width: 2.5em;
		rotate: 240deg;
		top: 41em;
		left: 0.1em;
	}

	@keyframes --cogwheel-scroll {
		from {
			rotate: 0deg;
		}
		to {
			rotate: 360deg;
		}
	}
</style>
