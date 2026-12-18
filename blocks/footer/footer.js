/**
 * Fetches the footer fragment: /content first (local preview), then the site root (DA/EDS).
 * @returns {Promise<Element|null>}
 */
async function fetchFooter() {
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) resp = await fetch('/footer.plain.html');
  if (!resp.ok) return null;
  const doc = new DOMParser().parseFromString(`<main>${await resp.text()}</main>`, 'text/html');
  return doc.querySelector('main');
}

function fixImagePaths(root) {
  root.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src');
    if (src && !/^(https?:|\/|data:)/.test(src)) img.setAttribute('src', `/content/${src}`);
    img.loading = 'lazy';
  });
}

/**
 * Opens the consent manager's preferences, when one is loaded on the page.
 * @param {Event} e
 */
function openConsentPreferences(e) {
  e.preventDefault();
  if (window.OneTrust?.ToggleInfoDisplay) {
    window.OneTrust.ToggleInfoDisplay();
    return;
  }
  document.dispatchEvent(new CustomEvent('consent:open-preferences'));
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooter();
  block.textContent = '';
  if (!fragment) return;
  fixImagePaths(fragment);
  const [brand, links, copy] = [...fragment.children];

  const inner = document.createElement('div');
  inner.className = 'footer-inner';

  if (brand) {
    const brandEl = document.createElement('div');
    brandEl.className = 'footer-brand';
    brandEl.append(...brand.childNodes);
    inner.append(brandEl);
  }

  if (links) {
    const nav = document.createElement('nav');
    nav.className = 'footer-nav';
    nav.setAttribute('aria-label', 'Footer Navigation');
    nav.append(...links.childNodes);
    nav.querySelectorAll('a').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (/^https?:/.test(href) && new URL(a.href).host !== window.location.host) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      if (href.startsWith('#cookie')) {
        a.setAttribute('role', 'button');
        a.setAttribute('aria-haspopup', 'true');
        a.addEventListener('click', openConsentPreferences);
      }
      a.querySelectorAll('img').forEach((img) => img.classList.add('footer-link-icon'));
    });
    inner.append(nav);
  }

  if (copy) {
    const copyEl = document.createElement('div');
    copyEl.className = 'footer-copy';
    copyEl.append(...copy.childNodes);
    inner.append(copyEl);
  }

  block.append(inner);
}
