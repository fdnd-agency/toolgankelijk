<script>
	import { page } from '$app/stores'
	import SkipLink from '../atoms/skipLink.svelte'
	import Logo from '../atoms/logoHeader.svelte'
	import NavLinks from '../molecules/navLinks.svelte'
	import Hamburger from '$lib/components/organisms/hamburgerMenu.svelte'
	
</script>

<header>
	<SkipLink />	
	<Logo />
	<NavLinks />
	<Hamburger />
</header>

<style>
	header {
		width: 100%;
		box-sizing: border-box;
		height: 15vh;
		background-color: var(--color-primary);
		display: flex;
		align-items: center;
		gap: var(--gap-big);
		padding: 0 5%;
	}
</style>
