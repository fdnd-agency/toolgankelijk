<script>
	import { gsap } from 'gsap';
	import { onMount } from 'svelte';

	let {
		spacing = 10,       // elke x px beweging een echo
		hold = 0.8,         // seconden zichtbaar voordat hij begint te vervagen
		fade = 0.8,         // duur van het vervagen
		hueStart = 60,      // geel
		hueShift = 210,     // 60 + 210 = 270 → paars
		blend = 'multiply'  // 'screen' op een donkere achtergrond
	} = $props();

	let box;
	let horizontalSet;
	let verticalSet;

	let echoes = $state([]);
	let nextId = 0;
	let lastDrop = null;

	function follow(event) {
		if (event.pointerType === 'touch') return;

		document.documentElement.classList.add('custom-cursor');

		const horizontal = event.clientX;
		const vertical = event.clientY;
		horizontalSet(horizontal);
		verticalSet(vertical);
		dropEchoes(horizontal, vertical);
	}

	function hide() {
		document.documentElement.classList.remove('custom-cursor');
		lastDrop = null;
	}

	function addEcho(x, y) {
		echoes.push({ id: nextId++, x, y });
	}

	function removeEcho(id) {
		echoes = echoes.filter((echo) => echo.id !== id);
	}

	function dropEchoes(x, y) {
		if (!lastDrop) {
			lastDrop = { x, y };
			return;
		}

		const dx = x - lastDrop.x;
		const dy = y - lastDrop.y;
		const distance = Math.hypot(dx, dy);
		const steps = Math.floor(distance / spacing);

		for (let i = 1; i <= steps; i++) {
			const t = (i * spacing) / distance;
			addEcho(lastDrop.x + dx * t, lastDrop.y + dy * t);
		}

		if (steps > 0) {
			const t = (steps * spacing) / distance;
			lastDrop = { x: lastDrop.x + dx * t, y: lastDrop.y + dy * t };
		}
	}

	function fadeOut(echo) {
		return (el) => {
			gsap.set(el, { x: echo.x, y: echo.y, '--hue': hueStart });

			gsap.to(el, {
				'--hue': hueStart + hueShift,
				duration: hold + fade,
				ease: 'none'
			});

			gsap.to(el, {
				opacity: 0,
				delay: hold,
				duration: fade,
				ease: 'power1.in',
				onComplete: () => removeEcho(echo.id)
			});

			return () => gsap.killTweensOf(el);
		};
	}

	onMount(() => {
		const hasMouse = window.matchMedia('(pointer: fine)').matches;
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!hasMouse || reducedMotion) return;

		horizontalSet = gsap.quickTo(box, 'x', { duration: 0.2, ease: 'power3.out' });
		verticalSet = gsap.quickTo(box, 'y', { duration: 0.2, ease: 'power3.out' });
		window.addEventListener('pointermove', follow);
		document.documentElement.addEventListener('mouseleave', hide);

		return () => {
			window.removeEventListener('pointermove', follow);
			document.documentElement.removeEventListener('mouseleave', hide);
			document.documentElement.classList.remove('custom-cursor');
		};
	});
</script>

{#each echoes as echo (echo.id)}
	<svg class="echo" {@attach fadeOut(echo)} style:--blend={blend} width="24px" height="24px" viewBox="4 4 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path d="M11 20.9999L4 3.99994L21 10.9999L14.7353 13.6848C14.2633 13.8871 13.8872 14.2632 13.6849 14.7353L11 20.9999Z" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
	</svg>
{/each}

<svg class="cursor" bind:this={box} style:--hue={hueStart} width="24px" height="24px" viewBox="4 4 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
	<path d="M11 20.9999L4 3.99994L21 10.9999L14.7353 13.6848C14.2633 13.8871 13.8872 14.2632 13.6849 14.7353L11 20.9999Z" stroke="#292929" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>

<style>
	svg {
		position: fixed;
		top: 0;
		left: 0;
		pointer-events: none;
		z-index: 1000;
		transform-origin: 0 0;
	}

	.cursor {
		visibility: hidden;
	}

	:global(.custom-cursor) .cursor {
		visibility: visible;
	}

	@media (prefers-reduced-motion:reduce){
		.echo {
			display: none;
		}
	}
	.echo {
		mix-blend-mode: var(--blend);
	}

	.echo path {
		fill: hsl(var(--hue) 80% 80%);
		stroke: none;
	}

	.cursor path {
		fill: hsl(var(--hue) 80% 80%);
		stroke: #1a1a1a;
		stroke-width: 1.5;
	}

	:global(.custom-cursor),
	:global(.custom-cursor *) {
		cursor: none !important;
	}
</style>
