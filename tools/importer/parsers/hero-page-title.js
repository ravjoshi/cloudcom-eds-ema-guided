/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-page-title.
 * Sources: custom-text / content-card headings on /about-us, /contact-us, /news, /privacy/unsubscribe.
 * Block (xwalk, simple): row 1 image (reference), row 2 text (richtext: heading + optional intro).
 * Most instance selectors target only the heading wrapper; intro text outside the element
 * stays default content of the section. Intro text inside the element (whole
 * custom-text wrapper) goes into the text cell.
 * A photo inside the element makes the photo-banner variant.
 */
export default function parse(element, { document }) {
  const textParts = [];
  if (/^H[1-6]$/.test(element.tagName)) {
    // article pages: the matched element is the bare page heading; keep its level
    if (element.textContent.trim()) textParts.push(element.cloneNode(true));
  } else {
    Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol')).forEach((el) => {
      const outer = el.parentElement && el.parentElement.closest('p, ul, ol, h1, h2, h3, h4, h5, h6');
      if (outer && element.contains(outer)) return;
      if (!el.textContent.trim()) return;
      // Trust Center banner: <a href><h1>..</h1></a> -> keep the link inside the heading
      const wrapLink = /^H[1-6]$/.test(el.tagName) && !el.querySelector('a')
        && el.parentElement && el.parentElement.closest('a');
      if (wrapLink && element.contains(wrapLink) && wrapLink.getAttribute('href')) {
        const a = document.createElement('a');
        a.setAttribute('href', wrapLink.getAttribute('href'));
        while (el.firstChild) a.appendChild(el.firstChild);
        el.appendChild(a);
      }
      textParts.push(el);
    });
  }

  const img = element.querySelector('picture img, img');

  const imageCell = document.createDocumentFragment();
  if (img) {
    imageCell.appendChild(document.createComment(' field:image '));
    img.removeAttribute('class');
    img.removeAttribute('style');
    imageCell.appendChild(img);
  }

  // emit clean semantic elements: drop source presentation attributes (inline style, class)
  const clean = (el) => {
    [el, ...el.querySelectorAll('*')].forEach((n) => {
      n.removeAttribute('style');
      n.removeAttribute('class');
    });
    return el;
  };

  const textCell = document.createDocumentFragment();
  if (textParts.length) {
    textCell.appendChild(document.createComment(' field:text '));
    textParts.forEach((el) => textCell.appendChild(clean(el)));
  }

  const cells = [[imageCell], [textCell]];
  const name = img ? 'hero-page-title (photo-banner)' : 'hero-page-title';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
