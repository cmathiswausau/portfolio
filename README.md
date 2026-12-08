# Chris Mathis Portfolio

GitHub Actions uploads `site/` to Azure Storage when changes reach `main`.
Open the [hosted portfolio](https://cmathiswebsite.z14.web.core.windows.net/).

## Run locally

From the repository root, run `npm ci`, then `npm run lint`.
With Python installed, start a local web server with
`python -m http.server 8000 --bind 127.0.0.1 --directory site`.
Open `http://127.0.0.1:8000/`. Use localhost or HTTPS for geolocation and token
generation. Opening pages directly from disk prevents the same-origin JSON fetch.

The README is also available on the [hosted documentation page](https://cmathiswebsite.z14.web.core.windows.net/readme.html).

## Sprint C3: Progressive Web App

The portfolio can be installed as an app and viewed offline after one successful
online visit. `site/Fall2026/` contains separate coursework. It is excluded from
the portfolio's offline cache and submission ZIP.

### Manifest and installation

`site/manifest.webmanifest` defines the app's name, ID, start URL, scope,
standalone display, and colors. The 192px and 512px PNG icons use a white CM
monogram on the portfolio's blue background. The 512px icon has space around the
letters for maskable cropping. A separate 180px Apple touch icon supports iOS.
All five pages link to the manifest and load `pwa.js` as a module.

Open the hosted site over HTTPS and wait for **Portfolio saved for offline
viewing**. Use **Install portfolio** when the browser offers it, or use the
browser's install menu. On iPhone or iPad, open the site in Safari and use
**Share > Add to Home Screen**. Installation prompts vary by browser; the site
also works in a regular browser tab.

### Service worker and offline decisions

- `site/sw.js` precaches 31 URLs: the site root, five portfolio pages, an offline
  fallback, styles, scripts, project JSON, images, manifest, and icons. This saves
  pages that the visitor has not opened yet.
- A cache-first strategy serves a complete, versioned snapshot. This avoids a
  network wait during offline navigation and keeps the pages and their assets
  together. The initial download is about 5.6 MB, mostly existing portfolio
  images; later visits reuse the saved files.
- Installation succeeds only when every listed resource downloads successfully.
  If an update cannot download all its resources, the previous worker remains
  available. The page reports readiness only after a worker is active.
- Updates follow the browser's normal waiting lifecycle. A new worker waits until
  all portfolio tabs and app windows close. The status message explains when an
  update is ready. The worker does not force a reload while someone fills out a
  form. Activation removes older caches with this portfolio's prefix and leaves
  unrelated caches alone.
- Only allowlisted portfolio resources are cached. Non-GET requests, external
  origins, and `Fall2026` requests pass through without portfolio caching.
  Query strings on known portfolio pages resolve to the same saved page.
- An uncached portfolio navigation that fails because of a lost connection shows
  `offline.html`, with links back to the five saved pages. Missing online pages
  still receive the server's normal response. External websites have their own
  offline behavior.

The browser may evict stored data, and clearing site data removes the offline
copy. A first visit needs an internet connection. HTTPS is required in production;
localhost is permitted for development. The site remains usable online if the
browser does not support service workers or blocks storage.

### Sprint C3 additions

`portfolio-share.js` adds a Share portfolio button on all five pages. It opens
the device's native share sheet from a click, uses the Clipboard API when sharing
is unavailable, and shows a selectable link if clipboard permission is blocked.
Canceling the share sheet is handled normally. Nothing is sent automatically.
This makes it easier to share the portfolio with an employer or save its URL.
See [MDN Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share).

The versioned worker now includes the share module. Uncached navigations use
AbortController to reach the offline fallback after a five-second network stall.
Cached pages still open immediately, and updates still respect open forms.

### Device capability

The Contact page retains the optional **Check distance to Wausau** geolocation
feature from C1. It requests location only after a click and the browser's
permission prompt. The calculation runs locally; coordinates are not saved or
sent to a server. Denial, unavailable location, and timeout have separate messages.
Location may require a connection even when the portfolio is saved offline.
A camera feature would not help visitors review this portfolio, so none was added.

The contact form continues to validate input locally. It does not send messages,
and the app does not queue or store contact submissions. GitHub, LinkedIn, and
email delivery need their normal network services.

### Sprint C3 verification — December 7, 2026

Chrome 158 and Microsoft Edge 158 on Windows each passed 60/60 checks using the
current source. Checks covered actual service-worker installation and control,
all 31 cached resources, manifest identity and icon dimensions, all five pages
and images during a simulated origin outage, four offline project cards,
query-string navigation, nested offline fallback, Fall2026 bypass, contact
validation, and responsive menus/overflow at 390, 768, and 1280 CSS pixels.
These are simulated viewport widths, not physical phone tests.

The stalled-network fallback appeared in about 5.8 seconds in Chrome and 5.0
seconds in Edge. Cached navigation uses the local versioned snapshot rather
than waiting for the network. The initial precache is still about 5.6 MB;
large existing project images account for most of it. No new libraries or
third-party resources were added for C3.

Share API tests used simulated native-share and clipboard callbacks to verify
the public root URL, successful handoff, cancellation, clipboard fallback, and
selectable-link fallback. They did not send anything to a share target.
ESLint and HTMLHint passed. The prior C2 results below are historical.

#### Physical phone test — December 7, 2026

- Device and browser: Samsung Galaxy S25 Ultra using Chrome.
- Offline access: reported working after following the phone checklist.
- Installation: reported working as part of the phone checklist.
- Location: reported working as part of the phone checklist.
- Sharing: confirmed that Share portfolio opens sharing options with the portfolio link.
- Performance: no separate speed or responsiveness observation was supplied; no phone timings were measured.

These are the user's reported results; the agent did not observe the phone.
Chrome and Android version numbers were not supplied. iOS/Safari and Firefox
remain untested in this C3 run.

### Testing completed November 26, 2026

| Environment | Results |
| --- | --- |
| Chrome 158 on Windows, visible browser | 49/49 automated browser checks passed. |
| Microsoft Edge 158 on Windows, headless with a separate test profile | The same 49/49 browser checks passed. |
| Chrome DevTools offline networking | Projects loaded all four cards and images; the status changed to the offline message. Networking was restored after testing. |
| Chrome installability | The browser reported no installability errors and displayed the Install portfolio button. |
| Responsive layouts | All five pages passed overflow and menu checks at simulated widths of 390, 768, and 1280 CSS pixels. The 390px Projects layout was visually inspected. |
| Source validation | ESLint passed; HTMLHint passed for all six portfolio HTML files, including the offline fallback. |

The browser suite installed the actual worker, checked all 30 cached resources
and icon dimensions, then made uncached origin requests fail with the HTTP cache
disabled by server headers. All five pages, project JSON, and images still loaded.
It also checked query-string URLs, the nested offline fallback and its links,
Fall2026 exclusion, mobile menus, and contact validation. The temporary test server
and test harness are development tools and are not included in the deployed site.

Simulated screen sizes do not replace tests on physical devices. Android Chrome,
iPhone/iPad Safari, Firefox, actual app installation and relaunch, and a deployed
worker update have not yet been verified for C2.

### Final manual checks before submission

1. Open the hosted HTTPS link on a computer and phone. Wait for the saved message.
2. Install using the browser's option. Close the tab, then open the app from its icon.
3. Turn on airplane mode or DevTools **Network > Offline**, and open Home,
   Projects, both resumes, and Contact. Check images, menus, and the project cards.
4. Reconnect. On Contact, test location permission denial and, if comfortable,
   permission approval. Check the form's validation messages.
5. Repeat on another browser or device. Record the device, OS, browser version,
   date, and result here. Check text size, scrolling, contrast, and menu controls.
6. For an update test, change a visible portfolio detail and bump `CACHE_NAME`
   in `sw.js` before deploying. Keep an old tab open and reload to detect the
   update. Check the update message, close all portfolio tabs and app windows,
   then reopen online. Confirm the new detail and repeat the offline test.

### Publishing and maintaining the offline copy

Before deploying any change to a precached portfolio file, change the version in
`CACHE_NAME` in `site/sw.js` (for example, `c3-v1` to `c3-v2`). Add new required
assets to `FILES`. A version bump is necessary because pages are served from the
saved snapshot. Registering uses `updateViaCache: "none"` to check the worker
without relying on the HTTP cache.

The existing GitHub Actions workflow uploads `site/` to Azure Storage on a push
to `main`. The C2 submission package includes the repository README, website
files, and tooling configuration, with `Fall2026`, Git metadata, and dependencies
excluded. For a manual upload, upload the contents of `site/` to the Azure static
website container. Keep the service worker at the site root, and verify
`sw.js` is served as JavaScript and the manifest is valid JSON. Submit the
[hosted portfolio link](https://cmathiswebsite.z14.web.core.windows.net/).

To test C1's network-error recovery in DevTools, enable **Application > Service
Workers > Bypass for network** first. Otherwise the PWA correctly serves the
saved JSON before a blocked network request reaches the server. Disable bypass
again before testing C2 offline behavior.

References: [MDN service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers),
[MDN PWA caching](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching).


## Sprint C1

- `projects.json` contains the catalog. Each project has a unique ID, title,
  description, and technologies. The gallery checks optional links and image names
  and builds cards with DOM methods and `textContent`.
- `project-request.js` checks the HTTP response, JSON content type, and timeout.
  The gallery validates the catalog before rendering it or writing it to
  `localStorage`. If the request or data fails, it can show a valid saved catalog
  for up to seven days. If the cache is missing, damaged, or expired, it shows
  fallback information. Both recovery states offer a retry.
- `contact-location.js` requests browser permission only after the visitor clicks.
  It calculates approximate straight-line distance to Wausau in the browser.
  Coordinates are neither saved nor sent by the site.
- `contact-form.js` reports required fields, malformed email, and length violations
  next to each input and focuses the first invalid field on submission.
  `portfolio-security.js` validates a random per-page contact token and allows
  four form attempts per rolling minute. The catalog has its own four-request
  limit. The contact form is a browser-only CSRF token and throttling demo.
  A future submission endpoint would need to enforce both controls on the server.

## Test with browser DevTools

Open the Console for diagnostics and the Network panel with **Disable cache**
selected to see catalog requests. Use Application → Local Storage to inspect the
`portfolio.projects.v1` entry.

| Check | Steps | Expected result |
| --- | --- | --- |
| Live JSON | Open Projects over HTTP on localhost or HTTPS. | Four cards render, and the project catalog is saved. |
| Request or JSON failure | Block only `projects.json`, or use local overrides to replace its body with malformed JSON. Reload after a successful visit. | Saved projects appear with a message and a retry button. |
| Broken or expired cache | While the catalog is unavailable, clear the storage key, replace its value with malformed JSON, or set its `savedAt` to `1`. Reload. | Basic fallback information and the retry button appear. Restore the catalog and retry to repopulate the gallery and cache. |
| Contact validation | Submit empty fields, then try an invalid email. Assign an overlength message through DevTools to check validation beyond the input limit. Correct all fields. | Field-specific messages appear, focus moves to the first invalid field, and valid input clears the form. |
| Token and rate limiter | Reload Contact, change the hidden `contactToken` input value in DevTools, and submit. Reload and make five attempts within a minute. | The modified token is rejected. The fifth attempt is throttled. |
| Geolocation | Use the DevTools Sensors panel to set coordinates, then click **Check distance to Wausau**. Test the denied and unavailable states using site permissions and location overrides. | Distance appears after permission is granted. Failure explains how to proceed. |

ESLint passed. Headless Chrome verified live loading, the cache write, HTTP 503
and malformed JSON recovery, corrupt and expired cache fallback, retry, contact
field validation and reset, token mismatch, the fifth-attempt throttle, and
geolocation success, denial, and simulated timeout. There were no uncaught
JavaScript exceptions in these checks.
