<script>
	import { page } from '$app/stores';
	import { onNavigate } from '$app/navigation';
	import Header from '$lib/components/templates/header.svelte';
	import SubHeader from '$lib/components/organisms/SubHeader.svelte';
	import { Canvas } from '@threlte/core'
  	import CursorEffect from '$lib/components/atoms/CursorEffect.svelte'
	import Checkbox from '$lib/components/molecules/checkbox.svelte'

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
			($page.route.id === '/' ? 'Partners' : ''),
		homepage: data.urlData?.url?.url ?? '',
		url: data.urlData?.url?.slug ?? ''
	});

	let showSubHeader = $derived(
		!$page.url.pathname.startsWith('/info') &&
			!$page.url.pathname.startsWith('/account') &&
			!$page.url.pathname.startsWith('/login') &&
			!$page.url.pathname.startsWith('/register') &&
			!$page.url.pathname.startsWith('/logout')
	);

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

<main id="main">
<label>
	 <Checkbox />
	Animatie aan/uitzetten
</label>
	
	{@render children?.()}
</main>

<div class="cursor-effect">
	<Canvas>
		<CursorEffect />
	</Canvas>
</div>

<style>
	label {
		display: flex;
		align-items: center;
		gap: 0.5em;
		padding: 1em 0;
	}

	:global(html:has(input:checked)) .cursor-effect {
    	position: fixed;
    	inset: 0;
    	width: 100vw;
    	height: 100vh;
    	z-index: 9999;
    	pointer-events: none;
	}
	
	
</style>