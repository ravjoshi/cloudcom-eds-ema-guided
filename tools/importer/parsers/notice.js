/* eslint-disable */
/* global WebImporter */

/**
 * Parser for notice.
 * Source: https://www.cloud.com/bridge  alert-strip section (info icon + disclaimer text).
 * Block (xwalk, simple): one row per field -> [image (reference, icon)], [text (richtext)].
 */
export default function parse(element, { document }) {
  const imageCell = document.createDocumentFragment();
  const textCell = document.createDocumentFragment();

  const img = element.querySelector('.alert-strip-icon img');
  if (img) {
    const clean = document.createElement('img');
    clean.setAttribute('src', img.getAttribute('src'));
    clean.setAttribute('alt', img.getAttribute('alt') || '');
    imageCell.appendChild(document.createComment(' field:image '));
    imageCell.appendChild(clean);
    img.remove();
  }

  const textWrap = element.querySelector('.alert-strip-text') || element;
  const parts = Array.from(textWrap.querySelectorAll('p, ul, ol'))
    .filter((el) => !(el.parentElement && el.parentElement.closest('p, ul, ol') && textWrap.contains(el.parentElement.closest('p, ul, ol'))))
    .filter((el) => el.textContent.trim());
  if (parts.length) {
    textCell.appendChild(document.createComment(' field:text '));
    parts.forEach((p) => textCell.appendChild(p));
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'notice', cells: [[imageCell], [textCell]] });
  element.replaceWith(block);
}
