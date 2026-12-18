/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-article.
 * Sources:
 *  - https://www.cloud.com/news (listing-cards: image + date + title + Read more) -> cards-article
 *  - https://www.cloud.com/news/press-releases (blog-list: date + linked title) -> cards-article (list)
 * Block: one row per card -> [image (reference), text (richtext: date, title, CTA)].
 * The list variant keeps an empty image cell so every row has two columns.
 */
export default function parse(element, { document }) {
  const isList = !!element.querySelector('li.blog-list-item')
    && !element.querySelector('article.listing-card-item');

  const items = isList
    ? Array.from(element.querySelectorAll('li.blog-list-item'))
    : Array.from(element.querySelectorAll('article.listing-card-item'));

  const cells = [];

  items.forEach((item) => {
    const imageCell = document.createDocumentFragment();
    const textCell = document.createDocumentFragment();

    if (!isList) {
      const img = item.querySelector('.listing-card-image img');
      if (img) {
        imageCell.appendChild(document.createComment(' field:image '));
        imageCell.appendChild(img);
      }
    }

    const dateEl = item.querySelector('time, .listing-card-chip-text, .blog-list-date');
    const titleEl = item.querySelector('.listing-card-text, .blog-list-title');
    const titleText = titleEl ? titleEl.textContent.trim().replace(/\s+/g, ' ') : '';
    const cta = item.querySelector('a.listing-card-cta');
    const titleHref = titleEl && titleEl.tagName === 'A' ? titleEl.getAttribute('href') : null;

    const parts = [];
    if (dateEl && dateEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = dateEl.textContent.trim();
      parts.push(p);
    }
    if (titleText) {
      const h = document.createElement('h3');
      const href = titleHref || (cta && cta.getAttribute('href'));
      if (href) {
        const a = document.createElement('a');
        a.setAttribute('href', href);
        a.textContent = titleText;
        h.appendChild(a);
      } else {
        h.textContent = titleText;
      }
      parts.push(h);
    }
    if (cta) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      const a = document.createElement('a');
      a.setAttribute('href', cta.getAttribute('href'));
      const label = cta.querySelector('.listing-card-cta-text');
      a.textContent = (label ? label.textContent : cta.textContent).trim() || 'Read more';
      strong.appendChild(a);
      p.appendChild(strong);
      parts.push(p);
    }

    if (parts.length) {
      textCell.appendChild(document.createComment(' field:text '));
      parts.forEach((n) => textCell.appendChild(n));
    }

    cells.push([imageCell, textCell]);
  });

  const name = isList ? 'cards-article (list)' : 'cards-article';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
