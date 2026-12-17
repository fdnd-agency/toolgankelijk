<script>
	import SkipLink from '../atoms/SkipLink.svelte'
	import Logo from '../atoms/LogoHeader.svelte'
	import NavLinks from '../molecules/NavLinks.svelte'
	import Hamburger from '$lib/components/organisms/HamburgerMenu.svelte'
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
		min-height: 15vh;
		background-color: var(--color-primary);
		display: flex;
		align-items: center;
		gap: var(--gap-big);
		padding: 0 5%;
	}
</style>
