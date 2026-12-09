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

	it('marks the page with login-spread only while the button grows', async () => {
		let classDuringSpread = null;
		document.startViewTransition = vi.fn((update) => {
			classDuringSpread = document.documentElement.classList.contains('login-spread');
			const done = Promise.resolve(update());
			return { finished: done, ready: done, updateCallbackDone: done };
		});
		const { container } = render(LoginPage, { props: { form: null } });

		const done = submitWith(success);
		await vi.advanceTimersByTimeAsync(0);

		expect(document.startViewTransition).toHaveBeenCalledOnce();
		expect(classDuringSpread).toBe(true);
		expect(container.ownerDocument.querySelector('.login-success')).toBeTruthy();
		// gone again once the button has grown, so later navigations are not affected
		expect(document.documentElement.classList.contains('login-spread')).toBe(false);

		await vi.advanceTimersByTimeAsync(500);
		await done;
		delete document.startViewTransition;
	});

	it('never marks the page with login-spread with reduced motion', async () => {
		setReducedMotion(true);
		document.startViewTransition = vi.fn();
		render(LoginPage, { props: { form: null } });

		const done = submitWith(success);
		await tick();
		expect(document.documentElement.classList.contains('login-spread')).toBe(false);

		await vi.advanceTimersByTimeAsync(500);
		await done;
		expect(document.startViewTransition).not.toHaveBeenCalled();
		delete document.startViewTransition;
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
