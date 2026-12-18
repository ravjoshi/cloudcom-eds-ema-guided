/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-feature.
 * Sources:
 *  - https://www.cloud.com/about-us  content-card list (icon, heading, description) -> cards-feature (large-two-tone-heading)
 *  - https://www.cloud.com/  feature-cards grid (icon, two-line heading, subtitle, bullet list) -> cards-feature (large-two-tone-heading)
 *  - https://www.cloud.com/bridge  user-cards (heading, description, CTA link, no icon) -> cards-feature (large-two-tone-heading)
 *  - https://www.cloud.com/fragments/explore-more-fragment  icon-text-cards (icon, linked heading) -> cards-feature
 *  - https://www.cloud.com/trust-center/resources  cards-cta resource cards (meta label, heading, "Read more" link, no icon) -> cards-feature
 * Block: one row per card -> [image (reference), text (richtext: heading, text, lists)].
 */
export default function parse(element, { document }) {
  let variant = null;
  let items = Array.from(element.querySelectorAll('li.content-card-item'));
  if (!items.length) items = Array.from(element.querySelectorAll('article.feature-cards-card'));
  if (!items.length) items = Array.from(element.querySelectorAll('.user-card-item'));
  if (items.length) {
    variant = 'large-two-tone-heading';
  } else {
    items = Array.from(element.querySelectorAll('article.icon-text-card'));
  }
  // trust-center/resources: cards-cta list (no icon)
  if (!items.length) items = Array.from(element.querySelectorAll('li.cards-cta-item'));

  const cells = [];

  items.forEach((item) => {
    const imageCell = document.createDocumentFragment();
    const textCell = document.createDocumentFragment();

    const icon = item.querySelector('.card-icon img, .icon-text-card-icon-wrapper img, .feature-cards-card-icon img, .user-card-item img');
    if (icon) {
      imageCell.appendChild(document.createComment(' field:image '));
      // move the whole <picture> so its format alternates (webp <source>) stay with the icon
      imageCell.appendChild(icon.closest('picture') || icon);
    }

    const parts = [];
    // resource cards: meta label (e.g. "White paper") above the heading
    const meta = item.querySelector('.cards-cta-meta');
    if (meta && meta.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = meta.textContent.trim();
      parts.push(p);
    }
    const heading = item.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      const h = document.createElement('h3');
      const link = heading.querySelector('a[href]');
      const lines = Array.from(heading.querySelectorAll(':scope > p'));
      if (link) {
        const a = document.createElement('a');
        a.setAttribute('href', link.getAttribute('href'));
        a.textContent = link.textContent.trim();
        h.appendChild(a);
      } else if (lines.length) {
        // homepage feature-cards wrap each heading line in <p> inside <h3>: keep lines as <br>
        lines.forEach((p, i) => {
          if (i > 0) h.appendChild(document.createElement('br'));
          Array.from(p.childNodes).forEach((n) => {
            if (n.nodeType === 3) h.appendChild(document.createTextNode(n.textContent.replace(/\s+/g, ' ').trim()));
            else h.appendChild(n);
          });
        });
      } else {
        h.textContent = heading.textContent.trim();
      }
      parts.push(h);
    }

    const desc = item.querySelector('.content-card-card-description, .icon-text-card-description, .feature-cards-card-subtitle, .user-card-description');
    if (desc) {
      Array.from(desc.children).forEach((child) => {
        if (child.textContent.trim()) parts.push(child);
      });
      const list = item.querySelector('ul.feature-cards-card-list');
      if (list && list.textContent.trim()) parts.push(list);
      // bridge user-cards: CTA anchor sits beside the content; keep it as a plain link paragraph
      const cta = item.querySelector('a.user-card-cta[href]');
      if (cta && cta.textContent.trim()) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.setAttribute('href', cta.getAttribute('href'));
        a.textContent = cta.textContent.replace(/\s+/g, ' ').trim();
        p.appendChild(a);
        parts.push(p);
      }
    } else if (item.matches('li.cards-cta-item')) {
      const cta = item.querySelector('a.cards-cta-link[href]');
      if (cta && cta.textContent.trim()) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.setAttribute('href', cta.getAttribute('href'));
        const label = cta.getAttribute('aria-label');
        if (label) a.setAttribute('title', label);
        a.textContent = cta.textContent.replace(/\s+/g, ' ').trim();
        p.appendChild(a);
        parts.push(p);
      }
    } else {
      const body = item.querySelector('.content-card-card-body, .icon-text-card-contents');
      if (body) {
        Array.from(body.querySelectorAll(':scope > p, :scope > ul, :scope > ol'))
          .forEach((child) => { if (child.textContent.trim()) parts.push(child); });
      }
    }

    if (parts.length) {
      textCell.appendChild(document.createComment(' field:text '));
      parts.forEach((n) => textCell.appendChild(n));
    }

    cells.push([imageCell, textCell]);
  });

  const name = variant ? `cards-feature (${variant})` : 'cards-feature';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
