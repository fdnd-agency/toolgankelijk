import { describe, it, expect } from 'vitest';
import {
	isLoginSuccess,
	isLoginTransition,
	LOGIN_SUCCESS_HOLD_MS,
	LOGIN_TRANSITION_CLASS,
	LOGIN_SPREAD_CLASS
} from '$lib/utils/loginTransition.js';

// builds a fake SvelteKit navigation object with only the parts we use
const nav = (from, to) => ({
	from: from ? { url: new URL(`http://localhost${from}`) } : null,
	to: to ? { url: new URL(`http://localhost${to}`) } : null
});

describe('isLoginSuccess', () => {
	it('is true for a redirect to /', () => {
		expect(isLoginSuccess({ type: 'redirect', location: '/' })).toBe(true);
	});

	it('is false for a redirect to /verify-email', () => {
		expect(isLoginSuccess({ type: 'redirect', location: '/verify-email' })).toBe(false);
	});

	it('is false for a failure', () => {
		expect(isLoginSuccess({ type: 'failure' })).toBe(false);
	});
});

describe('isLoginTransition', () => {
	it('is true for /login → /', () => {
		expect(isLoginTransition(nav('/login', '/'))).toBe(true);
	});

	it('is false for /info → /', () => {
		expect(isLoginTransition(nav('/info', '/'))).toBe(false);
	});

	it('is false for /login → /register', () => {
		expect(isLoginTransition(nav('/login', '/register'))).toBe(false);
	});

	it('is false when from is missing', () => {
		expect(isLoginTransition(nav(null, '/'))).toBe(false);
	});
});

it('exports the agreed constants', () => {
	expect(LOGIN_SUCCESS_HOLD_MS).toBe(500);
	expect(LOGIN_TRANSITION_CLASS).toBe('login-transition');
	expect(LOGIN_SPREAD_CLASS).toBe('login-spread');
});
