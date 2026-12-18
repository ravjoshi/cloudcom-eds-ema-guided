/*
 * Cards Shortcuts
 * A row of icon tile + short label links (e.g. HR topics).
 * The label link makes the whole tile clickable.
 */
import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '120' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-shortcuts-item';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const hasPicture = !!cell.querySelector('picture');
      if (hasPicture && cell.textContent.trim() === '') {
        cell.className = 'cards-shortcuts-item-icon';
      } else if (!hasPicture && cell.textContent.trim() === '') {
        cell.remove();
      } else {
        cell.className = 'cards-shortcuts-item-label';
      }
    });

    const link = li.querySelector('.cards-shortcuts-item-label a');
    if (link) {
      link.classList.remove('button', 'primary', 'secondary');
      link.closest('.button-container')?.classList.remove('button-container');
      link.classList.add('cards-shortcuts-item-link');
      li.classList.add('cards-shortcuts-item-linked');
    }
    ul.append(li);
  });

  optimizePictures(ul);
  block.replaceChildren(ul);
}
