/*
 * Hero Page Title
 * Default: a large centred page title band (heading, optional intro text).
 * `photo-banner`: a wide rounded photo banner followed by an intro heading and text.
 */
import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const media = document.createElement('div');
  media.className = 'hero-page-title-media';
  const content = document.createElement('div');
  content.className = 'hero-page-title-content';

  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      const hasPicture = !!cell.querySelector('picture');
      if (hasPicture && cell.textContent.trim() === '') {
        media.append(...cell.childNodes);
      } else if (cell.textContent.trim() !== '') {
        content.append(...cell.childNodes);
      }
    });
  });

  media.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 600px)', width: '2000' }, { width: '750' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });

  const parts = [];
  if (media.querySelector('picture')) {
    parts.push(media);
    block.classList.add('hero-page-title-has-media');
  }
  if (content.childNodes.length) parts.push(content);
  block.replaceChildren(...parts);
}
