/*
 * Cards Brand
 * Brand logo + name + tagline + contact/website links.
 * Default: grid of cards with the logo above the text.
 * `list-rows`: stacked rows, logo on the left and text on the right.
 * `list-rows-boxed`: stacked rows inside one box, divided by rules.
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
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-brand-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const hasPicture = !!cell.querySelector('picture');
      if (hasPicture && cell.textContent.trim() === '') {
        cell.className = 'cards-brand-card-image';
      } else if (!hasPicture && cell.textContent.trim() === '') {
        cell.remove();
      } else {
        cell.className = 'cards-brand-card-body';
      }
    });

    // contact/website lines: paragraphs or list items containing links
    // a line starts a new contact group (shows its icon) when its link type
    // differs from the previous line's
    let prevType = '';
    let index = 0;
    li.querySelectorAll('.cards-brand-card-body p, .cards-brand-card-body li').forEach((el) => {
      const link = el.querySelector('a');
      if (!link) return;
      const type = link.href.startsWith('mailto:') ? 'email' : 'web';
      el.classList.add('cards-brand-card-link', `cards-brand-card-link-${type}`);
      if (index === 0) el.classList.add('cards-brand-card-link-first');
      if (type !== prevType) el.classList.add('cards-brand-card-link-start');
      prevType = type;
      index += 1;
    });
    ul.append(li);
  });

  optimizePictures(ul);
  block.replaceChildren(ul);
}
