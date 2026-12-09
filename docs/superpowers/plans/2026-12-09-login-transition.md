# Login → Home Page Transition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After a successful login, show a full-screen "Ingelogd ✓" confirmation that animates, with the View Transitions API, into the existing header on the home page.

**Architecture:** The login form's `use:enhance` callback shows a success overlay, waits briefly, and then applies the redirect. The layout's existing `onNavigate` puts a class on `<html>` only for `/login` → `/`. A global stylesheet scoped to that class assigns `view-transition-name`s and `clip-path` keyframes. The header, logo and nav get their text colour from `contrast-color(var(--header-bg))`.

**Tech Stack:** SvelteKit 2, Svelte 5 (runes), View Transitions API, CSS `contrast-color()`, Vitest + @testing-library/svelte (jsdom).

**Spec:** `docs/superpowers/specs/2026-12-09-login-transition-design.md`

## Global Constraints

- Only a login whose result is a redirect to exactly `/` gets the overlay and animation. A redirect to `/verify-email` or a failed login behaves exactly as today.
- Success overlay text: `Ingelogd`, followed by the existing `check` icon (decorative, `aria-hidden`). The overlay has `role="status"`.
- Overlay hold time: `500` ms. Whole animation: about 1.5 s.
- Transition class on `<html>`: `login-transition`.
- View transition names: `login-status`, `site-header`, `header-logo`, `header-nav`.
- Header custom property: `--header-bg`, default `var(--color-primary)`. Text colour rule (fallback first):
  `color: var(--color-neutral-white); color: contrast-color(var(--header-bg));`
- `Header.svelte` stays the only header. No new header markup.
- `prefers-reduced-motion: reduce` → only a crossfade of about 200 ms.
- Without `document.startViewTransition`, login still works: overlay, then the normal page load.
- Commit messages follow the repo style: `[feature] … #405`.

## Review Focus

- **Unverified user logs in** (redirect to `/verify-email`): no overlay, normal redirect. Covered by `isLoginSuccess` tests (Task 1).
- **Wrong password:** the error message still shows and no overlay appears. Covered by `isLoginSuccess` tests (Task 1).
- **Any other navigation** (for example `/info` → `/`, or `/login` → `/register`): no special class, default crossfade. Covered by `isLoginTransition` tests (Task 1).
- **Narrow screen** (nav hidden below a header width of 700px): "Ingelogd" fades out instead of flying to a missing target, with no layout jump. Manual check in Task 5.
- **Double submit while the overlay is showing:** the overlay covers the form (`position: fixed; inset: 0`), so it cannot be clicked a second time. Manual check in Task 5.

---

## File Structure

| File | Responsibility |
|---|---|
| `src/lib/utils/loginTransition.js` (create) | Pure helpers and constants: when to show the overlay, when to animate |
| `src/lib/components/molecules/LoginSuccess.svelte` (create) | The pink full-screen "Ingelogd ✓" overlay |
| `src/routes/login/+page.svelte` (modify) | `enhance` callback: overlay → wait → apply redirect |
| `src/lib/components/organisms/Header.svelte`, `atoms/LogoHeader.svelte`, `molecules/NavLinks.svelte` (modify) | `--header-bg` and `contrast-color()`; a hook class on the Account label |
| `src/lib/styles/login-transition.css` (create) | All `::view-transition-*` rules and keyframes, scoped to `html.login-transition` |
| `src/routes/+layout.svelte` (modify) | Set and remove the class in `onNavigate`; import the stylesheet |

---

### Task 1: Transition helpers

**Files:**
- Create: `src/lib/utils/loginTransition.js`
- Test: `tests/lib/utils/loginTransition.test.js`

**Interfaces:**
- Produces:
  - `LOGIN_TRANSITION_CLASS = 'login-transition'`
  - `LOGIN_SUCCESS_HOLD_MS = 500`
  - `isLoginSuccess(result: { type: string, location?: string }) -> boolean`: true only for `type === 'redirect'` and `location === '/'`
  - `isLoginTransition(navigation: { from?: { url: URL } | null, to?: { url: URL } | null }) -> boolean`: true only for pathname `/login` → `/`

- [ ] **Step 1: Write the failing tests**

```js
import { describe, it, expect } from 'vitest';
import { isLoginSuccess, isLoginTransition, LOGIN_SUCCESS_HOLD_MS, LOGIN_TRANSITION_CLASS }
	from '$lib/utils/loginTransition.js';

const nav = (from, to) => ({
	from: from ? { url: new URL(`http://localhost${from}`) } : null,
	to: to ? { url: new URL(`http://localhost${to}`) } : null
});

describe('isLoginSuccess', () => {
	it('is true for a redirect to /', () =>
		expect(isLoginSuccess({ type: 'redirect', location: '/' })).toBe(true));
	it('is false for a redirect to /verify-email', () =>
		expect(isLoginSuccess({ type: 'redirect', location: '/verify-email' })).toBe(false));
	it('is false for a failure', () => expect(isLoginSuccess({ type: 'failure' })).toBe(false));
});

describe('isLoginTransition', () => {
	it('is true for /login → /', () => expect(isLoginTransition(nav('/login', '/'))).toBe(true));
	it('is false for /info → /', () => expect(isLoginTransition(nav('/info', '/'))).toBe(false));
	it('is false for /login → /register', () =>
		expect(isLoginTransition(nav('/login', '/register'))).toBe(false));
	it('is false when from is missing', () => expect(isLoginTransition(nav(null, '/'))).toBe(false));
});

it('exports the agreed constants', () => {
	expect(LOGIN_SUCCESS_HOLD_MS).toBe(500);
	expect(LOGIN_TRANSITION_CLASS).toBe('login-transition');
});
```

- [ ] **Step 2: Run the tests and check that they fail**

Run: `npx vitest run tests/lib/utils/loginTransition.test.js`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement the helpers in `src/lib/utils/loginTransition.js`** with the signatures above. Use optional chaining for a missing `from` or `to`.

- [ ] **Step 4: Run the tests and check that they pass**

Run: `npx vitest run tests/lib/utils/loginTransition.test.js`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/utils/loginTransition.js tests/lib/utils/loginTransition.test.js
git commit -m "[feature] add login transition helpers #405"
```

---

### Task 2: Success overlay on the login page

**Files:**
- Create: `src/lib/components/molecules/LoginSuccess.svelte`
- Modify: `src/routes/login/+page.svelte` (the `<form … use:enhance>` line and the script)
- Test: `tests/lib/components/loginSuccess.svelte.test.js`

**Interfaces:**
- Consumes: `isLoginSuccess`, `LOGIN_SUCCESS_HOLD_MS` (Task 1); `delay(ms)` from `src/lib/utils/delay.js`; `Icon` (`$lib/components/atoms/icon.svelte`, `iconName="check"`).
- Produces: the element `.login-success` (fixed, full screen, `background: var(--color-primary)`), containing `.login-success__text` with the text "Ingelogd". Task 4 gives `.login-success__text` the name `login-status`.

- [ ] **Step 1: Write the failing test**

```js
import { render, screen } from '@testing-library/svelte';
import LoginSuccess from '$lib/components/molecules/LoginSuccess.svelte';

it('announces the successful login', () => {
	render(LoginSuccess);
	const status = screen.getByRole('status');
	expect(status.textContent).toContain('Ingelogd');
	expect(status.querySelector('.login-success__text')).toBeTruthy();
	expect(status.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
});
```

- [ ] **Step 2: Run the test and check that it fails**

Run: `npx vitest run tests/lib/components/loginSuccess.svelte.test.js`
Expected: FAIL, component not found.

- [ ] **Step 3: Build `LoginSuccess.svelte`.** It is a `<div class="login-success" role="status">` with `<span class="login-success__text">Ingelogd <Icon …/></span>` centred. Use white text and a font size matching the Figma heading (about `2.5rem`, bold). Give the overlay `position: fixed; inset: 0; z-index: 100`. If `Icon` does not set `aria-hidden` on its svg, wrap it in `<span aria-hidden="true">` and change the assertion to check that wrapper.

- [ ] **Step 4: Run the test and check that it passes**

Run: `npx vitest run tests/lib/components/loginSuccess.svelte.test.js`
Expected: PASS.

- [ ] **Step 5: Wire it into `login/+page.svelte`.** Add `let loggedIn = $state(false)`. Replace `use:enhance` with `use:enhance={() => async ({ result, update }) => { … }}`:
  - if `isLoginSuccess(result)`: set `loggedIn = true`, `await delay(LOGIN_SUCCESS_HOLD_MS)`, then `await applyAction(result)` (from `$app/forms`)
  - otherwise: `await update()`

  Render `{#if loggedIn}<LoginSuccess />{/if}` after the `<section>`.

- [ ] **Step 6: Run the whole test suite**

Run: `npm test`
Expected: all PASS. The existing `tests/routes/login/page.server.test.js` is unaffected.

- [ ] **Step 7: Commit**

```bash
git add src/lib/components/molecules/LoginSuccess.svelte src/routes/login/+page.svelte tests/lib/components/loginSuccess.svelte.test.js
git commit -m "[feature] show login success overlay before redirect #405"
```

---

### Task 3: Header colours with `contrast-color()`

**Files:**
- Modify: `src/lib/components/organisms/Header.svelte` (style)
- Modify: `src/lib/components/atoms/LogoHeader.svelte` (the `a { color … }` rule and the focus outline)
- Modify: `src/lib/components/molecules/NavLinks.svelte` (the `a { color … }` rule; the label `<span>`)
- Test: `tests/lib/components/header.svelte.test.js`

**Interfaces:**
- Produces:
  - `--header-bg` on `header`; logo and nav read it.
  - the Account label span has the class `nav-account-label` (only for `href === '/account'`). Task 4 names it `login-status`.

- [ ] **Step 1: Add the failing test** to `header.svelte.test.js`:

```js
it('marks the Account label for the login transition', () => {
	render(Header, { props });
	const label = screen.getByRole('link', { name: 'Account' }).querySelector('.nav-account-label');
	expect(label?.textContent).toBe('Account');
	expect(screen.getByRole('link', { name: 'Home' }).querySelector('.nav-account-label')).toBeNull();
});
```

- [ ] **Step 2: Run the test and check that it fails**

Run: `npx vitest run tests/lib/components/header.svelte.test.js`
Expected: the new test FAILS and the existing ones pass.

- [ ] **Step 3: Implement.**
  - `Header.svelte`: `--header-bg: var(--color-primary); background-color: var(--header-bg);`
  - `LogoHeader.svelte` and `NavLinks.svelte` `a`: the colour rule from Global Constraints, plus `transition: color 0.2s ease` (keep NavLinks' existing `scale` transition in the same declaration). Change the logo's focus outline colour to `currentColor`.
  - `NavLinks.svelte`: `<span class:nav-account-label={link.href === '/account'}>`.

- [ ] **Step 4: Run the tests and check that they pass**

Run: `npx vitest run tests/lib/components/header.svelte.test.js`
Expected: all PASS.

- [ ] **Step 5: Check in the browser** (`npm run dev`) that the header looks exactly as before (white on pink). In DevTools, set `--header-bg: white` on `header`: the logo and links turn black. In a browser without `contrast-color()` support they stay white.

- [ ] **Step 6: Commit**

```bash
git add src/lib/components/organisms/Header.svelte src/lib/components/atoms/LogoHeader.svelte src/lib/components/molecules/NavLinks.svelte tests/lib/components/header.svelte.test.js
git commit -m "[feature] header text colour via contrast-color #405"
```

---

### Task 4: View transition (class, names, keyframes)

**Files:**
- Create: `src/lib/styles/login-transition.css`
- Modify: `src/routes/+layout.svelte:35-44` (`onNavigate`) and its imports

**Interfaces:**
- Consumes: `isLoginTransition`, `LOGIN_TRANSITION_CLASS` (Task 1); `.login-success`, `.login-success__text` (Task 2); `.nav-account-label`, `--header-bg` (Task 3).

- [ ] **Step 1: Update `onNavigate`.** When `isLoginTransition(navigation)` is true, add `LOGIN_TRANSITION_CLASS` to `document.documentElement` **before** `startViewTransition`, keep the returned transition object, and remove the class in `transition.finished.finally(…)`. If `startViewTransition` is missing, do nothing (as today). Import `'$lib/styles/login-transition.css'` in the layout script.

- [ ] **Step 2: Write `login-transition.css`.** Every rule is prefixed with `html.login-transition`.
  - **Names, old page:** `.login-success__text { view-transition-name: login-status }`. The login page's header gets **no** name. Scope it with `:has(.login-success)` or similar, so the header is only part of the pink root snapshot.
  - **Names, new page:** `header` → `site-header`; `.logo-header` → `header-logo`; `header nav` → `header-nav`; `.nav-account-label` → `login-status`. These apply only once `.login-success` is gone (the new DOM), for example `html.login-transition:not(:has(.login-success)) header`.
  - **Black-on-white snapshots:** `.logo-header, header nav { --header-bg: white }` inside the same new-page scope. Do not set it on `header`.
  - **`::view-transition-old(root)`:** keyframes `login-shrink`, 0–600 ms, `ease-in-out`, `clip-path: inset(0 0 0 0 round 0)` → a rounded patch in the top-right corner around the Account link, for example `inset(0 0 calc(100% - 15vh) 70% round 0 0 0 7.5vh)`. Tune against Figma frames 4–6. `::view-transition-new(root)` is shown straight away (`animation: none`).
  - **`::view-transition-group(login-status)`:** duration 600 ms, same easing as the shrink. Old text fades out and new text fades in during the last 150 ms.
  - **`::view-transition-new(site-header)`:** keyframes `header-grow`, 500–1000 ms, `clip-path: inset(0 0 0 75% round 0 0 0 7.5vh)` → `inset(0 0 0 0 round 0)`, with `animation-fill-mode: both`.
  - **`header-logo`, `header-nav`:** `animation: none` on their old and new images, so they stay visible on the white page for the whole sequence.
  - **Narrow screens:** below 700px there is no `.nav-account-label` in view. Add `@container header (max-width: 699px)` or a media query fallback so the old `login-status` image fades out over 300 ms.
  - **Reduced motion:** `@media (prefers-reduced-motion: reduce)` sets all of the above to `animation: 200ms ease both fade` on old/new root, with no clip-path or move.

- [ ] **Step 3: Run the test suite**

Run: `npm test`
Expected: all PASS (no new unit tests here; the CSS is checked in Task 5).

- [ ] **Step 4: Commit**

```bash
git add src/lib/styles/login-transition.css src/routes/+layout.svelte
git commit -m "[feature] animate login to home page with view transitions #405"
```

---

### Task 5: Check in the browser against Figma

**Files:** none. Only fix `login-transition.css` values if needed.

- [ ] **Step 1:** Run `npm run dev`, log in with a verified test account in Chrome, and record the transition (Playwright screenshots at about 0, 300, 600, 900 and 1200 ms, or DevTools → Animations panel at 10% speed).
- [ ] **Step 2:** Compare with Figma frames 1, 3, 4, 5, 6, 7 and 8 (row "Home pagina empty-state"). Expected: the pink screen with centred "Ingelogd ✓"; the text and the pink surface moving to the top-right together; the logo and nav black on white; the bar growing to the left; the final header white on pink with "Account".
- [ ] **Step 3:** Check the Review Focus cases: unverified account (no overlay), wrong password (error, no overlay), `/info` → `/` (default crossfade), window narrower than 700px (text fades), reduced motion turned on in the OS (short fade only), and Firefox or Safari (works or degrades to overlay + normal load).
- [ ] **Step 4:** With VoiceOver on, log in. Expected: "Ingelogd" is announced.
- [ ] **Step 5: Commit any tuning**

```bash
git add src/lib/styles/login-transition.css
git commit -m "[fix] tune login transition timing against design #405"
```
