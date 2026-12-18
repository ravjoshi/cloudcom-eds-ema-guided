/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-cards.
 * Source: https://www.cloud.com/ "Why enterprises trust us" info carousel
 *   (section.info-carousel-cards.carousel-container > .info-carousel-cards-track > .info-carousel-card)
 * Block (xwalk container, model carousel-cards-item): one row per card ->
 *   [media_image (reference; empty for text-only cards), content_text (richtext: heading, text, CTA)].
 * Variant: text-only cards (no image in any card) -> carousel-cards (outlined), per
 * block-context/carousel-cards/variants.json; cards with images -> carousel-cards.
 * Prev/next buttons and pagination dots are carousel chrome and are not migrated.
 * Kept consistent with the inline carousel built by tabs-audience.js for the About us tab fragments.
 */

// Rebuild a heading without block-level children (source wraps text in <p> inside <h3>),
// keeping <br> line breaks and inline formatting.
function buildHeading(document, heading) {
  const level = /^H[1-6]$/.test(heading.tagName) ? heading.tagName.toLowerCase() : 'h3';
  const h = document.createElement(level);
  const blocks = Array.from(heading.children).filter((c) => /^(P|DIV)$/.test(c.tagName));
  const sources = blocks.length ? blocks : [heading];
  sources.forEach((src, i) => {
    if (i > 0) h.appendChild(document.createElement('br'));
    Array.from(src.childNodes).forEach((n) => {
      if (n.nodeType === 1 && /^(P|DIV)$/.test(n.tagName)) {
        h.append(...Array.from(n.childNodes));
      } else {
        h.appendChild(n);
      }
    });
  });
  return h;
}

export default function parse(element, { document }) {
  let cards = Array.from(element.querySelectorAll('.info-carousel-card'));
  if (!cards.length) cards = Array.from(element.querySelectorAll('.carousel-slide'));

  let hasImages = false;
  const cells = [];

  cards.forEach((card) => {
    const imageCell = document.createDocumentFragment();
    // news related-articles cards also carry decorative icons (calendar, arrow); take the media image only
    const media = card.querySelector('.cards-carousel-image');
    const img = media
      ? media.querySelector('picture img, img')
      : card.querySelector('picture img, img');
    if (img) {
      hasImages = true;
      imageCell.appendChild(document.createComment(' field:media_image '));
      imageCell.appendChild(img);
    }

    const parts = [];
    const newsTitle = card.querySelector('.cards-carousel-text');
    if (newsTitle) {
      // news article related-articles card: date chip, title, "Read full article" CTA
      const date = card.querySelector('.cards-carousel-chip-text');
      if (date && date.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = date.textContent.trim();
        parts.push(p);
      }
      if (newsTitle.textContent.trim()) {
        const h = document.createElement('h3');
        h.textContent = newsTitle.textContent.trim();
        parts.push(h);
      }
      const cta = card.querySelector('a.cards-carousel-cta, .card-footer a[href]');
      if (cta) {
        const a = document.createElement('a');
        a.href = cta.getAttribute('href');
        a.textContent = cta.textContent.replace(/\s+/g, ' ').trim() || 'Read full article';
        const strong = document.createElement('strong');
        strong.appendChild(a);
        const p = document.createElement('p');
        p.appendChild(strong);
        parts.push(p);
      }
      const contentCell = document.createDocumentFragment();
      if (parts.length) {
        contentCell.appendChild(document.createComment(' field:content_text '));
        parts.forEach((n) => contentCell.appendChild(n));
      }
      cells.push([imageCell, contentCell]);
      return;
    }

    const heading = card.querySelector('.info-carousel-card-title, h1, h2, h3, h4, h5, h6');
    if (heading && heading.textContent.trim()) parts.push(buildHeading(document, heading));

    const desc = card.querySelector('.info-carousel-card-description');
    if (desc) {
      Array.from(desc.children).forEach((child) => {
        if (child.textContent.trim()) parts.push(child);
      });
      if (!desc.children.length && desc.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = desc.textContent.trim();
        parts.push(p);
      }
    } else {
      // generic slide: remaining text blocks and links after the heading
      Array.from(card.querySelectorAll('p, ul, ol')).forEach((el) => {
        if (heading && heading.contains(el)) return;
        const outer = el.parentElement && el.parentElement.closest('p, ul, ol');
        if (outer && card.contains(outer)) return;
        if (el.textContent.trim()) parts.push(el);
      });
    }

    const contentCell = document.createDocumentFragment();
    if (parts.length) {
      contentCell.appendChild(document.createComment(' field:content_text '));
      parts.forEach((n) => contentCell.appendChild(n));
    }

    cells.push([imageCell, contentCell]);
  });

  const name = hasImages ? 'carousel-cards' : 'carousel-cards (outlined)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
