<script>
	let { iconName, showIcon = false, size = 'default' } = $props();

	// all the icons will be imported
	import AccountIcon from '$lib/components/atoms/icons/accountIcon.svelte';
	import AddIcon from '$lib/components/atoms/icons/addIcon.svelte';
	import AlertIcon from '$lib/components/atoms/icons/alertIcon.svelte';
	import AlphabeticalIcon from '$lib/components/atoms/icons/alphabeticalIcon.svelte';
	import ArrowIcon from '$lib/components/atoms/icons/arrowIcon.svelte';
	import AuditIcon from '$lib/components/atoms/icons/auditIcon.svelte';
	import AuditsIcon from '$lib/components/atoms/icons/AuditsIcon.svelte';
	import BulbIcon from '$lib/components/atoms/icons/bulbIcon.svelte';
	import CheckIcon from '$lib/components/atoms/icons/checkIcon.svelte';
	import ChevronIcon from '$lib/components/atoms/icons/ChevronIcon.svelte';
	import CrossIcon from '$lib/components/atoms/icons/crossIcon.svelte';
	import DeleteIcon from '$lib/components/atoms/icons/deleteIcon.svelte';
	import EditIcon from '$lib/components/atoms/icons/editIcon.svelte';
	import FilterIcon from '$lib/components/atoms/icons/filterIcon.svelte';
	import HomeIcon from '$lib/components/atoms/icons/homeIcon.svelte';
	import InfoIcon from '$lib/components/atoms/icons/infoIcon.svelte';
	import MenuIcon from '$lib/components/atoms/icons/menuIcon.svelte';
	import MoonIcon from '$lib/components/atoms/icons/moonIcon.svelte';
	import SearchIcon from '$lib/components/atoms/icons/searchIcon.svelte';
	import SunIcon from '$lib/components/atoms/icons/sunIcon.svelte';

	const iconMap = {
		account: AccountIcon,
		add: AddIcon,
		alert: AlertIcon,
		alphabetical: AlphabeticalIcon,
		arrow: ArrowIcon,
		audit: AuditIcon,
		audits: AuditsIcon,
		bulb: BulbIcon,
		check: CheckIcon,
		chevron: ChevronIcon,
		cross: CrossIcon,
		delete: DeleteIcon,
		edit: EditIcon,
		filter: FilterIcon,
		home: HomeIcon,
		info: InfoIcon,
		menu: MenuIcon,
		moon: MoonIcon,
		search: SearchIcon,
		sun: SunIcon
	};

	const ActiveIcon = $derived(iconName ? iconMap[iconName] : null);
</script>

<!-- it shows the icon -->
{#if showIcon && ActiveIcon}
	<span class="icon" class:small={size === 'small'}>
		<ActiveIcon />
	</span>
{/if}

<style>
	.icon {
		display: contents;
	}

	.icon :global(svg) {
		width: 2em;
		height: 2em;
	}

	.icon.small :global(svg) {
		width: var(--icon-small);
		height: var(--icon-small);
	}
</style>