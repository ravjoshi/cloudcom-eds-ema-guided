/**
 * Page Contents: an "On this page" card with in-page links, shown as a sticky sidebar
 * beside the document (section style "with-toc") and as a collapsible bar on small screens.
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const cell = block.querySelector(':scope > div > div') || block;
  const card = document.createElement('nav');
  card.className = 'page-toc-card';
  card.setAttribute('aria-label', 'On this page');
  card.append(...cell.childNodes);
  block.replaceChildren(card);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'page-toc-toggle';
  toggle.textContent = 'Page Content';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    block.classList.toggle('is-open', open);
  });
  card.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    block.classList.remove('is-open');
  }));
  block.prepend(toggle);
}
