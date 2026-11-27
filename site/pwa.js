// Progressive enhancement: the portfolio stays usable without PWA support.
const viewport = document.defaultView;
const status = document.getElementById("pwaStatus");
const installButton = document.getElementById("installPortfolio");
let offlineReady = false;
let updateWaiting = false;
let installPrompt;

/** Show connectivity and cache readiness without claiming the network is reachable. */
function updateStatus() {
    if (!status) {
        return;
    }
    if (!navigator.onLine) {
        status.textContent = offlineReady ?
            "Offline — saved portfolio pages are available. External links require internet." :
            "Offline — reconnect once to save the portfolio for offline viewing.";
    } else if (updateWaiting) {
        status.textContent = "An update is ready. Close all portfolio tabs and app windows, then reopen to use it.";
    } else if (offlineReady) {
        status.textContent = "Portfolio saved for offline viewing. External links and location may require internet.";
    } else {
        status.textContent = "Preparing the portfolio for offline viewing…";
    }
}

viewport.addEventListener("online", updateStatus);
viewport.addEventListener("offline", updateStatus);

viewport.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    if (installButton) {
        installButton.hidden = false;
    }
});
installButton?.addEventListener("click", async () => {
    if (!installPrompt) {
        return;
    }
    installButton.hidden = true;
    try {
        await installPrompt.prompt();
        await installPrompt.userChoice;
    } catch (error) {
        console.warn("Portfolio installation was unavailable.", error);
    }
    installPrompt = undefined;
});
viewport.addEventListener("appinstalled", () => {
    installPrompt = undefined;
    if (installButton) {
        installButton.hidden = true;
    }
});

/** Register the worker and report first-install and waiting-update states. */
async function setupOfflinePortfolio() {
    if (!("serviceWorker" in navigator) || !viewport.isSecureContext) {
        if (status) {
            status.textContent = "Offline saving requires HTTPS and a browser with service worker support.";
        }
        return;
    }
    updateStatus();
    try {
        const registration = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
        updateWaiting = Boolean(registration.waiting);
        registration.addEventListener("updatefound", () => {
            const worker = registration.installing;
            worker?.addEventListener("statechange", () => {
                if (worker.state === "installed" && navigator.serviceWorker.controller) {
                    updateWaiting = true;
                    updateStatus();
                } else if (worker.state === "redundant" && !offlineReady && status) {
                    status.textContent = "Offline saving could not finish. Reconnect and reload to try again.";
                }
            });
        });
        await navigator.serviceWorker.ready;
        offlineReady = true;
        updateStatus();
    } catch (error) {
        console.warn("Portfolio offline setup failed.", error);
        if (status) {
            status.textContent = "Offline saving is unavailable. You can still browse while connected.";
        }
    }
}

setupOfflinePortfolio();
