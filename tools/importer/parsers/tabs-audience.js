/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tabs-audience.
 * Source: https://www.cloud.com/about-us (tabs: Partners / Investors / Employees)
 * Block: one row per tab -> [title (text), content_richtext (single /fragments/ link)].
 * Each panel holds nested blocks (slide cards), so its content becomes its own fragment
 * document via params.fragments and the block decorator loads it with loadFragment:
 *   - headings / paragraphs / CTA as default content
 *   - the tabs-cards slider as a carousel-cards (outlined) block, one row per card
 *     -> [media_image (empty: text-only cards), content_text (heading, text, list)]
 */

function pageSlug(document) {
  try {
    const url = new URL(document.URL || (document.location && document.location.href) || '');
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

function buildCarousel(document, slider) {
  const cards = Array.from(slider.querySelectorAll('.tabs-card'));
  const rows = cards.map((card) => {
    const content = document.createDocumentFragment();
    const kids = Array.from(card.children).filter((c) => c.textContent.trim());
    if (kids.length) {
      content.appendChild(document.createComment(' field:content_text '));
      kids.forEach((k) => content.appendChild(k));
    }
    return ['', content];
  });
  return WebImporter.Blocks.createBlock(document, { name: 'carousel-cards (outlined)', cells: rows });
}

function buildPanelContent(document, panel) {
  const holder = document.createElement('div');
  const inner = panel.querySelector('.tabs-panel-inner > div') || panel.querySelector('.tabs-panel-inner') || panel;
  Array.from(inner.children).forEach((child) => {
    if (child.matches('.tabs-cards')) {
      holder.appendChild(buildCarousel(document, child));
      return;
    }
    if (child.matches('.tabs-cta')) {
      child.querySelectorAll('a[href]').forEach((a) => {
        const p = document.createElement('p');
        const strong = document.createElement('strong');
        const link = document.createElement('a');
        link.setAttribute('href', a.getAttribute('href'));
        if (a.getAttribute('title')) link.setAttribute('title', a.getAttribute('title'));
        link.textContent = a.textContent.trim();
        strong.appendChild(link);
        p.appendChild(strong);
        holder.appendChild(p);
      });
      return;
    }
    if (child.textContent.trim() || child.querySelector('img')) holder.appendChild(child);
  });
  return holder;
}

export default function parse(element, { document, params }) {
  const fragments = (params && params.fragments) || null;
  const buttons = Array.from(element.querySelectorAll('[role="tab"], .tabs-tab'))
    .filter((el, i, arr) => arr.indexOf(el) === i);
  const panels = Array.from(element.querySelectorAll('.tabs-panel, [role="tabpanel"]'))
    .filter((el, i, arr) => arr.indexOf(el) === i);

  const slugBase = pageSlug(document);
  const cells = [];

  panels.forEach((panel, idx) => {
    const labelledBy = panel.getAttribute('aria-labelledby');
    const button = (labelledBy && buttons.find((b) => b.id === labelledBy)) || buttons[idx];
    const title = button ? button.textContent.trim().replace(/\s+/g, ' ') : `Tab ${idx + 1}`;

    const titleCell = document.createDocumentFragment();
    titleCell.appendChild(document.createComment(' field:title '));
    titleCell.appendChild(document.createTextNode(title));

    const contentCell = document.createDocumentFragment();
    const content = buildPanelContent(document, panel);
    if (content.textContent.trim()) {
      contentCell.appendChild(document.createComment(' field:content_richtext '));
      if (fragments) {
        const slug = panel.getAttribute('data-tab-slug') || slugify(title, `tab-${idx + 1}`);
        const path = `/fragments/${slugBase}/audience-tabs/${slug}`;
        fragments.push({ element: content, path });
        const p = document.createElement('p');
        const link = document.createElement('a');
        link.setAttribute('href', path);
        link.textContent = path;
        p.appendChild(link);
        contentCell.appendChild(p);
      } else {
        contentCell.append(...content.childNodes);
      }
    }

    cells.push([titleCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-audience', cells });
  element.replaceWith(block);
}
