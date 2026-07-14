# The Chosen Scorecard

Embeddable quiz widget for riserooted.com.au. Vanilla JS, no framework, self-mounts into a single `<div>`, isolated CSS so it survives being dropped into a Webflow page.

Source of truth for all copy, scoring and flow is `chosen-scorecard-prototype.html`. The widget is a direct, verbatim port of it.

## Files

- `src/scorecard.js` - readable, commented source. Edit this.
- `dist/scorecard.min.js` - the single file you actually embed. Built from source.
- `test/index.html` - loads the dist file like Webflow will, on a clean page.
- `test/hostile.html` - same, but the host page also loads deliberately aggressive global CSS (forced `line-height`, colours, fonts, `!important` button/label/input overrides) to prove the widget stays isolated. Should render identically to `test/index.html`.
- `serve.ps1` - a small local static file server for testing (see below), no dependencies.

## Webflow embed

In Webflow, add an Embed element (or drop this into the page's custom code) wherever the scorecard should appear:

```html
<div id="chosen-scorecard"></div>
<script src="https://cdn.jsdelivr.net/gh/{user}/{repo}@v1.0.0/dist/scorecard.min.js"></script>
```

Replace `{user}/{repo}` with your GitHub username and repo name once you've pushed this. Bump the `@v1.0.0` tag whenever you release a new version (see below). The widget does nothing if `#chosen-scorecard` isn't on the page, so it's safe to leave the script loaded site-wide if you ever want it on multiple pages.

## Kit (ConvertKit) configuration

Open `src/scorecard.js` and fill in the `RRSC_CONFIG` object near the top:

```js
var RRSC_CONFIG = {
  kitApiKey: "KIT_PUBLIC_API_KEY",
  kitFormId: "KIT_FORM_ID",
  stageTags: { Raw: 0, Formed: 0, Refined: 0, Ignited: 0, Chosen: 0 },
  debug: false
};
```

Where to find each value in Kit:

- **kitFormId** - Grow > Landing Pages & Forms, open the form you want subscribers added to, the ID is in the URL (`app.kit.com/forms/designers/{FORM_ID}`).
- **kitApiKey** - Settings > Developer Settings, this is the **public** API key (the v3 form-subscribe endpoint only needs the public key, never paste the secret key into client-side code).
- **stageTags** - Grow > Tags, create (or find) one tag per Forge stage, and take the numeric ID from each tag's URL (`app.kit.com/tags/{TAG_ID}`). Map each to the matching stage name in `stageTags`.

Until real values are filled in, the widget still works end to end: the person always sees their full result on screen. The Kit request will simply fail quietly in the background (visible in the browser's network tab, logged to console only if `debug: true`).

Set `debug: true` temporarily while testing to see Kit failures logged to console. Set it back to `false` before shipping.

## Testing locally

Serve the project root with any static file server so relative paths resolve (opening the HTML file directly with `file://` will not work because of the `fetch` and font-loading calls).

If you have Node installed:

```
npx serve .
```

If you don't, there's a small PowerShell static server included at the repo root (`serve.ps1`, no dependencies beyond PowerShell itself):

```
powershell -File serve.ps1 -Port 8090
```

Either way, then visit `/test/index.html` and `/test/hostile.html` from the project root, on your phone (same wifi, use your computer's local IP instead of `localhost`) and desktop, at 320px, 768px and 1200px wide.

### Reaching each result band

Every question has 4 options, scored 3/2/1/0 top to bottom. Pick the same position on all 12 questions to hit these totals:

| Answer pattern | Score | Band |
|---|---|---|
| Top option on all 12 | 36 | Chosen (31-36) |
| 2nd option on all 12 | 24 | Ignited (24-30) |
| 2nd option on Q1-6, 3rd option on Q7-12 | 18 | Refined (16-23) |
| 3rd option on all 12 | 12 | Formed (9-15) |
| Bottom option on all 12 | 0 | Raw (0-8) |

## Release process

1. Edit `src/scorecard.js`.
2. Re-minify into `dist/scorecard.min.js` (see below).
3. Commit both files.
4. Tag the release: `git tag v1.0.1` (bump the version).
5. Push with tags: `git push origin main --tags`.
6. The new build is live at `https://cdn.jsdelivr.net/gh/{user}/{repo}@v1.0.1/dist/scorecard.min.js`. jsDelivr caches by tag, so a given tag's URL never changes once published, meaning old embeds pinned to an old tag keep working.
7. Update the Webflow embed's `@v1.0.1` to match, and republish the Webflow site.

jsDelivr can take a few minutes to pick up a brand new tag. If the new file doesn't show up right away, purge the cache: `https://purge.jsdelivr.net/gh/{user}/{repo}@v1.0.1/dist/scorecard.min.js`.

### Re-minifying

This project was built in an environment without Node.js available, so `dist/scorecard.min.js` was hand-condensed (comments and indentation stripped) rather than run through a real minifier. It is fully tested and production-safe as is. For a smaller, properly minified build once you have Node available:

```
npm install -g terser
terser src/scorecard.js --compress --mangle --comments false -o dist/scorecard.min.js
```

Re-run the test pages after any re-minify to confirm nothing broke.

## Analytics

If `window.dataLayer` exists on the host page (e.g. via GTM), the widget pushes:

- `rrsc_started` - when question 1 first renders (fires again on retakes).
- `rrsc_completed` - when question 12 is answered, with `score` and `stage`.
- `rrsc_captured` - when the Kit subscribe call succeeds, with `stage`.

No cookies, no localStorage, no tracking pixels.

## Accessibility

Keyboard operable throughout, visible focus rings on inputs/buttons/options, `aria-label`s on the name and email inputs, and the Forge progress line is marked `aria-hidden` since it's decorative. Respects `prefers-reduced-motion`.
