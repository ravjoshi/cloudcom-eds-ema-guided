/* eslint-disable */
/* global WebImporter */

/**
 * Parser for page-toc.
 * Source: aside.page-toc-wrapper on legal / privacy / Trust Center documents
 * ("On this page" title, a group label and a list of in-page links).
 * Block (xwalk, simple): one row per field -> [text (richtext)].
 */
export default function parse(element, { document }) {
  const textCell = document.createDocumentFragment();
  const parts = [];

  const title = element.querySelector('.page-toc-title, h2');
  if (title && title.textContent.trim()) {
    const h2 = document.createElement('h2');
    h2.textContent = title.textContent.trim();
    parts.push(h2);
  }

  element.querySelectorAll('.page-toc-subtitle').forEach((label) => {
    if (!label.textContent.trim()) return;
    const p = document.createElement('p');
    p.textContent = label.textContent.trim();
    parts.push(p);
  });

  const links = [...element.querySelectorAll('ul a[href]')];
  if (links.length) {
    const ul = document.createElement('ul');
    links.forEach((a) => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.setAttribute('href', a.getAttribute('href'));
      link.textContent = a.textContent.trim().replace(/\s+/g, ' ');
      li.append(link);
      ul.append(li);
    });
    parts.push(ul);
  }

  if (parts.length) {
    textCell.appendChild(document.createComment(' field:text '));
    parts.forEach((n) => textCell.appendChild(n));
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'page-toc', cells: [[textCell]] });
  element.replaceWith(block);
}
