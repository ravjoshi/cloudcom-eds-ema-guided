/*
 * Accordion Expand All
 * Bordered collapsible items with an "Expand all" / "Collapse all" toggle.
 * A panel whose only content is a link to a /fragments/ page loads that fragment
 * (used for large tables and nested blocks).
 */
import { moveInstrumentation } from '../../scripts/scripts.js';
import { loadFragment } from '../fragment/fragment.js';

const LABEL_EXPAND = 'Expand all';
const LABEL_COLLAPSE = 'Collapse all';

function fragmentPath(body) {
  const links = body.querySelectorAll('a');
  if (links.length !== 1) return null;
  if (body.textContent.trim() !== links[0].textContent.trim()) return null;
  const url = new URL(links[0].href, window.location.href);
  if (url.origin !== window.location.origin || !url.pathname.includes('/fragments/')) return null;
  return url.pathname;
}

/**
 * Loads a panel fragment: /content first (local preview), then the given path (DA/EDS).
 */
async function loadPanelFragment(path) {
  if (!path.startsWith('/content/')) {
    const local = await loadFragment(`/content${path}`);
    if (local) return local;
  }
  return loadFragment(path);
}

async function inlineFragment(body) {
  const path = fragmentPath(body);
  if (!path) return;
  const fragment = await loadPanelFragment(path);
  if (fragment) body.replaceChildren(...fragment.childNodes);
}

/**
 * Builds a heading-style anchor id from an item label, so in-page links (e.g. a contents
 * sidebar) can target accordion items.
 */
function toId(text) {
  return text.toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Opens and scrolls to the item targeted by the URL hash, if it is in this block. */
function openFromHash(items) {
  const id = decodeURIComponent(window.location.hash.slice(1));
  const target = id && items.find((d) => d.id === id);
  if (!target) return;
  target.open = true;
  target.scrollIntoView({ block: 'start' });
}

export default function decorate(block) {
  const items = [];
  [...block.children].forEach((row, idx) => {
    const [labelCell, bodyCell] = row.children;
    if (!labelCell) return;

    const summary = document.createElement('summary');
    summary.className = 'accordion-expand-all-item-label';
    summary.append(...labelCell.childNodes);

    const body = bodyCell || document.createElement('div');
    body.className = 'accordion-expand-all-item-body';

    const details = document.createElement('details');
    moveInstrumentation(row, details);
    details.className = 'accordion-expand-all-item';
    const id = toId(summary.textContent.trim());
    if (id && !document.getElementById(id)) details.id = id;
    if (idx === 0) details.open = true;
    details.append(summary, body);
    row.replaceWith(details);
    items.push(details);

    if (fragmentPath(body)) {
      // load eagerly for the open item, lazily for the rest
      if (details.open) inlineFragment(body);
      else details.addEventListener('toggle', () => inlineFragment(body), { once: true });
    }
  });

  openFromHash(items);
  window.addEventListener('hashchange', () => openFromHash(items));

  if (items.length < 2) return;

  const toolbar = document.createElement('div');
  toolbar.className = 'accordion-expand-all-toolbar';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'accordion-expand-all-toggle';
  toolbar.append(toggle);

  const sync = () => {
    const allOpen = items.every((d) => d.open);
    toggle.textContent = allOpen ? LABEL_COLLAPSE : LABEL_EXPAND;
    toggle.setAttribute('aria-expanded', allOpen);
  };

  toggle.addEventListener('click', () => {
    const open = !items.every((d) => d.open);
    items.forEach((d) => { d.open = open; });
    sync();
  });
  items.forEach((d) => d.addEventListener('toggle', sync));
  sync();

  block.prepend(toolbar);
}
