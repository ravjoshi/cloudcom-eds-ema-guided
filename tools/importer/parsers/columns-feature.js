/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-feature.
 * Sources:
 *  - info-cta (blue split panel): /about-us, /our-businesses            -> columns-feature
 *  - info-cta (light split panel): /contact-us                         -> columns-feature (light-blue)
 *  - cards-slider (single news hero card, photo left): /blogs, /news   -> columns-feature (image-left)
 * Block (Columns, no field hints): one row per panel -> [text cell, image cell].
 * The image-left variant reorders with CSS, so its cells stay [text, image];
 * a light panel with layout-reverse puts the image cell first to keep the photo on the left.
 */

function cleanAlt(img) {
  const alt = img.getAttribute('alt');
  if (alt) img.setAttribute('alt', alt.replace(/&amp;#39;|&#39;/g, "'").replace(/\s+/g, ' ').trim());
  return img;
}

function ctaParagraph(document, a) {
  const link = document.createElement('a');
  link.setAttribute('href', a.getAttribute('href'));
  if (a.getAttribute('title')) link.setAttribute('title', a.getAttribute('title'));
  link.textContent = a.textContent.trim().replace(/\s+/g, ' ');
  const strong = document.createElement('strong');
  strong.appendChild(link);
  const p = document.createElement('p');
  p.appendChild(strong);
  return p;
}

function buildTextCell(document, panel) {
  const cell = document.createElement('div');
  const date = panel.querySelector('time, .card-date');
  if (date && date.textContent.trim()) {
    const p = document.createElement('p');
    p.textContent = date.textContent.trim();
    cell.appendChild(p);
  }
  const heading = panel.querySelector('h1, h2, h3, h4');
  if (heading) {
    const h = document.createElement(heading.tagName.toLowerCase());
    h.innerHTML = heading.innerHTML;
    cell.appendChild(h);
  }
  const body = panel.querySelector('.info-cta-body, .cards-slider-description');
  if (body) {
    Array.from(body.children).forEach((child) => {
      if (child.textContent.trim()) cell.appendChild(child);
    });
  }
  panel.querySelectorAll('.info-cta-action a[href], .cards-slider-cta-wrapper a[href]').forEach((a) => {
    cell.appendChild(ctaParagraph(document, a));
  });
  return cell;
}

export default function parse(element, { document }) {
  const cells = [];
  let variant = null;

  const slides = Array.from(element.querySelectorAll('li.cards-slider-card'));
  if (slides.length) {
    variant = 'image-left';
    slides.forEach((slide) => {
      const body = slide.querySelector('.cards-slider-card-body') || slide;
      const img = slide.querySelector('.cards-slider-card-image img');
      cells.push([buildTextCell(document, body), img ? cleanAlt(img) : '']);
    });
  } else {
    const cta = element.querySelector('.info-cta') || element;
    const isBlue = cta.classList.contains('info-cta-variant-blue')
      || !!element.querySelector('.info-cta-variant-blue');
    const isReverse = cta.classList.contains('layout-reverse')
      || cta.classList.contains('info-cta-layout-reverse');
    if (!isBlue) variant = 'light-blue';

    const textPanel = element.querySelector('.info-cta-text') || element;
    const img = element.querySelector('.info-cta-media img');
    const textCell = buildTextCell(document, textPanel);
    const imgCell = img ? cleanAlt(img) : '';
    cells.push(isReverse && variant === 'light-blue' ? [imgCell, textCell] : [textCell, imgCell]);
  }

  const name = variant ? `columns-feature (${variant})` : 'columns-feature';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
