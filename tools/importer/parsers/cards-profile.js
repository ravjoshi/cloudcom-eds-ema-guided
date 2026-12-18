/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-profile.
 * Source: https://www.cloud.com/about-us (image-card leadership grids)
 * Block: one row per person -> [image (reference), text (richtext: name, job title, Read bio link)].
 * Source rows (image-card__row) only group cards visually; every profile-card becomes one row.
 * "Read bio" is a dialog button on the source with no URL; it is kept as the link the
 * block decorator expects (href "#", as authored on the source page).
 */
export default function parse(element, { document }) {
  const items = Array.from(element.querySelectorAll('article.profile-card, article.image-card__item'))
    .filter((el, i, arr) => arr.indexOf(el) === i);

  const cells = [];

  items.forEach((item) => {
    const imageCell = document.createDocumentFragment();
    const textCell = document.createDocumentFragment();

    const img = item.querySelector('.image-card__media img');
    const nameEl = item.querySelector('.image-card__name, h2');
    const roleEl = item.querySelector('.image-card__role, h3');
    const bioBtn = item.querySelector('.image-card__read-bio');

    if (img) {
      // the source alt repeats the card text (name, role, "Read bio"); keep a clean alt
      const name = nameEl ? nameEl.textContent.trim() : '';
      const role = roleEl ? roleEl.textContent.trim() : '';
      if (name) img.setAttribute('alt', role ? `${name}, ${role}` : name);
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(img);
    }

    const parts = [];
    if (nameEl && nameEl.textContent.trim()) {
      const h = document.createElement('h3');
      h.textContent = nameEl.textContent.trim();
      parts.push(h);
    }
    if (roleEl && roleEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = roleEl.textContent.trim().replace(/\s+/g, ' ');
      parts.push(p);
    }
    if (bioBtn && bioBtn.textContent.trim()) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', '#');
      a.textContent = bioBtn.textContent.trim();
      p.appendChild(a);
      parts.push(p);
    }

    if (parts.length) {
      textCell.appendChild(document.createComment(' field:text '));
      parts.forEach((n) => textCell.appendChild(n));
    }

    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-profile', cells });
  element.replaceWith(block);
}
