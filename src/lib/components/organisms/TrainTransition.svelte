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
