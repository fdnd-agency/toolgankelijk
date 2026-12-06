<script>
	// placeholder: the home page still has to be designed (user story #400)
	import NavButton from '$lib/components/molecules/navButton.svelte';
</script>

<section>
	<h1>Toolgankelijk</h1>
	<p>
		Wij hebben samen met studenten van de Hogeschool van Amsterdam een praktische en
		overzichtelijke checklist ontwikkeld. In deze checklist wordt op een eenvoudige en
		begrijpelijke manier uitgelegd wat er komt kijken bij digitale toegankelijkheid van websites
		en apps. Daarnaast biedt de checklist concrete handvatten en duidelijke stappen die u kunt
		nemen om uw website en app toegankelijker te maken voor alle gebruikers, inclusief mensen met
		een beperking. Op deze manier kunt u stap voor stap werken aan een gebruiksvriendelijke,
		inclusieve en beter toegankelijke digitale omgeving.
	</p>
	<NavButton href="/audits">Bekijk alle audits</NavButton>

</section>

<style>
	section{
		margin-block: 2%;
		display: grid;
		gap: var(--gap-medium);
		justify-items: start;
	}
	p{
		max-width: 70ch;
	}
</style>