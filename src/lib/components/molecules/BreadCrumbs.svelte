<script>
	// breadcrumb trail above the subheader title: Home / partner / url / principle
	let { params = {}, partners = [], websites = [], principles = [] } = $props();

	let partnerList = $derived(Array.isArray(partners) ? partners : partners?.websites || []);

	let partner = $derived(partnerList.find((item) => item?.slug === params.auditUID));
	let url = $derived((websites || []).find((item) => item?.slug === params.urlUID));
	let principle = $derived((principles || []).find((item) => item?.slug === params.principleUID));

	// build the trail step by step, the last item is the current page
	let crumbs = $derived([
		{ label: 'Audits', href: '/audits' },
		...(params.auditUID
			? [{ label: partner?.title ?? params.auditUID, href: `/audits/${params.auditUID}` }]
			: []),
		...(params.urlUID
			? [{ label: url?.name ?? params.urlUID, href: `/audits/${params.auditUID}/${params.urlUID}` }]
			: []),
		...(params.principleUID
			? [
					{
						label: principle?.title ?? params.principleUID,
						href: `/audits/${params.auditUID}/${params.urlUID}/${params.principleUID}`
					}
				]
			: [])
	]);
</script>

<nav aria-label="Kruimelpad">
	<ol>
		{#each crumbs as crumb, i (crumb.href)}
			<li>
				<a href={crumb.href} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
					{crumb.label}
				</a>
			</li>
		{/each}
	</ol>
</nav>

<style>
	nav {
		grid-area: crumbs;
	}

	ol {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		list-style: none;
		padding: 0;
		margin: 0;
		font-size: 0.875rem;
		font-style: italic;
		color: var(--color-primary);
	}

	/* "/" separator via CSS, so screen readers don't read it out */
	li + li::before {
		content: '/';
		margin-inline: 0.75em;
	}

	a {
		color: inherit;
		text-decoration: none;
		display: inline-block;
		transition: scale .1s;

		&:active {
			scale: .95;
		}
	}

	a:hover,
	a[aria-current='page'] {
		text-decoration: underline;
	}

	a:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 4px;
		border-radius: var(--border-radius-s);
	}
</style>
