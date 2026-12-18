/* eslint-disable */
/* global WebImporter */

/**
 * Parser for timeline.
 * Source: https://www.cloud.com/about-us (milestone-cards timeline)
 * Block: one row per milestone -> [date (text: year), text (richtext: month in bold, description)].
 * The per-item calendar icon is the same decorative marker on every milestone and the
 * timeline model has no image field; the block renders its own marker.
 */
export default function parse(element, { document }) {
  const items = Array.from(element.querySelectorAll('li.milestone-cards-item, li.timeline-event'))
    .filter((el, i, arr) => arr.indexOf(el) === i);

  const cells = [];

  items.forEach((item) => {
    const yearEl = item.querySelector('time.milestone-cards-year, time');
    const year = yearEl ? yearEl.textContent.trim() : '';

    const dateCell = document.createDocumentFragment();
    if (year) {
      dateCell.appendChild(document.createComment(' field:date '));
      dateCell.appendChild(document.createTextNode(year));
    }

    const parts = [];
    const month = item.querySelector('.milestone-cards-month');
    if (month && month.textContent.trim()) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = month.textContent.trim();
      p.appendChild(strong);
      parts.push(p);
    }
    const text = item.querySelector('.milestone-cards-text');
    if (text) {
      const paras = Array.from(text.querySelectorAll('p')).map((p) => p.textContent.trim()).filter(Boolean);
      if (paras.length) {
        // description lines split across paragraphs on the source form one sentence
        const p = document.createElement('p');
        p.textContent = paras.join(' ');
        parts.push(p);
      } else if (text.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = text.textContent.trim();
        parts.push(p);
      }
    }

    const textCell = document.createDocumentFragment();
    if (parts.length) {
      textCell.appendChild(document.createComment(' field:text '));
      parts.forEach((n) => textCell.appendChild(n));
    }

    cells.push([dateCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'timeline', cells });
  element.replaceWith(block);
}
