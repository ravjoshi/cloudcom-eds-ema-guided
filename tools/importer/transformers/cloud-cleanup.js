/* eslint-disable */
/* global WebImporter */

/**
 * Cleanup transformer for www.cloud.com.
 *
 * beforeTransform: only replays the captured removals, because the catalog
 * selectors were captured with the full page chrome in place.
 *   1. payload.template.pageCleanup[<current page>] selectors, in order; each
 *      selector removes its element only when it matches exactly one element.
 *   2. catalog cleanup.rules[] outside <main>, skipping rules whose
 *      exceptions list the current page.
 * afterTransform: removes site chrome (header, footer, consent UI, scripts).
 */

// catalog-template.json cleanup.rules[] (empty for this template at capture
// time). Shape: { selector | selectors, exceptions?: [url] }.
const CATALOG_CLEANUP_RULES = [];

function pathOf(url) {
  if (!url) return null;
  try {
    const u = new URL(url, 'https://www.cloud.com');
    let p = u.pathname.replace(/\/index\.html?$/, '').replace(/\.html?$/, '');
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return p.toLowerCase() || '/';
  } catch (e) {
    return null;
  }
}

function currentPagePath(document, payload) {
  const candidates = [
    payload && payload.params && payload.params.originalURL,
    payload && payload.url,
  ];
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) candidates.push(canonical.getAttribute('href'));
  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) candidates.push(ogUrl.getAttribute('content'));
  for (const c of candidates) {
    if (!c) continue;
    const p = pathOf(c);
    // Skip local proxy / blank URLs that carry no page path.
    if (p && !(/^(about:|blob:)/.test(c))) {
      // A localhost URL is only usable when it carries the real page path.
      if (/localhost|127\.0\.0\.1/.test(c) && p === '/') continue;
      return p;
    }
  }
  return null;
}

function findPageEntry(map, pagePath) {
  if (!map || !pagePath) return null;
  const key = Object.keys(map).find((k) => pathOf(k) === pagePath);
  return key ? map[key] : null;
}

function removeSingleMatch(root, selector) {
  let matches;
  try {
    matches = root.querySelectorAll(selector);
  } catch (e) {
    return;
  }
  if (matches.length === 1) matches[0].remove();
}

function removeOutsideMain(document, selector) {
  let matches;
  try {
    matches = [...document.querySelectorAll(selector)];
  } catch (e) {
    return;
  }
  matches
    .filter((el) => !el.closest('main'))
    .forEach((el) => el.remove());
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;

  if (hookName === 'beforeTransform') {
    const pagePath = currentPagePath(document, payload);
    const template = payload && payload.template;

    // 1. Replay page-specific cleanup captured in page-templates.json.
    const pageSelectors = findPageEntry(template && template.pageCleanup, pagePath) || [];
    pageSelectors.forEach((entry) => {
      const selector = typeof entry === 'string' ? entry : entry && entry.selector;
      if (selector) removeSingleMatch(document, selector);
    });

    // 2. Catalog-wide cleanup rules, applied outside <main> only.
    CATALOG_CLEANUP_RULES.forEach((rule) => {
      const exceptions = (rule.exceptions || []).map(pathOf);
      if (pagePath && exceptions.includes(pagePath)) return;
      const selectors = rule.selectors || (rule.selector ? [rule.selector] : []);
      selectors.forEach((s) => removeOutsideMain(document, s));
    });
  }

  if (hookName === 'afterTransform') {
    WebImporter.DOMUtils.remove(element, [
      'header.header-wrapper.site-header',
      'header.site-header',
      'footer.footer-wrapper.site-footer',
      'footer.site-footer',
      'a.skip-to-main-content-link',
      '#consent_blackbar',
      'aside.dg-consent-banner',
      'iframe[name="__gppLocator"]',
      'script',
      'style',
      'noscript',
      'link',
      // mobile-only duplicate of the first quick link (the full list follows it)
      '.cta-links-mobile-toggle',
      '.navigation-tabs-mobile-toggle',
      // contents sidebar: the mobile open/close bar and its decorative chevrons
      '.page-toc-bar',
      '.page-toc-subtitle-icon',
    ]);

    // Decorative site icons (external-link arrow, lock) sit inside link text; links can't hold images in the
    // content model, and the site styles external links itself.
    element.querySelectorAll('a img[src*="/icons/"]').forEach((img) => {
      const link = img.closest('a');
      if (!link || !link.textContent.trim()) return;
      (img.closest('picture') || img).remove();
      // drop the non-breaking space that preceded the icon, and keep one plain space after the link
      const last = link.lastChild;
      if (last && last.nodeType === 3) last.textContent = last.textContent.replace(/[\s\u00a0]+$/, '');
      const next = link.nextSibling;
      if (next && next.nodeType === 3 && /^[\s\u00a0]*[A-Za-z0-9(]/.test(next.textContent)) {
        next.textContent = ` ${next.textContent.replace(/^[\s\u00a0]+/, '')}`;
      }
    });

    // The external-link arrow is decorative wherever it sits (also just after a link).
    element.querySelectorAll('img[src*="/icons/external"]').forEach((img) => {
      (img.closest('picture') || img).remove();
    });

    // Tracking / runtime attributes left by the live site.
    element.querySelectorAll('[data-section-status], [data-block-status], [data-ta-type]').forEach((el) => {
      el.removeAttribute('data-section-status');
      el.removeAttribute('data-block-status');
      el.removeAttribute('data-ta-type');
    });
  }
}
