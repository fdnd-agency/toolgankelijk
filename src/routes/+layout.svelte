<script>
	import { page } from '$app/stores';
	import { onNavigate } from '$app/navigation';
	import Header from '$lib/components/organisms/Header.svelte';
	import SubHeader from '$lib/components/organisms/SubHeader.svelte';
	import TrainTransition from '$lib/components/organisms/TrainTransition.svelte';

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

	// page transition: a train drives over the screen (animated with GSAP)
	let trainTransition;

	onNavigate((navigation) => trainTransition?.transition(navigation));
</script>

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

<TrainTransition bind:this={trainTransition} />
