<script>
	import { page } from '$app/stores';
	import { invalidateAll } from '$app/navigation';
	import { onMount } from 'svelte';
	import Card from '$lib/components/organisms/card.svelte';
	import Pages from '$lib/components/organisms/pages.svelte';
	import NavButton from '$lib/components/molecules/navButton.svelte';
	import FormOverlay from '$lib/components/organisms/FormOverlay.svelte';
	import AddForm from '$lib/components/molecules/AddForm.svelte';

	let { data, form } = $props();

	let params = $derived($page.params);
	let partners = $derived(data.partnersData);

	let skip = $derived(data.skip);
	const first = $derived(data.first);
	let totalUrls = $derived(data.totalWebsites);
	const websitesList = $derived(data.websites.allWebsites || []);
	const currentPage = $derived(skip / first + 1);
	let showRegistrationSuccess = $derived(data.showRegistrationSuccess);
	const principles = $derived(data.principles);

	// ?add in the url opens the add form, it closes after a successful save and stays open when saving failed
	let showAddForm = $derived(
		($page.url.searchParams.has('add') && !form?.success) || form?.success === false
	);

	function scrollToTop(event) {
		event.preventDefault();
		const mainElement = document.getElementById('heading');
		mainElement.scrollIntoView({ behavior: 'smooth' });
	}

	onMount(() => {
		if (form?.success) {
			invalidateAll();
		}
	});
</script>

{#if showAddForm}
	<FormOverlay title="Partner toevoegen" closeHref="/audits">
		<AddForm
			action="?/addPartner"
			nameLabel="Partner naam"
			urlLabel="Website url"
			closeHref="/audits"
		/>
	</FormOverlay>
{/if}

{#if totalUrls > first}
	<Pages amount={totalUrls} perPage={first} {currentPage} />
{/if}

{#if showRegistrationSuccess}
	<div class="toast success"><p>Account succesvol aangemaakt!</p></div>
{/if}

{#if form?.success}
	<div class="toast success"><p>{form?.message}</p></div>
{:else if form?.success == false}
	<div class="toast error"><p>{form?.message}</p></div>
{/if}

<div class="card-main">
	<section class="card-container">
		<h2 class="omen">Durf jij te auditen?</h2>
		{#each data.websites as website}
			<Card {website} {principles} isUrl={false} />
		{/each}
	</section>
</div>

<div class="scroll-color-override">
	<NavButton
		size="small"
		variant="primary"
		showIcon={true}
		iconName="arrow"
		href="#main"
		aria-label="scroll naar boven"
		onClick={scrollToTop}
	></NavButton>
</div>

<style>
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {

			.card-main {
				clip-path: inset(0 -100vmax -100vmax);
			}
			
			.card-main:before {
				content: '';
				position: fixed;
				inset: 0;
				z-index: -1;
				pointer-events: none;
				background:
					url('/creepy-face.webp') center / 40% no-repeat,
					#050202;
				animation: eyes-grow linear both;
				animation-timeline: scroll(root);
				animation-range: 0 500px;
			}

			@keyframes -global-eyes-grow {
				from {
					scale: 1;
					filter: brightness(0.4);
				}
				to {
					scale: 1.8;
					filter: brightness(1.1) sepia(0.5) saturate(4) hue-rotate(-30deg);
				}
			}
		}
	}
	section {
		display: flex;
		justify-content: space-between;
	}

	a {
		/* Replaced hardcoded blue with accent-tertiary (closest match) */
		color: var(--color-accent-tertiary);
	}

	.scroll-color-override {
		position: relative;
		display: flex;
		justify-content: flex-end;
	}

	.scroll-color-override > :global(.navbutton) {
		background-color: #c7337f !important;
	}

	.scroll-color-override :global(svg),
	.scroll-color-override :global(img) {
		transform: rotate(180deg);
	}

	.card-container {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 3em;
		list-style-type: none;
		padding-block: 6em 10em;

		@media (max-width: 1080px) {
			grid-template-columns: 1fr;
		}
	}

	.toast {
		position: fixed;
		bottom: 5rem;
		right: 1rem;
		width: 12rem;
		backdrop-filter: blur(8px);
		border-radius: var(--border-radius-l);
		padding: 0.75rem;
		/* Removed hardcoded black shadow for better theme support */
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
		animation: fade-out 4s forwards;
		z-index: 2;
	}

	.toast p {
		color: var(--color-neutral-black);
		font-weight: 500;
	}

	.toast.success {
		/* Using the green HSL values from your global CSS for consistency */
		background-color: hsla(168, 65%, 41%, 0.2);
		border: 1px solid var(--color-accent-primary);
	}

	.toast.error {
		background-color: hsla(336, 100%, 45%, 0.2);
		border: 1px solid var(--color-primary);
	}

	@keyframes fade-out {
		from {
			transform: translateX(30vh);
			opacity: 1;
		}
		10% {
			transform: translateX(0);
			opacity: 1;
		}
		80% {
			transform: translateX(0);
			opacity: 1;
		}
		to {
			transform: translateX(30vh);
			opacity: 0;
		}
	}

	.omen {
		margin-block: 2em 1em;
		text-align: center;
		grid-column: 1/-1;
		font:
			clamp(2rem, 6vw, 4rem) 'IM Fell English SC',
			Georgia,
			serif;
		color: #e8bd7a;
		text-shadow:
			0 0 15px #c1121f,
			3px 3px 0 #3a0206;
	}

	@media (prefers-reduced-motion: no-preference) {
		.omen {
			animation: flicker 5s step-end infinite;
		}
	}

	@keyframes flicker {
		92% {
			opacity: 0.4;
		}
		94% {
			opacity: 1;
		}
		97% {
			opacity: 0.6;
		}
	}
</style>
