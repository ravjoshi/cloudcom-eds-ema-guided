/* eslint-disable */
/* global WebImporter */

/**
 * Parser for office-map.
 * Source: https://www.cloud.com/contact-us (geo-location: Google map + location details panel)
 * Block (xwalk):
 *  - row 1: block field `link` (initial Google Maps view). The source map is a JS map with no
 *    URL, so the row is emitted empty and the decorator centres on the first office.
 *  - one row per office -> [image (reference, empty on the source), text (richtext:
 *    label, office name heading, address lines, phone link)].
 * The live Google map widget (tiles, markers, controls) is not content: the /contact-us
 * pageCleanup removes div.geo-map before parsing, and the parser never reads it.
 */
export default function parse(element, { document }) {
  const cells = [];

  // block-level model field row (link)
  const mapLink = element.querySelector('.geo-map-wrapper a[href*="google."][href*="/maps"]:not([href*="maps/@"]):not([title*="Report"])');
  const linkCell = document.createDocumentFragment();
  if (mapLink && /[?&]q=|\/place\//.test(mapLink.getAttribute('href') || '')) {
    linkCell.appendChild(document.createComment(' field:link '));
    const a = document.createElement('a');
    a.setAttribute('href', mapLink.getAttribute('href'));
    a.textContent = mapLink.getAttribute('href');
    linkCell.appendChild(a);
  }
  cells.push([linkCell]);

  const offices = Array.from(element.querySelectorAll('.geo-cards > .geo-card, .geo-card'))
    .filter((el, i, arr) => arr.indexOf(el) === i);

  offices.forEach((office) => {
    const imageCell = document.createDocumentFragment();
    const photo = office.querySelector('img:not([src*="/icons/"])');
    if (photo) {
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(photo);
    }

    const parts = [];
    const label = office.querySelector('.geo-card-pill-label');
    if (label && label.textContent.trim()) {
      const p = document.createElement('p');
      const em = document.createElement('em');
      em.textContent = label.textContent.trim();
      p.appendChild(em);
      parts.push(p);
    }

    const title = office.querySelector('.geo-card-title, h3, h4');
    if (title) {
      const h = document.createElement('h3');
      const city = title.querySelector('.geo-card-city');
      const state = title.querySelector('.geo-card-state');
      if (city && state) {
        h.appendChild(document.createTextNode(city.textContent.trim()));
        h.appendChild(document.createElement('br'));
        h.appendChild(document.createTextNode(state.textContent.trim()));
      } else {
        h.textContent = title.textContent.trim().replace(/\s+/g, ' ');
      }
      parts.push(h);
    }

    const address = office.querySelector('address, .geo-card-address');
    if (address) {
      // one paragraph per address line so the block can build the map query
      address.innerHTML.split(/<br\s*\/?>/i).forEach((line) => {
        const tmp = document.createElement('div');
        tmp.innerHTML = line;
        const text = tmp.textContent.trim().replace(/\s+/g, ' ');
        if (text) {
          const p = document.createElement('p');
          p.textContent = text;
          parts.push(p);
        }
      });
    }

    office.querySelectorAll('.geo-card-phone a[href], .geo-card-body a[href]').forEach((a) => {
      if (parts.some((n) => n.contains && n.contains(a))) return;
      const p = document.createElement('p');
      const link = document.createElement('a');
      link.setAttribute('href', a.getAttribute('href'));
      link.textContent = a.textContent.trim();
      p.appendChild(link);
      parts.push(p);
    });

    const textCell = document.createDocumentFragment();
    if (parts.length) {
      textCell.appendChild(document.createComment(' field:text '));
      parts.forEach((n) => textCell.appendChild(n));
    }

    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'office-map', cells });
  element.replaceWith(block);
}
