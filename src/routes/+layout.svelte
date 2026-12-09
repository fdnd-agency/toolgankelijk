<script>
	import { page } from '$app/stores';
	import { onNavigate } from '$app/navigation';
	import Header from '$lib/components/organisms/Header.svelte';
	import SubHeader from '$lib/components/organisms/SubHeader.svelte';
	import '$lib/styles/login-transition.css';
	import { isLoginTransition, LOGIN_TRANSITION_CLASS } from '$lib/utils/loginTransition.js';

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

	// animates every page change with a view transition (default: crossfade)
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;

		// login → home page gets its own animation (src/lib/styles/login-transition.css),
		// scoped to a class on <html> that only exists during this transition
		const isLogin = isLoginTransition(navigation);
		if (isLogin) {
			document.documentElement.classList.add(LOGIN_TRANSITION_CLASS);
		}

		return new Promise((resolve) => {
			const transition = document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});

			if (isLogin) {
				transition.finished.finally(() => {
					document.documentElement.classList.remove(LOGIN_TRANSITION_CLASS);
				});
			}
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

<main id="main" tabindex="-1">
	{@render children?.()}
</main>
