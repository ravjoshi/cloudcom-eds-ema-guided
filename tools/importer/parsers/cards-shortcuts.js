/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-shortcuts.
 * Source: https://www.cloud.com/bridge  icon-card grid (.icon-card-item: icon + short label).
 * Block (xwalk, container): one row per item -> [image (reference), text (richtext label)].
 * The section title (.icon-card-title-section) sits outside the matched grid and is handled separately.
 */
export default function parse(element, { document }) {
  const cells = [];

  Array.from(element.querySelectorAll(':scope > .icon-card-item')).forEach((item) => {
    const imageCell = document.createDocumentFragment();
    const textCell = document.createDocumentFragment();

    const img = item.querySelector('.icon-card-icon-wrapper img');
    if (img) {
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(img.closest('picture') || img);
    }

    const textWrap = item.querySelector('.icon-card-text');
    if (textWrap) {
      const link = item.querySelector('a[href]');
      const parts = Array.from(textWrap.querySelectorAll(':scope > p, :scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6'))
        .filter((p) => p.textContent.trim());
      if (!parts.length && textWrap.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = textWrap.textContent.trim();
        parts.push(p);
      }
      if (parts.length) {
        textCell.appendChild(document.createComment(' field:text '));
        parts.forEach((part) => {
          const p = document.createElement('p');
          let target = p;
          if (link && !part.querySelector('a[href]')) {
            const a = document.createElement('a');
            a.setAttribute('href', link.getAttribute('href'));
            p.appendChild(a);
            target = a;
          }
          Array.from(part.childNodes).forEach((n) => target.appendChild(n));
          textCell.appendChild(p);
        });
      }
    }

    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-shortcuts', cells });
  element.replaceWith(block);
}
