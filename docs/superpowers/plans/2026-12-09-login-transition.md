# Login → Home Page Transition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After a successful login, show a full-screen "Ingelogd ✓" confirmation that animates, with the View Transitions API, into the existing header on the home page.

**Architecture:** The login form's `use:enhance` callback shows a success overlay, waits briefly, and then applies the redirect. The layout's existing `onNavigate` puts a class on `<html>` only for `/login` → `/`. A global stylesheet scoped to that class assigns `view-transition-name`s and `clip-path` keyframes. The header, logo and nav get their text colour from `contrast-color(var(--header-bg))`.

**Tech Stack:** SvelteKit 2, Svelte 5 (runes), View Transitions API, CSS `contrast-color()`, Vitest + @testing-library/svelte (jsdom).

**Spec:** `docs/superpowers/specs/2026-12-09-login-transition-design.md`

## Global Constraints

- Only a login whose result is a redirect to exactly `/` gets the overlay and animation. A redirect to `/verify-email` or a failed login behaves exactly as today.
- Success text, on the button and on the overlay: `Ingelogd`, followed by the existing `check` icon (decorative, `aria-hidden`). The overlay has `role="status"`.
- On success the submit button's `aria-label` changes from `Inloggen` to `Ingelogd`.
- Spread (button → full screen): about 400 ms. Hold time after the spread: `500` ms. Whole animation: about 2 s.
- Transition class on `<html>`: `login-transition`.
- View transition names: `login-surface`, `login-status`, `site-header`, `header-logo`, `header-nav`. Each name may be on only one element at a time.
- Reduced motion on the login page: only the button text and label change. No overlay and no spread.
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
- **Double submit after success:** with the overlay, the form is covered (`position: fixed; inset: 0`). With reduced motion there is no overlay, so the button is disabled once `loggedIn` is true. Covered by a test in Task 2.
- **Duplicate view-transition names during the spread:** if the button keeps `login-surface` or `login-status` while the overlay has them, the browser skips the animation. Manual check in Task 5 (DevTools console shows an "Unexpected duplicate view-transition-name" error).

---

## File Structure

| File | Responsibility |
|---|---|
| `src/lib/utils/loginTransition.js` (create) | Pure helpers and constants: when to show the overlay, when to animate |
| `src/lib/components/molecules/LoginSuccess.svelte` (create) | The pink full-screen "Ingelogd ✓" overlay |
| `src/routes/login/+page.svelte` (modify) | `enhance` callback: button text + label → spread into overlay → wait → apply redirect |
| `src/lib/components/organisms/Header.svelte`, `atoms/LogoHeader.svelte`, `molecules/NavLinks.svelte` (modify) | `--header-bg` and `contrast-color()`; a hook class on the Account label |
| `src/lib/styles/login-transition.css` (create) | All `::view-transition-*` rules and keyframes: the spread (Task 2) and the login → home rules scoped to `html.login-transition` (Task 4) |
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

### Task 2: Success state on the login page (button text, spread, overlay)

**Files:**
- Create: `src/lib/components/molecules/LoginSuccess.svelte`
- Create: `src/lib/styles/login-transition.css` (only the spread section here; Task 4 adds the rest)
- Modify: `src/routes/login/+page.svelte` (script, form, submit button, styles)
- Modify: `src/routes/+layout.svelte` (import the stylesheet)
- Test: `tests/lib/components/loginSuccess.svelte.test.js`, `tests/routes/login/page.svelte.test.js`

**Interfaces:**
- Consumes: `isLoginSuccess`, `LOGIN_SUCCESS_HOLD_MS` (Task 1); `delay(ms)` from `src/lib/utils/delay.js`; `Icon` (`$lib/components/atoms/icon.svelte`, `iconName="check"`).
- Produces:
  - the element `.login-success` (fixed, full screen, `background: var(--color-primary)`), containing `.login-success__text` with the text "Ingelogd". The overlay has the names `login-surface` (itself) and `login-status` (`.login-success__text`) **at all times**. Task 4 relies on `login-status` still being on `.login-success__text` when the page navigates.
  - the submit button has the names `login-surface` (button) and `login-status` (its `.text` span) **only while `.login-success` is not rendered**.
  - `src/lib/styles/login-transition.css`, imported once in `src/routes/+layout.svelte`.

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

- [ ] **Step 5: Move the announcement to the login page.** With reduced motion there is no overlay, so the overlay cannot be the one that announces. Change `LoginSuccess.svelte` to `aria-hidden="true"` with no `role`; it is purely visual now. Update its test to assert `aria-hidden="true"` on `.login-success`, the text "Ingelogd", and `.login-success__text`. Run it and check that it fails before the change and passes after it.

- [ ] **Step 6: Write the failing login page tests** in `tests/routes/login/page.svelte.test.js`. Mock `$app/forms` so that `enhance` stores its submit function (`enhance: (node, submit) => { captured = submit }`), and so that `applyAction` is `vi.fn()`. Stub `window.matchMedia` per test. Use `vi.useFakeTimers()`. Run the callback as `await captured()({ result, update })` (advance timers by 500 ms before awaiting).
  - `shows Ingelogd on the button after a successful login`: result `{ type: 'redirect', location: '/' }` → the button's `aria-label` is `Ingelogd`, its text contains `Ingelogd`, `getByRole('status').textContent` is `Ingelogd`.
  - `follows the redirect after 500 ms`: `applyAction` was not called before 500 ms and was called once with the result after 500 ms.
  - `shows the overlay without reduced motion`: `matchMedia` → `matches: false` → `.login-success` exists.
  - `shows no overlay with reduced motion`: `matchMedia` → `matches: true` → `.login-success` is null, and the button is `disabled`.
  - `keeps the button as it was when login fails`: result `{ type: 'failure', status: 400, data: { message: 'x' } }` → `update` called once, `applyAction` not called, `aria-label` still `Inloggen`, no `.login-success`.

  Run: `npx vitest run tests/routes/login/page.svelte.test.js`
  Expected: FAIL. The button label tests and the reduced motion test fail, because the current page always shows the overlay and never changes the button.

- [ ] **Step 7: Implement in `login/+page.svelte`.**
  - Keep `let loggedIn = $state(false)` (button text and label) and add `let showOverlay = $state(false)`.
  - On a success result: set `loggedIn = true`. If `matchMedia('(prefers-reduced-motion: reduce)').matches` is false: when `document.startViewTransition` exists, run `document.startViewTransition(async () => { showOverlay = true; await tick(); })` and `await` its `.finished`; otherwise set `showOverlay = true`. Then `await delay(LOGIN_SUCCESS_HOLD_MS)` and `await applyAction(result)`. Any other result: `await update()`.
  - Button: `aria={loggedIn ? 'Ingelogd' : 'Inloggen'}`, `disabled={loggedIn}`. Its children are `Log in`, or `Ingelogd` plus `<span aria-hidden="true"><Icon showIcon iconName="check" /></span>`.
  - Add a visually hidden `<p role="status">{loggedIn ? 'Ingelogd' : ''}</p>` that is always rendered, so screen readers pick up the change. Use the same `.visually-hidden` CSS as `SelectField.svelte`.
  - Render `{#if showOverlay}<LoginSuccess />{/if}`.
  - Names on the button (scoped CSS in the page): `form:not(.has-overlay) :global(.navbutton) { view-transition-name: login-surface }` and `form:not(.has-overlay) :global(.navbutton .text) { view-transition-name: login-status }`, with `class:has-overlay={showOverlay}` on the `<form>`.
  - In `LoginSuccess.svelte`: `.login-success { view-transition-name: login-surface }` and `.login-success__text { view-transition-name: login-status }`.

- [ ] **Step 8: Create `src/lib/styles/login-transition.css` with the spread and import it in `+layout.svelte`.** `::view-transition-group(login-surface)` and `::view-transition-group(login-status)`: `animation-duration: 400ms`, `ease-out`. `::view-transition-old(login-surface)` and `::view-transition-new(login-surface)`: `height: 100%` so the pink stretches instead of keeping its aspect ratio. Inside `@media (prefers-reduced-motion: reduce)` nothing is needed, because there is no spread then.

- [ ] **Step 9: Run the login tests and the whole suite**

Run: `npx vitest run tests/routes/login/page.svelte.test.js tests/lib/components/loginSuccess.svelte.test.js`
Expected: all PASS.
Run: `npm test`
Expected: all PASS. The existing `tests/routes/login/page.server.test.js` is unaffected.

- [ ] **Step 10: Check in the browser.** Run `npm run dev` and log in. Expected: the button reads "Ingelogd ✓", the pink grows from the button to the whole page, and the text moves to the centre. With reduced motion turned on in the OS: only the button changes. The DevTools console shows no view-transition-name errors.

- [ ] **Step 11: Commit**

```bash
git add src/lib/components/molecules/LoginSuccess.svelte src/lib/styles/login-transition.css src/routes/login/+page.svelte src/routes/+layout.svelte tests/lib/components/loginSuccess.svelte.test.js tests/routes/login/page.svelte.test.js
git commit -m "[feature] grow login button into success screen #405"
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
- Modify: `src/lib/styles/login-transition.css` (created in Task 2)
- Modify: `src/routes/+layout.svelte:35-44` (`onNavigate`) and its imports

**Interfaces:**
- Consumes: `isLoginTransition`, `LOGIN_TRANSITION_CLASS` (Task 1); `.login-success`, `.login-success__text` (Task 2); `.nav-account-label`, `--header-bg` (Task 3).

- [ ] **Step 1: Update `onNavigate`.** When `isLoginTransition(navigation)` is true, add `LOGIN_TRANSITION_CLASS` to `document.documentElement` **before** `startViewTransition`, keep the returned transition object, and remove the class in `transition.finished.finally(…)`. If `startViewTransition` is missing, do nothing (as today). The stylesheet is already imported (Task 2).

- [ ] **Step 2: Add the login → home rules to `login-transition.css`.** Keep the spread section from Task 2. Every new rule is prefixed with `html.login-transition`.
  - **Names, old page:** `.login-success__text` already has `login-status` (Task 2). Set `.login-success { view-transition-name: none }`, so the pink overlay is part of the root snapshot that shrinks, not a separate `login-surface` layer. The login page's header gets **no** name. Scope it with `:has(.login-success)` or similar, so the header is only part of the pink root snapshot.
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

---

## As built (deviations from this plan)

The tasks above are the plan as written. The animation was then tuned in the browser together with the product owner. The design document describes the result. Deviations, per task:

- **Task 2:** the check icon has no `aria-hidden` of its own, so the overlay wraps it (later the whole overlay became `aria-hidden`). The spread takes 800 ms instead of 400 ms and got a blob shape (`@keyframes login-spread-blob`, `shape()`), scoped to `html:not(.login-transition)` so it does not affect the login → home transition.
- **Task 3:** the `color` transition on the logo and nav links was removed again in Task 4. At the end of the transition it faded the links from black to white a second time.
- **Task 4:**
  - The overlay keeps `login-surface` (not `none`). Being its own layer lets it lie between the home page and the black logo/nav.
  - The header no longer grows on its own (`header-grow`). It stays hidden, and the blob itself becomes the header shape.
  - The shapes use `shape()` instead of `inset()` (which is kept as the fallback). The timeline is pull together (0–50%), charge (50–88%) and shoot (88–100%), over `--login-duration` (2000 ms).
  - The easing is set per keyframe. One easing on the whole animation restarted at every keyframe and made the movement stop and go.
  - The logo and nav turn white with `filter: invert(1)` when the blob reaches them. The Account icon has its own layer (`header-account-icon`), so the invert does not turn it black.
  - "Ingelogd ✓" fades into "Account" in the last 200 ms, tied to `--login-duration`.
- **Task 5:** checked by the product owner in the browser while tuning.
