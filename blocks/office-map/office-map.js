/*
 * Office Map
 * Interactive office-locations map with a "Location details" panel listing the offices.
 *
 * Rows:
 * - optional first row: a single map link (Google Maps URL or embed URL) used as the
 *   initial map view
 * - office rows: optional label paragraph (e.g. *Headquarters*), office name (heading),
 *   address lines and links (optional photo cell)
 *
 * Desktop: the panel is a collapsible side panel over the map (toggle + close button).
 * Mobile: the panel sits below the map as a horizontally scrolling row of office cards.
 * Selecting an office re-centres the map on that office's address.
 * The map iframe is only created when the block scrolls into view.
 */
import { moveInstrumentation } from '../../scripts/scripts.js';

const DESKTOP = window.matchMedia('(width >= 900px)');
const WORLD_VIEW = 'https://maps.google.com/maps?ll=20,0&z=2&t=k&output=embed';

function toEmbedUrl(href) {
  try {
    const url = new URL(href, window.location.href);
    if (/google\.[a-z.]+$/.test(url.hostname) && url.pathname.startsWith('/maps')) {
      if (url.pathname.includes('/embed') || url.searchParams.get('output') === 'embed') return url.href;
      const q = url.searchParams.get('q')
        || decodeURIComponent((url.pathname.match(/\/place\/([^/]+)/) || [])[1] || '').replace(/\+/g, ' ');
      if (q) return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
      return WORLD_VIEW;
    }
    return url.href;
  } catch {
    return null;
  }
}

function queryEmbed(query) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

/** A paragraph whose whole content is emphasised text, e.g. <p><em>Headquarters</em></p>. */
function isLabel(p) {
  const em = p.querySelector('em, i');
  return !!em && !p.querySelector('a') && em.textContent.trim() === p.textContent.trim();
}

/** Tags the office details so CSS can style label, address lines and links. */
function decorateDetails(details) {
  const heading = details.querySelector('h1, h2, h3, h4, h5, h6');
  heading?.classList.add('office-map-office-title');
  details.querySelectorAll('p').forEach((p) => {
    if (!p.textContent.trim()) return;
    if (isLabel(p)) p.classList.add('office-map-office-pill');
    else if (p.querySelector('a')) p.classList.add('office-map-office-link');
    else p.classList.add('office-map-office-address');
  });
}

function officeQuery(office) {
  const lines = [...office.querySelectorAll('.office-map-office-address')]
    .map((p) => p.textContent.trim())
    .filter(Boolean);
  const name = office.querySelector('.office-map-office-title')?.textContent.trim() || '';
  return lines.length ? lines.join(', ') : name;
}

function officeName(office) {
  const heading = office.querySelector('.office-map-office-title');
  if (!heading) return '';
  const clone = heading.cloneNode(true);
  clone.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  return clone.textContent.replace(/\s+/g, ' ').trim();
}

export default function decorate(block) {
  const rows = [...block.children];
  let mapSrc = null;

  const first = rows[0];
  if (first) {
    const links = first.querySelectorAll('a');
    const text = first.textContent.trim();
    const onlyLink = links.length === 1 && text === links[0].textContent.trim();
    if (onlyLink && !first.querySelector('h1, h2, h3, h4, h5, h6')) {
      mapSrc = toEmbedUrl(links[0].href);
      first.remove();
      rows.shift();
    }
  }

  const uid = Math.random().toString(36).slice(2, 8);

  const list = document.createElement('ul');
  list.className = 'office-map-list';
  rows.forEach((row) => {
    if (!row.textContent.trim() && !row.querySelector('picture')) {
      row.remove();
      return;
    }
    const li = document.createElement('li');
    li.className = 'office-map-office';
    moveInstrumentation(row, li);
    [...row.children].forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) {
        cell.className = 'office-map-office-image';
        li.append(cell);
      } else if (cell.textContent.trim()) {
        cell.className = 'office-map-office-details';
        decorateDetails(cell);
        li.append(cell);
      }
    });
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'office-map-office-select';
    const name = officeName(li);
    button.textContent = name ? `Show ${name} on map` : 'Show on map';
    button.setAttribute('aria-pressed', 'false');
    li.dataset.query = officeQuery(li);
    li.append(button);
    list.append(li);
    row.remove();
  });

  const offices = [...list.children];
  // like the source, open on the satellite world view until an office is selected
  if (!mapSrc) mapSrc = WORLD_VIEW;

  /* panel: header (icon + title + close) and the office cards */
  const panel = document.createElement('aside');
  panel.className = 'office-map-panel';
  panel.id = `office-map-panel-${uid}`;
  panel.setAttribute('aria-labelledby', `office-map-panel-title-${uid}`);

  const header = document.createElement('div');
  header.className = 'office-map-panel-header';
  const heading = document.createElement('div');
  heading.className = 'office-map-panel-heading';
  const icon = document.createElement('span');
  icon.className = 'office-map-panel-icon';
  icon.setAttribute('aria-hidden', 'true');
  const title = document.createElement('h3');
  title.className = 'office-map-panel-title';
  title.id = `office-map-panel-title-${uid}`;
  title.textContent = 'Location details';
  heading.append(icon, title);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'office-map-panel-close';
  close.setAttribute('aria-label', 'Close location details');
  close.setAttribute('aria-controls', panel.id);
  header.append(heading, close);

  const content = document.createElement('div');
  content.className = 'office-map-panel-content';
  content.append(list);
  panel.append(header, content);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'office-map-toggle';
  toggle.setAttribute('aria-controls', panel.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Expand location details');

  /* the panel is collapsible on desktop only; on mobile it is always shown */
  const syncPanel = () => {
    const open = block.classList.contains('office-map-panel-open');
    const hidden = DESKTOP.matches && !open;
    panel.inert = hidden;
    if (hidden) panel.setAttribute('aria-hidden', 'true');
    else panel.removeAttribute('aria-hidden');
  };

  const setOpen = (open, { focus = false } = {}) => {
    block.classList.toggle('office-map-panel-open', open);
    toggle.setAttribute('aria-expanded', open);
    syncPanel();
    if (!focus) return;
    if (open) close.focus();
    else toggle.focus();
  };

  toggle.addEventListener('click', () => setOpen(true, { focus: true }));
  close.addEventListener('click', () => setOpen(false, { focus: true }));
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && DESKTOP.matches && block.classList.contains('office-map-panel-open')) {
      setOpen(false, { focus: true });
    }
  });
  DESKTOP.addEventListener('change', syncPanel);

  const map = document.createElement('div');
  map.className = 'office-map-map';

  const setMap = (src) => {
    let iframe = map.querySelector('iframe');
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.title = 'Office locations map';
      iframe.loading = 'lazy';
      iframe.setAttribute('allowfullscreen', '');
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      map.append(iframe);
    }
    iframe.src = src;
  };

  const activate = (li) => {
    offices.forEach((o) => {
      o.classList.toggle('office-map-office-active', o === li);
      o.querySelector('.office-map-office-select').setAttribute('aria-pressed', o === li);
    });
  };

  list.addEventListener('click', (e) => {
    const button = e.target.closest('.office-map-office-select');
    if (!button) return;
    const li = button.closest('.office-map-office');
    activate(li);
    setMap(queryEmbed(li.dataset.query));
  });

  if (offices.length) activate(offices[0]);
  else {
    toggle.hidden = true;
    panel.hidden = true;
  }

  const frame = document.createElement('div');
  frame.className = 'office-map-frame';
  frame.append(map, toggle, panel);
  block.replaceChildren(frame);
  syncPanel();

  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      observer.disconnect();
      setMap(mapSrc);
    }
  });
  observer.observe(block);
}
