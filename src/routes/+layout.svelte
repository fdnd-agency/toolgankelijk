<script>
	import { page } from '$app/stores';
	import { onNavigate } from '$app/navigation';
	import Header from '$lib/components/organisms/Header.svelte';
	import SubHeader from '$lib/components/organisms/SubHeader.svelte';
	import Cogwheel from '$lib/components/molecules/Cogwheel.svelte';

	// give the variables to the pages
	let { data, children } = $props();

	let params = $derived($page.params);

	let websitesArray = $derived(
		data.urlData?.url?.website?.urls || data.websitesData?.website?.urls || []
	);

	let websites = $derived(data.websitesData || []);
	let principles = $derived(data.principlesData?.principles || []);
	let partners = $derived(data.partnersData || []);

	let isPartnerPage = $derived(!!$page.params.partner || !!$page.params.slug);

	let heading = $derived({
		title:
			data.urlData?.url?.website?.title ??
			data.websitesData?.website?.title ??
			($page.route.id === '/audits' ? 'Partners' : ''),
		homepage: data.urlData?.url?.url ?? '',
		url: data.urlData?.url?.slug ?? ''
	});

	// the subheader (heading, breadcrumbs, filters) only belongs to the audit pages
	let showSubHeader = $derived($page.url.pathname.startsWith('/audits'));

	//
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<div class="content-wrapper">
	<Cogwheel />
	<div class="page">
		<Header />

		{#if showSubHeader}
			<SubHeader
				{params}
				{partners}
				websites={websitesArray}
				{principles}
				{heading}
				filters={$page.data.filters ?? []}
				user={data.user}
				overview={data.urlData?.url?.website || data.websitesData?.website}
			/>
		{/if}

		<main id="main" tabindex="-1">
			{@render children?.()}
		</main>
	</div>
</div>

<style>
	.content-wrapper {
		display: grid;
		grid-template-columns: 6em minmax(0, 1fr);
		min-height: 100vh;
	}
	
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			main {
				margin: 0;
				clip-path: inset(0);
				min-height: 100vh;
			}
			
			:global(main::before) {
				content: '';
				position: fixed;
				inset: 0;
				z-index: -1;
				pointer-events: none;
				background:
					url('/creepy-face.png') center / 40% no-repeat,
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
</style>
