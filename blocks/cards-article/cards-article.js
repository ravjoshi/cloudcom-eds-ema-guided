/*
 * Cards Article
 * Default: photo + date + linked title + "Read more" button cards in a grid.
 * `list` option: text-only rows (date + linked title) in bordered boxes.
 */
import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });
}

export default function decorate(block) {
  const isList = block.classList.contains('list');
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-article-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const onlyPicture = cell.children.length === 1 && cell.querySelector(':scope > picture, :scope > p > picture');
      if (onlyPicture && cell.textContent.trim() === '') {
        cell.className = 'cards-article-card-image';
        if (isList) cell.remove();
      } else if (!cell.textContent.trim() && !cell.querySelector('picture')) {
        cell.remove();
      } else {
        cell.className = 'cards-article-card-body';
      }
    });

    const body = li.querySelector('.cards-article-card-body');
    if (body) {
      // first short paragraph before the title is the date
      const first = body.firstElementChild;
      if (first && first.tagName === 'P' && !first.querySelector('a')) first.classList.add('cards-article-card-date');
      // the last button-style link is the CTA
      const ctas = body.querySelectorAll('.button-wrapper, .button-container');
      if (ctas.length) ctas[ctas.length - 1].classList.add('cards-article-card-cta');
      if (isList) ctas.forEach((c) => c.remove());
    }
    ul.append(li);
  });

  optimizePictures(ul);
  block.replaceChildren(ul);
}
