import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';

// keep the submit function that the page passes to use:enhance, so the test can call it
const mocked = vi.hoisted(() => ({ submit: null, applyAction: null }));

vi.mock('$app/forms', () => ({
	enhance: (node, submit) => {
		mocked.submit = submit;
	},
	applyAction: (...args) => mocked.applyAction(...args)
}));

import LoginPage from '../../../src/routes/login/+page.svelte';

const success = { type: 'redirect', status: 302, location: '/' };
const failure = { type: 'failure', status: 400, data: { message: 'x' } };

function setReducedMotion(matches) {
	window.matchMedia = vi.fn().mockReturnValue({ matches });
}

// runs the page's enhance callback with a form result, like SvelteKit does after submitting
function submitWith(result, update = vi.fn()) {
	return mocked.submit()({ result, update });
}

const submitButton = (container) => container.querySelector('button[type="submit"]');

describe('login page success state', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		mocked.applyAction = vi.fn();
		setReducedMotion(false);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('shows Ingelogd on the button after a successful login', async () => {
		const { container } = render(LoginPage, { props: { form: null } });

		const done = submitWith(success);
		await tick();

		const button = submitButton(container);
		expect(button.getAttribute('aria-label')).toBe('Ingelogd');
		expect(button.textContent).toContain('Ingelogd');
		expect(screen.getByRole('status').textContent).toBe('Ingelogd');

		await vi.advanceTimersByTimeAsync(500);
		await done;
	});

	it('follows the redirect after 500 ms', async () => {
		render(LoginPage, { props: { form: null } });

		const done = submitWith(success);
		await vi.advanceTimersByTimeAsync(499);
		expect(mocked.applyAction).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(1);
		await done;
		expect(mocked.applyAction).toHaveBeenCalledOnce();
		expect(mocked.applyAction).toHaveBeenCalledWith(success);
	});

	it('shows the overlay without reduced motion', async () => {
		const { container } = render(LoginPage, { props: { form: null } });

		const done = submitWith(success);
		await tick();

		expect(container.ownerDocument.querySelector('.login-success')).toBeTruthy();

		await vi.advanceTimersByTimeAsync(500);
		await done;
	});

	it('shows no overlay with reduced motion', async () => {
		setReducedMotion(true);
		const { container } = render(LoginPage, { props: { form: null } });

		const done = submitWith(success);
		await tick();

		expect(container.ownerDocument.querySelector('.login-success')).toBeNull();
		expect(submitButton(container).disabled).toBe(true);

		await vi.advanceTimersByTimeAsync(500);
		await done;
	});

	it('keeps the button as it was when login fails', async () => {
		const { container } = render(LoginPage, { props: { form: null } });
		const update = vi.fn();

		await submitWith(failure, update);
		await tick();

		expect(update).toHaveBeenCalledOnce();
		expect(mocked.applyAction).not.toHaveBeenCalled();
		expect(submitButton(container).getAttribute('aria-label')).toBe('Inloggen');
		expect(container.ownerDocument.querySelector('.login-success')).toBeNull();
	});
});
