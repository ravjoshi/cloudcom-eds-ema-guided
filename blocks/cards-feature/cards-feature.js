/*
 * Cards Feature
 * Icon tile + heading (optionally linked) + text cards in a wrapping grid.
 * When the heading is a link the whole card becomes clickable.
 * `large-two-tone-heading`: larger text-heavy panels (heading, text, bullet list).
 */
import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-feature-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const hasPicture = !!cell.querySelector('picture');
      if (hasPicture && cell.textContent.trim() === '') {
        cell.className = 'cards-feature-card-icon';
      } else if (!hasPicture && cell.textContent.trim() === '') {
        cell.remove();
      } else {
        cell.className = 'cards-feature-card-body';
      }
    });

    // linked heading: stretch the link over the card
    const body = li.querySelector('.cards-feature-card-body');
    const heading = body?.querySelector('h1, h2, h3, h4, h5, h6');
    let titleLink = heading?.querySelector('a');
    if (!titleLink && body) {
      // title authored as a lone link paragraph (often decorated as a button)
      const firstLink = body.firstElementChild?.querySelector('a');
      if (firstLink && body.firstElementChild.textContent.trim() === firstLink.textContent.trim()) {
        titleLink = firstLink;
        firstLink.classList.remove('button', 'primary', 'secondary');
        body.firstElementChild.classList.remove('button-container');
        body.firstElementChild.classList.add('cards-feature-card-title');
      }
    }
    if (titleLink) {
      li.classList.add('cards-feature-card-linked');
      titleLink.classList.add('cards-feature-card-link');
    }

    // call-to-action: a paragraph holding nothing but one link (other than the title)
    body?.querySelectorAll(':scope > p').forEach((p) => {
      if (p.classList.contains('cards-feature-card-title')) return;
      const link = p.querySelector('a');
      if (link && p.children.length === 1 && p.textContent.trim() === link.textContent.trim()) {
        p.classList.add('cards-feature-card-cta');
      }
    });
    ul.append(li);
  });

  optimizePictures(ul);
  block.replaceChildren(ul);
}
