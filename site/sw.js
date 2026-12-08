/* global self, caches, Request, Response, AbortController, setTimeout, clearTimeout */
// Change this version whenever any precached portfolio file changes.
const CACHE_PREFIX = "chris-mathis-portfolio-";
const CACHE_NAME = CACHE_PREFIX + "c3-v2";
const FILES = [
    "./", "index.html", "projects.html", "resume-network.html",
    "resume-software.html", "contact.html", "offline.html", "readme.html", "README.md",
    "normalize.css", "main.css", "script.js", "ux.js", "pwa.js",
    "contact-form.js", "contact-location.js", "portfolio-security.js",
    "portfolio-share.js", "project-cache.js", "project-gallery.js", "project-request.js", "projects.json",
    "favicon.ico", "logo.png", "Chris Mathis headshot.jpg", "footer-bg.png",
    "project1.png", "project2.png", "project3.png", "manifest.webmanifest",
    "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"
];
const resourceURLs = new Set(FILES.map((file) => new URL(file, self.registration.scope).href));

self.addEventListener("install", (event) => {
    // Installation is atomic: a missing asset leaves the previous worker active.
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(
        [...resourceURLs].map((url) => new Request(url, { cache: "reload" }))
    )));
    // Keep updates waiting until existing tabs close; do not interrupt a form.
});

self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
            .map((name) => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener("fetch", (event) => {
    const url = new URL(event.request.url);
    const scope = new URL(self.registration.scope);
    // Fall2026 is unrelated coursework: never intercept or cache its requests.
    if (event.request.method !== "GET" || url.origin !== scope.origin ||
        !url.pathname.startsWith(scope.pathname) ||
        url.pathname.slice(scope.pathname.length).toLowerCase().startsWith("fall2026/") ||
        url.pathname.slice(scope.pathname.length).toLowerCase() === "fall2026") {
        return;
    }
    url.search = "";
    url.hash = "";
    if (resourceURLs.has(url.href)) {
        // Serve one complete, versioned snapshot, including unvisited pages.
        event.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            return await cache.match(url.href) || fetch(event.request);
        })());
    } else if (event.request.mode === "navigate") {
        event.respondWith((async () => {
            // A stalled connection should reach the offline fallback within five seconds.
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000);
            try {
                return await fetch(event.request, { signal: controller.signal });
            } catch {
                const cache = await caches.open(CACHE_NAME);
                const fallback = await cache.match(new URL("offline.html", scope).href);
                if (!fallback) {
                    return Response.error();
                }
                const html = (await fallback.text()).replace("<head>", `<head><base href="${scope.href}">`);
                return new Response(html, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
            } finally {
                clearTimeout(timeout);
            }
        })());
    }
});
