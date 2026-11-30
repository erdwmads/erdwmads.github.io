// The 404 page answers for a missing address at any depth (/archive/missing-page.html), where a relative address such as
// assets/css/site.css resolves under /archive/ and fails. That page names the site's own files from the root (root "/",
// owner, 2026-11-30); every other page keeps its relative addresses (root ""). Absolute URLs, root-relative paths,
// fragments and queries pass unchanged.
export const rooted = (href: string, root = ""): string =>
  root && href && !/^(?:[a-z][a-z\d+.-]*:|\/|#|\?)/i.test(href) ? root + href : href;

// The same for the src of every script in a block of page-script markup (getPageScripts in src/data/site.ts).
export const rootedScripts = (html: string, root = ""): string =>
  root ? html.replace(/(\ssrc=")(?![a-z][a-z\d+.-]*:|\/)/gi, `$1${root}`) : html;
