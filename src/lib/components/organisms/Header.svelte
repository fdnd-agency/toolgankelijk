<script>
	import SkipLink from '../atoms/SkipLink.svelte'
	import Logo from '../atoms/LogoHeader.svelte'
	import NavLinks from '../molecules/NavLinks.svelte'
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
		/* logo and nav links pick their text colour from this with contrast-color() */
		--header-bg: var(--color-primary);
		background-color: var(--header-bg);
		display: flex;
		align-items: center;
		gap: var(--gap-big);
		padding: 0 5%;
	}
</style>
