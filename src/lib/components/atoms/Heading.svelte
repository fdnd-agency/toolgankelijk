<script>
	let { heading } = $props();
</script>

<svelte:head>
	{#if heading.url}
		<title>Toolboard {heading.title} {heading.url}</title>
		<meta
			name="description"
			content="Toolboard met overzicht van alle principes voor url: {heading.url}. Van audit: {heading.title}."
		/>
	{:else if heading.homepage}
		<title>Urls van {heading.title}</title>
		<meta name="description" content="Overzicht van alle urls van audit: {heading.title}." />
	{:else}
		<title>Auditoverzicht</title>
		<meta name="description" content="Overzicht van al je audits." />
	{/if}
</svelte:head>

<!-- This is the heading which is in the subheader -->
<h1>
	{heading.title}{#if heading.url}/{heading.url}{/if}
</h1>

<style>
	h1{
		grid-area: heading;
	}
</style>