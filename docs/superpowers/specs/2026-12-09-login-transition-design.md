# Login → home page transition (design)

Branch: `405-feature-spike-2---login-page-transition`
Figma: Team Canvas → page "creative coding spikes Seb" → row "Home pagina empty-state" (8 frames, starting at node 654:1424)

## Intent

After a successful login the user should clearly see that logging in worked, and then be taken to the home page, where the tool is explained. The transition is the confirmation.

## Goals

- Right after the existing login form succeeds, the "Log in" button's text changes to "Ingelogd ✓". The button's pink background then spreads over the whole page as a wobbling blob while the text moves to the centre (Figma frame 1).
- The pink surface turns into a liquid blob that pulls together into a round drop behind the "Account" link, while "Ingelogd ✓" moves there in the same movement. This reveals the home page.
- The drop charges up (it gets smaller and tighter towards the right) and then shoots to the left, round front first, to fill the header bar.
- At the end the header reads "Account" again, immediately.
- Lively and smooth: rounded shapes only (no sharp corners), and no stop-and-go between the stages.
- About 3.3 s in total (0.8 s spread, 0.5 s hold, 2 s to the home page).
- The Figma frames are the storyboard, not a frame-by-frame spec. The movement was tuned in the browser after the first build.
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

1. **View Transitions API, building on the existing `onNavigate` (chosen).** The login page shows the pink success screen, then navigates. Shared `view-transition-name`s make the text move to "Account" without measuring positions. Custom keyframes with `clip-path` shape the pink surface. It is a real page transition, which is what this spike investigates. Trade-off: the page cannot be clicked during the transition (about 2 s), and browsers without support skip the animation.
2. **CSS overlay on the home page.** A one-time flag such as a cookie shows a pink layer on `/` that animates away. It works in every browser, but it is an animation played after the page loads, not a page transition, and the position of "Account" has to be measured in JavaScript.

## Design

1. **Success on the login page.** `use:enhance` gets a callback. Any result other than a redirect to `/` (an error, or a redirect to `/verify-email`) behaves exactly as today. On a redirect to `/`:
   - **Button text.** The submit button's text changes from "Log in" to "Ingelogd ✓", and its `aria-label` changes from "Inloggen" to "Ingelogd", so the accessible name matches the visible text. A `role="status"` element says "Ingelogd", so screen readers announce it (a changed button label is not announced by itself).
   - **Spread (no reduced motion, View Transitions supported).** A same-page view transition, 800 ms, adds the full-screen pink overlay (`LoginSuccess.svelte`, the existing component) with "Ingelogd ✓" centred. Shared names make the browser morph them:
     - button ↔ overlay: `view-transition-name: login-surface`. The button grows into the whole page.
     - button text ↔ overlay text: `view-transition-name: login-status`. The text moves from the button to the centre.
     A name may exist only once on the page during a transition. The button therefore carries these names only while the overlay is not shown. A state class on the form removes them in the same update that adds the overlay.
     While the box grows, `clip-path: shape()` makes the pink a blob (`@keyframes login-spread-blob`): button shape → corners pulled in and sides bulging (45%) → exactly the full screen. The shape is in percentages of the growing box, so the wobble grows with it. Browsers without `shape()` get the plain growing box.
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
4. **Layers and names.** These are set in CSS on elements that already exist. Header markup does not change. Names on the new page only apply when `.login-success` is gone (`html.login-transition:not(:has(.login-success))`), so the login page's header is never named.
   - The pink overlay keeps `login-surface` and becomes the blob. It is a separate layer, so it can lie between the home page and the logo/nav.
   - Success text (old page) ↔ "Account" link label (new page): `login-status`. The browser moves the text.
   - `<header>` on the new page: `site-header`. It stays hidden for the whole transition. The blob ends in exactly the header's shape, so the switch to the real header at the end cannot be seen.
   - The logo and `<nav>` on the new page: `header-logo` and `header-nav`. While the transition class is set, `--header-bg: white` is set **only on these two**, so `contrast-color()` captures them with black text, while the header itself stays pink. The "Account" link keeps the pink `--header-bg`, because it is on the blob the whole time.
   - The Account icon (`svg`): its own layer `header-account-icon`, without animation, so the invert of the nav layer does not turn it black.
   - Layer order (`z-index` on `::view-transition-group`), top to bottom: text, logo + nav + Account icon, blob, home page. The old login page (`root`) is hidden at once.
5. **Timing and shapes.** Everything uses `--login-duration` (2000 ms) and `--login-ease`, set on `html.login-transition`. The blob is `clip-path: shape()` (`@keyframes login-blob`). Every step has the same commands (from, line, 5 curves, close), so the browser can morph between them, and at every point where two curves meet the control points lie on one line, so there are no sharp corners. Timeline:
   - **0–50%, pull together:** full screen → big wavy blob (25%) → round drop behind "Account" (50%). Speeds up, then slows down into the drop. "Ingelogd ✓" moves to "Account" in the same 50%.
   - **50–88%, charge:** the drop pulls in to the right, smaller and tighter (`ease-in-out`).
   - **88–100%, shoot:** it speeds up as if let go (88–94%, round front leading to the left), then lands softly as exactly the header bar (94–100%).
   - The logo and nav layers go from black to white with `filter: invert(1)` at 90–97%, the moment the blob shoots over them. Their live colour is white again once the class is removed, so there is no colour transition on the links (it would fade from black to white a second time).
   - "Ingelogd ✓" fades into "Account" in the last 200 ms (`calc(var(--login-duration) - 200ms)`).
   - The easing is set **per keyframe**, because CSS applies `animation-timing-function` to every stretch between two keyframes. One easing for the whole animation made the blob stop at every keyframe.
   - Browsers without `shape()` get `@keyframes login-blob-fallback`: a rounded `inset()` rectangle on the same timeline.
6. **Reduced motion.** With `prefers-reduced-motion: reduce`, there is no spread (step 1). The clip-path and move animations are replaced by a short crossfade (about 200 ms) from the login page, whose button reads "Ingelogd ✓", to the home page. The announcement stays.
7. **No support.** Without `document.startViewTransition`, the pink screen shows briefly without the spread, and then the home page loads normally. Without `contrast-color()`, the fallback keeps the header white on pink, as it is today.

## Calls I made (check these)

- The full pink screen stays for 500 ms between the spread and the transition to the home page.
- On narrow screens (below a 778px viewport, where the nav with "Account" is hidden), the text fades out in 300 ms instead of moving. The blob still fills the header.
- Tried and dropped while tuning: a "breathing" drop before charging, and a hollow (crescent) drop while charging.
- A class on `<html>` is used instead of view-transition *types*, because the class works in every browser that supports View Transitions and is easier to follow.

## Left open

- `contrast-color()` and `shape()` are not in every browser yet. Both have fallbacks: white header text, and an `inset()` shape.
