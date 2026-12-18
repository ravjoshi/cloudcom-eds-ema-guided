/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-brand.
 * Sources:
 *  - https://www.cloud.com/contact-us   entity-cards (logo, name, tagline, labelled contact links) -> cards-brand
 *  - https://www.cloud.com/news         stacked-list (logo + link list, boxed)                -> cards-brand (list-rows-boxed)
 *  - https://www.cloud.com/our-businesses, /privacy/unsubscribe
 *                                       stacked-cards (logo, tagline/link, website link)       -> cards-brand (list-rows)
 * Block: one row per brand -> [image (reference), text (richtext)].
 * Link-line icons (globe/arrow/email) are decorative; the block styles link lines itself.
 * A trailing list CTA (stacked-list "Contact us") has no block slot and is emitted
 * as a default-content paragraph right after the block.
 */

function linkFrom(document, a, text) {
  const link = document.createElement('a');
  link.setAttribute('href', a.getAttribute('href'));
  link.textContent = (text || a.textContent).trim().replace(/\s+/g, ' ');
  return link;
}

export default function parse(element, { document }) {
  let variant = null;
  let items = Array.from(element.querySelectorAll('article.entity-card'));
  if (!items.length) {
    items = Array.from(element.querySelectorAll('li.stacked-list-item'));
    if (items.length) variant = 'list-rows-boxed';
  }
  if (!items.length) {
    items = Array.from(element.querySelectorAll('article.stacked-card'));
    if (items.length) variant = 'list-rows';
  }

  const cells = [];

  items.forEach((item) => {
    const imageCell = document.createDocumentFragment();
    const textCell = document.createDocumentFragment();

    let logo = item.querySelector('.entity-card-logo img, a.stacked-list-logo img, .stacked-card-logo img');
    if (!logo) {
      // brand rows: the logo is the last image in the left column (the first is the arrow icon)
      const leftImgs = item.querySelectorAll('.stacked-list-left img, .business-brand img');
      if (leftImgs.length) logo = leftImgs[leftImgs.length - 1];
    }
    if (!logo) {
      console.warn(`[cards-brand] no logo found in item: ${item.innerHTML.slice(0, 300)}`);
    }
    if (logo) {
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(logo);
    }

    const parts = [];
    const heading = item.querySelector('h2, h3, h4');
    if (heading) {
      const h = document.createElement('h3');
      h.textContent = heading.textContent.trim();
      parts.push(h);
    }

    // tagline / description (may itself be a link)
    item.querySelectorAll('.entity-card-description, .card-description').forEach((desc) => {
      const p = document.createElement('p');
      const descLink = desc.querySelector('a[href]');
      if (descLink && desc.textContent.trim() === descLink.textContent.trim()) {
        p.appendChild(linkFrom(document, descLink));
      } else {
        p.textContent = desc.textContent.trim();
      }
      if (p.textContent.trim()) parts.push(p);
    });

    // contact lines: "Label: link"
    item.querySelectorAll('li.contact-item').forEach((li) => {
      const a = li.querySelector('a[href]');
      const label = li.querySelector('.link-label');
      const p = document.createElement('p');
      if (label && label.textContent.trim()) {
        p.appendChild(document.createTextNode(`${label.textContent.trim().replace(/\s+/g, ' ')} `));
      }
      if (a) p.appendChild(linkFrom(document, a));
      if (p.textContent.trim()) parts.push(p);
    });

    // website / press link lines
    item.querySelectorAll('a.stacked-list-link, a.stacked-card-link').forEach((a) => {
      const label = a.querySelector('.stacked-list-link-text, .stacked-card-link-text');
      const p = document.createElement('p');
      p.appendChild(linkFrom(document, a, label ? label.textContent : a.textContent));
      if (p.textContent.trim()) parts.push(p);
    });

    if (parts.length) {
      textCell.appendChild(document.createComment(' field:text '));
      parts.forEach((n) => textCell.appendChild(n));
    }

    cells.push([imageCell, textCell]);
  });

  const cta = element.querySelector('.stacked-list-cta-wrapper a[href]');
  let ctaPara = null;
  if (cta) {
    const label = cta.querySelector('.stacked-list-cta-text');
    ctaPara = document.createElement('p');
    const strong = document.createElement('strong');
    strong.appendChild(linkFrom(document, cta, label ? label.textContent : cta.textContent));
    ctaPara.appendChild(strong);
  }

  const name = variant ? `cards-brand (${variant})` : 'cards-brand';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
  if (ctaPara) block.after(ctaPara);
}
