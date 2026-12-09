// class on <html> while the login → home page view transition runs
export const LOGIN_TRANSITION_CLASS = 'login-transition';

// class on <html> while the login button grows into the success screen (login page only)
export const LOGIN_SPREAD_CLASS = 'login-spread';

// how long the "Ingelogd" screen stays visible before navigating
export const LOGIN_SUCCESS_HOLD_MS = 500;

// true when the login form action redirects to the home page (a successful login)
export function isLoginSuccess(result) {
	return result.type === 'redirect' && result.location === '/';
}

// true when SvelteKit navigates from the login page to the home page
export function isLoginTransition(navigation) {
	return navigation.from?.url.pathname === '/login' && navigation.to?.url.pathname === '/';
}
