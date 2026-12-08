// Device sharing is optional: visitors can always use the visible link instead.
const shareButton = document.getElementById("sharePortfolio");
const shareStatus = document.getElementById("shareStatus");
const portfolioUrl = new URL("./", document.baseURI).href;

/** Copy the public portfolio URL, with an ordinary link when clipboard access fails. */
async function copyPortfolioLink() {
    try {
        await navigator.clipboard.writeText(portfolioUrl);
        shareStatus.textContent = "Portfolio link copied.";
    } catch {
        const link = document.createElement("a");
        link.href = portfolioUrl;
        link.textContent = portfolioUrl;
        shareStatus.replaceChildren("Copy this link: ", link);
    }
}

shareButton?.addEventListener("click", async () => {
    // The native share sheet must open directly from the visitor's click.
    if (navigator.share) {
        try {
            await navigator.share({ title: "Chris Mathis Portfolio", url: portfolioUrl });
            shareStatus.textContent = "Share options opened.";
        } catch (error) {
            if (error.name === "AbortError") {
                shareStatus.textContent = "Sharing canceled.";
            } else {
                await copyPortfolioLink();
            }
        }
    } else {
        await copyPortfolioLink();
    }
});
