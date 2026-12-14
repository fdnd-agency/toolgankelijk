<script>
	import { page } from '$app/stores';
	import AddButton from '$lib/components/atoms/AddButton.svelte';
	import BreadCrumbs from '$lib/components/molecules/BreadCrumbs.svelte';
	import FilterBreadCrumbs from '$lib/components/molecules/FilterBreadCrumbs.svelte';
	import FilterForm from '$lib/components/molecules/FilterForm.svelte';
	import Heading from '$lib/components/atoms/Heading.svelte';
	import Search from '$lib/components/atoms/Search.svelte';

	let {
		params,
		user,
		audits = [],
		websites = [],
		principles = [],
		heading,
		filters = []
	} = $props();

	// inside an audit you add a url, otherwise you add an audit
	let addHref = $derived(params?.auditUID ? `/audits/${params.auditUID}?add` : '/audits?add');
	let addLabel = $derived(params?.auditUID ? 'Url toevoegen' : 'Partner toevoegen');
	// tell the user what the search bar filters on this page
	let searchPlaceholder = $derived(params?.auditUID ? 'Zoek naar url...' : 'Zoek naar audit...');
	let searchLabel = $derived(params?.auditUID ? "Zoek naar url's" : 'Zoek naar audits');

	// routes where the search bar and add audit button are shown
	const topSubHeader = ['/audits', '/audits/[auditUID]'];
	let showTopSubHeader = $derived(topSubHeader.includes($page.route.id));
</script>

<div class="subheader-container">
	<section class="subheader-layout">
		<BreadCrumbs {params} {audits} {websites} {principles} />

		<Heading {heading}/>

		{#if showTopSubHeader}
			<AddButton href={addHref} label={addLabel}/>

			<Search placeholderProp={searchPlaceholder} labelProp={searchLabel}/>
		{/if}

		{#if user && user.isEmailVerified}
			<FilterBreadCrumbs {params} {audits} {websites} {principles} />
		{/if}

		<FilterForm {filters} />
	</section>
</div>

<style>
	.subheader-container{
		container-type: inline-size;
		container-name: subheader;
	}

	.subheader-layout{
		margin-inline: var(--margin-page-inline);
		margin-block: max(.5em, 2%) 5%;
		display: grid;
		grid-template-areas:
		'crumbs'
		'heading'
		'addbtn'
		'breadcr'
		'filter'
		'search';
		gap: var(--gap-small);
		align-items: center;
	}

	@container subheader (width > 740px) {
		.subheader-layout {
			grid-template-columns: 1fr auto auto;
			grid-template-areas:
				'crumbs  crumbs  crumbs'
				'heading addbtn  search'
				'breadcr filter  filter';
		}
	}

</style>