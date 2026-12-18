/*
 * Cards Profile
 * Headshot + name + job title + "Read bio" link, in a centred wrapping grid.
 */
import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '500' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-profile-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const hasPicture = !!cell.querySelector('picture');
      if (hasPicture && cell.textContent.trim() === '') {
        cell.className = 'cards-profile-card-image';
      } else if (!hasPicture && cell.textContent.trim() === '') {
        cell.remove();
      } else {
        cell.className = 'cards-profile-card-body';
      }
    });

    // last link in the body is the "Read bio" link: keep it a plain text link
    const links = li.querySelectorAll('.cards-profile-card-body a');
    const bio = links[links.length - 1];
    if (bio) {
      bio.classList.remove('button', 'primary', 'secondary');
      const holder = bio.closest('p');
      if (holder) {
        holder.classList.remove('button-container');
        holder.classList.add('cards-profile-card-cta');
      }
    }
    ul.append(li);
  });

  optimizePictures(ul);
  block.replaceChildren(ul);
}
