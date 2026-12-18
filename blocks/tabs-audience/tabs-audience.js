/*
 * Tabs Audience
 * Tab bar switching between audience panels (e.g. Partners / Investors / Employees).
 * Each row: tab title cell + panel content cell.
 * A panel whose only content is a link to a /fragments/ page loads that fragment,
 * so panels can hold nested blocks (outlined cards, columns, ...).
 */
import { moveInstrumentation } from '../../scripts/scripts.js';
import { loadFragment } from '../fragment/fragment.js';

let tabsCount = 0;

function fragmentPath(panel) {
  const links = panel.querySelectorAll('a');
  if (links.length !== 1) return null;
  if (panel.textContent.trim() !== links[0].textContent.trim()) return null;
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

/**
 * Long panel paragraphs are clamped on small screens with a Show more / Show less toggle.
 * The toggle is only shown while the clamped paragraph actually overflows.
 */
function addShowMore(panel) {
  panel.querySelectorAll('.default-content-wrapper p').forEach((p, i) => {
    if (p.classList.contains('button-container') || !p.textContent.trim()) return;
    p.classList.add('tabs-audience-clamp');
    if (!p.id) p.id = `${panel.id}-text-${i + 1}`;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'tabs-audience-more';
    toggle.setAttribute('aria-controls', p.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Show more';
    toggle.hidden = true;
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', expanded);
      toggle.textContent = expanded ? 'Show less' : 'Show more';
      p.classList.toggle('tabs-audience-expanded', expanded);
    });
    p.after(toggle);
    new ResizeObserver(() => {
      if (toggle.getAttribute('aria-expanded') === 'true') return;
      toggle.hidden = p.scrollHeight <= p.clientHeight + 1;
    }).observe(p);
  });
}

export default async function decorate(block) {
  tabsCount += 1;
  const tablist = document.createElement('div');
  tablist.className = 'tabs-audience-list';
  tablist.setAttribute('role', 'tablist');

  const rows = [...block.children].filter((r) => r.firstElementChild?.textContent.trim());
  const buttons = [];
  const panels = [];

  rows.forEach((row, i) => {
    const id = `tabs-audience-${tabsCount}-panel-${i + 1}`;
    const [titleCell, ...contentCells] = [...row.children];

    const panel = document.createElement('div');
    panel.className = 'tabs-audience-panel';
    panel.id = id;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${id}`);
    panel.setAttribute('aria-hidden', i !== 0);
    panel.tabIndex = 0;
    // panels alternate dark (brand blue) and light (pale blue) themes
    panel.dataset.theme = i % 2 ? 'light' : 'dark';
    moveInstrumentation(row, panel);
    contentCells.forEach((c) => panel.append(...c.childNodes));

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tabs-audience-tab';
    button.id = `tab-${id}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', id);
    button.setAttribute('aria-selected', i === 0);
    button.tabIndex = i === 0 ? 0 : -1;
    button.dataset.theme = panel.dataset.theme;
    const title = titleCell.querySelector('h1, h2, h3, h4, h5, h6, p') || titleCell;
    button.textContent = title.textContent.trim();

    buttons.push(button);
    panels.push(panel);
    tablist.append(button);
    row.remove();
  });

  const select = (idx, focus = false) => {
    buttons.forEach((b, i) => {
      b.setAttribute('aria-selected', i === idx);
      b.tabIndex = i === idx ? 0 : -1;
    });
    panels.forEach((p, i) => p.setAttribute('aria-hidden', i !== idx));
    if (focus) buttons[idx].focus();
  };

  buttons.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') select((i + 1) % buttons.length, true);
      if (e.key === 'ArrowLeft') select((i - 1 + buttons.length) % buttons.length, true);
    });
  });

  block.replaceChildren(tablist, ...panels);

  await Promise.all(panels.map(async (panel) => {
    const path = fragmentPath(panel);
    if (path) {
      const fragment = await loadPanelFragment(path);
      if (fragment) panel.replaceChildren(...fragment.childNodes);
    }
    addShowMore(panel);
  }));
}
