import { it, expect } from 'vitest';
import { render } from '@testing-library/svelte';
import LoginSuccess from '$lib/components/molecules/LoginSuccess.svelte';

it('is a visual-only success screen', () => {
	const { container } = render(LoginSuccess);

	const overlay = container.querySelector('.login-success');
	// the login page announces "Ingelogd" itself, so the overlay is hidden from screen readers
	expect(overlay.getAttribute('aria-hidden')).toBe('true');
	expect(overlay.getAttribute('role')).toBeNull();
	expect(overlay.textContent).toContain('Ingelogd');
	expect(overlay.querySelector('.login-success__text')).toBeTruthy();
});
