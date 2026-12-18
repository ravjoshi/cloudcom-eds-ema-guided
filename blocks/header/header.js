// media query match that indicates desktop width
const isDesktop = window.matchMedia('(width >= 900px)');

/**
 * Fetches the nav fragment: /content first (local preview), then the site root (DA/EDS).
 * @returns {Promise<Document|null>}
 */
async function fetchNav() {
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  return new DOMParser().parseFromString(`<main>${html}</main>`, 'text/html');
}

/**
 * Resolves a relative image path in the fragment against the fragment's folder.
 * @param {HTMLImageElement} img
 * @param {string} base
 */
function fixImagePath(img, base) {
  const src = img.getAttribute('src');
  if (src && !/^(https?:|\/|data:)/.test(src)) img.setAttribute('src', `${base}${src}`);
}

function setMenuOpen(nav, open) {
  nav.dataset.menuOpen = open ? 'true' : 'false';
  const button = nav.querySelector('.nav-hamburger button');
  if (button) {
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  const sections = nav.querySelector('.nav-sections');
  if (sections) sections.setAttribute('aria-hidden', !open && !isDesktop.matches ? 'true' : 'false');
  document.body.classList.toggle('nav-open', open && !isDesktop.matches);
}

function onEscape(e, nav) {
  if (e.code === 'Escape' && nav.dataset.menuOpen === 'true' && !isDesktop.matches) {
    setMenuOpen(nav, false);
    nav.querySelector('.nav-hamburger button')?.focus();
  }
}

/**
 * Builds the CTA list item shown only inside the mobile menu, from the tools CTA.
 * @param {Element} tools
 * @returns {HTMLLIElement|null}
 */
function buildMobileCta(tools) {
  const link = tools?.querySelector('a');
  if (!link) return null;
  const li = document.createElement('li');
  li.className = 'nav-cta-item';
  const a = document.createElement('a');
  a.href = link.getAttribute('href');
  a.textContent = link.textContent.trim();
  li.append(a);
  return li;
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const doc = await fetchNav();
  block.textContent = '';
  if (!doc) return;

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main Navigation');
  const sections = [...doc.querySelector('main').children];
  const [brand, links, tools] = sections;

  // brand
  const navBrand = document.createElement('div');
  navBrand.className = 'nav-brand';
  if (brand) {
    navBrand.append(...brand.childNodes);
    navBrand.querySelectorAll('img').forEach((img) => fixImagePath(img, '/content/'));
    const logoLink = navBrand.querySelector('a');
    if (logoLink) {
      logoLink.classList.add('logo-link');
      logoLink.setAttribute('aria-label', logoLink.getAttribute('title') || 'Home');
    }
  }

  // sections: an optional label paragraph followed by the link list
  const navSections = document.createElement('div');
  navSections.className = 'nav-sections';
  navSections.id = 'nav-sections';
  const list = document.createElement('ul');
  if (links) {
    const label = links.querySelector(':scope > p');
    if (label) {
      const li = document.createElement('li');
      li.className = 'nav-label';
      li.textContent = label.textContent.trim();
      list.append(li);
    }
    links.querySelectorAll(':scope > ul > li').forEach((item) => {
      const li = document.createElement('li');
      li.append(...item.childNodes);
      const a = li.querySelector('a');
      if (a && /^https?:/.test(a.getAttribute('href')) && new URL(a.href).host !== window.location.host) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      list.append(li);
    });
  }
  const mobileCta = buildMobileCta(tools);
  if (mobileCta) list.append(mobileCta);
  navSections.append(list);

  // tools: the call-to-action button
  const navTools = document.createElement('div');
  navTools.className = 'nav-tools';
  const ctaSource = tools?.querySelector('a');
  if (ctaSource) {
    const cta = document.createElement('a');
    cta.href = ctaSource.getAttribute('href');
    cta.textContent = ctaSource.textContent.trim();
    cta.className = 'button nav-cta';
    navTools.append(cta);
  }

  // hamburger
  const hamburger = document.createElement('div');
  hamburger.className = 'nav-hamburger';
  hamburger.innerHTML = `<button type="button" aria-controls="nav-sections" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.querySelector('button').addEventListener('click', () => {
    setMenuOpen(nav, nav.dataset.menuOpen !== 'true');
  });

  nav.append(hamburger, navBrand, navSections);
  setMenuOpen(nav, false);
  window.addEventListener('keydown', (e) => onEscape(e, nav));
  // close the mobile menu and reset its state when crossing breakpoints
  isDesktop.addEventListener('change', () => setMenuOpen(nav, false));

  const container = document.createElement('div');
  container.className = 'header-container';
  container.append(nav, navTools);
  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(container);
  block.append(navWrapper);
}
