/* eslint-disable */
/* global WebImporter */

/**
 * Parser for accordion-expand-all.
 * Sources: https://www.cloud.com/legal (section.legal-container); trust-center
 * /certifications, /faqs (#legal) and /sub-processor-list-rss (full-width -> dark).
 * Block: one row per item -> [summary (text), text (richtext)].
 * A panel holding a table or a nested block is moved into its own fragment document
 * (params.fragments) and the cell holds only the /fragments/ link, which the block
 * decorator loads with loadFragment.
 */

function pageSlug(document, params) {
  try {
    const url = new URL((params && params.originalURL) || document.URL || (document.location && document.location.href) || '');
    const parts = url.pathname.replace(/\.html?$/, '').split('/').filter(Boolean);
    return parts.join('-') || 'index';
  } catch (e) {
    return 'page';
  }
}

function slugify(text, fallback) {
  const s = (text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || fallback;
}

// Tables moved into a fragment (params.fragments) become table-data blocks (one row per <tr>, column{n}text
// fields, header row first; empty certification "check-cell" cells are authored as "Y").
function tablesToBlocks(document, holder) {
  Array.from(holder.querySelectorAll('table')).forEach((table) => {
    if (table.parentElement && table.parentElement.closest('table')) return;
    const rows = Array.from(table.querySelectorAll('tr')).filter((tr) => tr.closest('table') === table);
    const cellsOf = (tr) => Array.from(tr.children).filter((c) => c.matches('th, td'));
    const width = Math.min(10, Math.max(1, ...rows.map((tr) => cellsOf(tr).length)));
    const cells = [];
    rows.forEach((tr) => {
      const src = cellsOf(tr);
      if (!src.some((c) => c.textContent.trim() || c.classList.contains('check-cell'))) return;
      const row = [];
      for (let c = 0; c < width; c += 1) {
        const frag = document.createDocumentFragment();
        const cell = src[c];
        if (cell && (cell.textContent.trim() || cell.classList.contains('check-cell') || cell.querySelector('img'))) {
          frag.appendChild(document.createComment(` field:column${c + 1}text `));
          if (!cell.textContent.trim() && cell.classList.contains('check-cell')) frag.appendChild(document.createTextNode('Y'));
          else frag.append(...cell.childNodes);
        }
        row.push(frag);
      }
      cells.push(row);
    });
    const target = table.closest('.table-wrapper') || table;
    target.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'table-data', cells }));
  });
}

export default function parse(element, { document, params }) {
  // some pages' instance is the whole document column (<article>): convert only the accordion in it
  // and leave the column's headings and text in place as page content
  if (element.tagName === 'ARTICLE') {
    const inner = element.querySelector('.accordion-wrapper, .legal-wrapper');
    if (inner) element = inner;
  }
  const fragments = (params && params.fragments) || null;

  const items = Array.from(element.querySelectorAll('li.accordion-item, li.legal-item'));
  const cells = [];

  items.forEach((item, idx) => {
    const titleEl = item.querySelector('.legal-title, .accordion-trigger, h2, h3');
    const title = titleEl ? titleEl.textContent.trim().replace(/\s+/g, ' ') : '';
    let panel = item.querySelector('.legal-content, .accordion-panel');
    // unwrap single wrapper divs (e.g. .accordion-panel > .accordion-content): richtext can't hold divs
    while (panel && panel.children.length === 1 && panel.firstElementChild.tagName === 'DIV'
      && ![...panel.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      panel = panel.firstElementChild;
    }

    const summaryCell = document.createDocumentFragment();
    if (title) {
      summaryCell.appendChild(document.createComment(' field:summary '));
      summaryCell.appendChild(document.createTextNode(title));
    }

    // the panel's lead line is bold on the source (font-weight comes from its class, not markup)
    panel?.querySelectorAll('p.legal-description').forEach((p) => {
      if (p.querySelector('strong, b')) return;
      const strong = document.createElement('strong');
      strong.append(...p.childNodes);
      p.append(strong);
    });

    const bodyCell = document.createDocumentFragment();
    if (panel && panel.textContent.trim()) {
      const needsFragment = fragments && panel.querySelector('table, [data-block-name]');
      bodyCell.appendChild(document.createComment(' field:text '));
      if (needsFragment) {
        const path = `/fragments/${pageSlug(document, params)}/accordion/${slugify(title, `item-${idx + 1}`)}`;
        const holder = document.createElement('div');
        holder.append(...panel.childNodes);
        tablesToBlocks(document, holder);
        fragments.push({ element: holder, path });
        const link = document.createElement('a');
        link.setAttribute('href', path);
        link.textContent = path;
        const p = document.createElement('p');
        p.appendChild(link);
        bodyCell.appendChild(p);
      } else {
        bodyCell.append(...panel.childNodes);
      }
    }

    cells.push([summaryCell, bodyCell]);
  });

  // sub-processor-list-rss: the full-width legal list is the catalog's `dark` variant
  const isDark = element.matches('.dark, .theme-dark')
    || !!element.querySelector('.legal.dark, .accordion-dark, .theme-dark, .legal.left-aligned-full-width');
  const name = isDark ? 'accordion-expand-all (dark)' : 'accordion-expand-all';

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
