# Login → home page transition (design)

Branch: `405-feature-spike-2---login-page-transition`
Figma: Team Canvas → page "creative coding spikes Seb" → row "Home pagina empty-state" (8 frames, starting at node 654:1424)

## Intent

After a successful login the user should clearly see that logging in worked, and then be taken to the home page, where the tool is explained. The transition is the confirmation.

## Goals

- Right after the existing login form succeeds, the "Log in" button's text changes to "Ingelogd ✓". The button's pink background then spreads over the whole page while the text moves to the centre (Figma frame 1).
- The text moves to the "Account" link in the header while, at the same time, the pink surface shrinks towards the top-right corner (large rounded bottom-left corner), revealing the home page.
- The remaining pink shape grows to the left into the full header bar.
- At the end the header reads "Account" again, immediately.
- Short: about 2 s in total (0.4 s spread, 0.5 s hold, about 1 s to the home page).
- With `prefers-reduced-motion: reduce`, only the button text changes to "Ingelogd ✓". There is no spread, and a short fade leads to the home page.

## Non-goals

- Redesigning the home page (that is user story #400).
- Animating any other navigation.

## Anti-goals

- Anything that makes the app harder to use for people who rely on accessibility settings: the animation must respect `prefers-reduced-motion`, and the success must be announced to screen readers.
- Breaking login when the browser does not support View Transitions: login must then work exactly as it does now.

## Constraints

- SvelteKit 2 + Svelte 5. `src/routes/+layout.svelte` already calls `document.startViewTransition` in `onNavigate` for every navigation.
- The login action (`src/routes/login/+page.server.js`) answers with `redirect(302, '/')`, or with `/verify-email` for unverified users. Only the `/` case gets the animation.
- The "Account" link is the last link in `NavLinks.svelte`. Below a header width of 700px the nav is hidden (hamburger menu), so there is no "Account" link to move to.

## Approaches

1. **View Transitions API, building on the existing `onNavigate` (chosen).** The login page shows the pink success screen, then navigates. Shared `view-transition-name`s make the text move to "Account" without measuring positions. Custom keyframes with `clip-path` shape the pink surface. It is a real page transition, which is what this spike investigates. Trade-off: the page cannot be clicked for about a second, and browsers without support skip the animation.
2. **CSS overlay on the home page.** A one-time flag such as a cookie shows a pink layer on `/` that animates away. It works in every browser, but it is an animation played after the page loads, not a page transition, and the position of "Account" has to be measured in JavaScript.

## Design

1. **Success on the login page.** `use:enhance` gets a callback. Any result other than a redirect to `/` (an error, or a redirect to `/verify-email`) behaves exactly as today. On a redirect to `/`:
   - **Button text.** The submit button's text changes from "Log in" to "Ingelogd ✓", and its `aria-label` changes from "Inloggen" to "Ingelogd", so the accessible name matches the visible text. A `role="status"` element says "Ingelogd", so screen readers announce it (a changed button label is not announced by itself).
   - **Spread (no reduced motion, View Transitions supported).** A same-page view transition, about 0.4 s, adds the full-screen pink overlay (`LoginSuccess.svelte`, the existing component) with "Ingelogd ✓" centred. Shared names make the browser morph them:
     - button ↔ overlay: `view-transition-name: login-surface`. The button grows into the whole page.
     - button text ↔ overlay text: `view-transition-name: login-status`. The text moves from the button to the centre.
     A name may exist only once on the page during a transition. The button therefore carries these names only while the overlay is not shown. A state class on the form removes them in the same update that adds the overlay.
   - **Hold.** The full pink screen stays for 500 ms, then `applyAction(result)` follows the redirect to `/`. That starts the transition in step 2. The overlay text keeps the name `login-status`, so in step 2 it moves on to "Account".
   - **Reduced motion.** Only the button text and label change. No overlay is shown. After 500 ms the redirect follows, with the short fade from step 6.
   - **No View Transitions support.** The overlay appears at once, without the spread. After 500 ms the redirect follows.
2. **Only this transition is special.** In the layout's `onNavigate`, when going from `/login` to `/`, a class (for example `login-transition`) is set on `<html>` and removed when the transition finishes. All CSS for this animation is scoped to that class, so other navigations keep the default crossfade.
3. **Header colours with `contrast-color()`.** The header keeps using the existing `Header.svelte` on every page; no second header is added. `Header.svelte` gets a custom property `--header-bg` (default `var(--color-primary)`) and uses it as its background. `LogoHeader.svelte` and `NavLinks.svelte` set their text colour from it:
   ```css
   color: var(--color-neutral-white);          /* fallback */
   color: contrast-color(var(--header-bg));
   ```
   A pink background gives white text and a white background gives black text. `contrast-color()` uses the colour it is given, not what is visually behind the text. That is why the variable is needed.
4. **Shared names.** These are set in CSS on elements that already exist. Header markup does not change.
   - Success text (old page) ↔ "Account" link label (new page): `view-transition-name: login-status`. The browser moves the text. "Ingelogd ✓" fades into "Account" at the end of the move.
   - `<header>` on the new page: `view-transition-name: site-header`. This is the pink bar. It gets the name only on the new page, so it is not a separate layer while the pink surface shrinks.
   - The logo and `<nav>` on the new page each get their own name (`header-logo`, `header-nav`), so they are captured as separate layers that sit on the white page (Figma frames 5 and 6).
   - While the transition class is set, `--header-bg: white` is set **only on the logo and the nav**, not on `<header>`. Their snapshots are therefore captured with black text, while the header itself stays pink.
5. **Keyframes.**
   - `::view-transition-old(root)` (the pink login page): `clip-path: inset(... round ...)` shrinks from full screen to a rounded shape in the top-right corner. It runs at the same time as the text move, from 0 to about 0.6 s.
   - `::view-transition-new(site-header)`: `clip-path` grows from a small rounded patch on the right to the full header width, with the bottom-left radius going to 0. It runs from about 0.5 s to 1 s.
   - When the transition ends and the class is removed, the logo and nav go back to `contrast-color(pink)` = white. A short `color` transition (about 0.2 s) stops this from being a hard jump.
6. **Reduced motion.** With `prefers-reduced-motion: reduce`, there is no spread (step 1). The clip-path and move animations are replaced by a short crossfade (about 200 ms) from the login page, whose button reads "Ingelogd ✓", to the home page. The announcement stays.
7. **No support.** Without `document.startViewTransition`, the pink screen shows briefly without the spread, and then the home page loads normally. Without `contrast-color()`, the fallback keeps the header white on pink, as it is today.

## Calls I made (check these)

- The spread takes about 0.4 s, the full pink screen stays for 500 ms, and the whole sequence takes about 2 s.
- On narrow screens, where there is no "Account" link, the text fades out instead of moving. The pink surface still shrinks into the header.
- A class on `<html>` is used instead of view-transition *types*, because the class works in every browser that supports View Transitions and is easier to follow.

## Left to the builder

- Exact `clip-path` values and easing, tuned against the Figma frames.
- Easing of the spread, and whether the button's rounded corners animate to square.
