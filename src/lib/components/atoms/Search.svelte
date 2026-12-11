<script>
	// not yet refactored should be in the subheader
	import { onMount } from 'svelte';
	import Icon from '$lib/components/atoms/icon.svelte';

	let { placeholderProp = 'Zoeken', labelProp = 'Zoeken' } = $props();

	let input = $state();

	function submitPartner() {
		let websites = document.querySelectorAll('.website');

		websites.forEach((website) => {
			if (!website.innerText.toUpperCase().includes(input.toUpperCase())) {
				website.classList.add('container-off');
			} else {
				website.classList.remove('container-off');
			}
		});
	}

	onMount(() => {
		document.querySelector('form').classList.remove('form-off');
	});
</script>

<form class="form-off" oninput={submitPartner}>
	<label for="partner-search" class="visually-hidden">{labelProp}</label>
	<input type="search" id="partner-search" placeholder={placeholderProp} bind:value={input} />
	<button aria-label="Zoeken">
		<Icon showIcon={true} iconName="search" size="small"/>
	</button>
</form>

<style>
	form {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-weight: 600;
		grid-area: search;
		border: 2px solid var(--color-neutral-black);
		border-radius: var(--border-radius-m);
		width: clamp(12em, 100%, 20em);
		box-sizing: border-box;
		height: var(--height-elements-medium);

		@container subheader (width > 740px){
			justify-content: flex-end;
		}
	}

	.form-off {
		display: none;
	}

	/* hidden on screen but still read by screen readers */
	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	input {
		padding: 0.5em;
		border: none;
		color: var(--color-neutral-black);
		font-size: 1em;
		height: 100%;
		background: transparent;
		width: 100%;
	}

	input::placeholder {
		color: var(--color-neutral-black);
		opacity: 0.8;
	}

	form:has(input:focus-visible) {
		outline: 2px solid var(--color-primary);
		outline-offset: 2px;
	}

	input:focus-visible {
		outline: none;
	}

	/* replace the browser's default clear button with the cross icon from the icon set (Chrome, Edge, Safari) */
	input::-webkit-search-cancel-button {
		-webkit-appearance: none;
		appearance: none;
		width: 1em;
		height: 1em;
		background-color: var(--color-neutral-black);
		--cross-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M23.8334 23.8334L7.16675 7.16675M23.8334 7.16675L7.16675 23.8334' stroke='black' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E");
		-webkit-mask: var(--cross-icon) no-repeat center / contain;
		mask: var(--cross-icon) no-repeat center / contain;
		cursor: pointer;
	}

	button{
		margin: 0.5em;
		display: flex;
		outline: none;
	}

	button:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: 2px;
		border-radius: inherit;
	}
</style>
