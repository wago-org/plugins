// The current-site menu next to the wordmark (shared with docs.wago.sh and
// plugins.wago.sh): a native <details>, closed on an outside click or Escape.
export function initSiteMenu(): void {
    const openMenus = () => document.querySelectorAll<HTMLDetailsElement>("details.wago-sites[open]");
    document.addEventListener("click", (event) => {
        for (const menu of openMenus()) {
            if (!menu.contains(event.target as Node)) menu.open = false;
        }
    });
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        for (const menu of openMenus()) {
            menu.open = false;
            menu.querySelector("summary")?.focus();
        }
    });
}
