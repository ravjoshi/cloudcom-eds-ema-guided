/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-panels.
 * Sources:
 *  - https://www.cloud.com/our-businesses (media-content-panel: photo banner + heading panel + 2 cards)
 *  - https://www.cloud.com/ (media-content-cards: photo banner + "Who we are / What we do" white cards)
 * Block (Columns, no field hints):
 *  - banner row: [desktop photo, mobile photo (when distinct), panel heading (photo-banner-panel-heading)]
 *  - panel row: one cell per card (heading, intro, lists, body); icon lists keep icon + label per item
 * Rows are padded to the same column count.
 * Variant: a heading inside the content panel -> photo-banner-panel-heading, else photo-banner-separate-cards
 * (the homepage media-content-cards instance has no panel heading).
 */

function imgSrcKey(img) {
  const src = img.getAttribute('src') || '';
  return src.split('?')[0];
}

// some source alts (trust-center/product-security mobile photo) are double-encoded and wrapped: `alt=&#34;Three people ...&#34;`
function cleanAlt(img) {
  if (!img) return img;
  const alt = img.getAttribute('alt');
  if (!alt) return img;
  const fixed = alt
    .replace(/&amp;/g, '&')
    .replace(/&#34;|&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/^\s*alt\s*=\s*"?/i, '')
    .replace(/^"|"\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  img.setAttribute('alt', fixed);
  return img;
}

export default function parse(element, { document }) {
  const desktopImg = element.querySelector('.media-content-panel-background-desktop img, .media-content-cards-background-desktop img')
    || element.querySelector('.media-content-panel-background img, .media-content-cards-background img');
  const mobileImgRaw = element.querySelector('.media-content-panel-background-mobile img, .media-content-cards-background-mobile img');
  const mobileImg = mobileImgRaw && desktopImg && imgSrcKey(mobileImgRaw) !== imgSrcKey(desktopImg)
    ? mobileImgRaw : null;

  const panelHeading = element.querySelector('.media-content-panel-inner > h2, .media-content-panel-heading');
  const variant = panelHeading ? 'photo-banner-panel-heading' : 'photo-banner-separate-cards';

  cleanAlt(desktopImg);
  cleanAlt(mobileImg);

  const rows = [];

  const bannerRow = [];
  // move the whole <picture> so its format alternates (webp <source>) stay with the image
  if (desktopImg) bannerRow.push(desktopImg.closest('picture') || desktopImg);
  if (mobileImg) bannerRow.push(mobileImg.closest('picture') || mobileImg);
  if (panelHeading) {
    const h = document.createElement('h2');
    h.textContent = panelHeading.textContent.trim();
    bannerRow.push(h);
  }
  if (bannerRow.length) rows.push(bannerRow);

  let cards = Array.from(element.querySelectorAll('article.media-content-panel-card'));
  if (!cards.length) cards = Array.from(element.querySelectorAll('li.media-content-cards-card > article'));
  const panelRow = cards.map((card) => {
    const cell = document.createElement('div');
    Array.from(card.children).forEach((part) => {
      if (part.matches('ul.media-content-panel-industries, ul.icon-grid-list')) {
        const ul = document.createElement('ul');
        part.querySelectorAll(':scope > li').forEach((li) => {
          const item = document.createElement('li');
          const icon = li.querySelector('img');
          const label = li.querySelector('.media-content-panel-industry-label');
          if (icon) item.appendChild(icon);
          const text = (label || li).textContent.trim().replace(/\s+/g, ' ');
          if (text) item.appendChild(document.createTextNode(text));
          ul.appendChild(item);
        });
        cell.appendChild(ul);
        return;
      }
      // heading / intro / list / body wrappers: lift their content
      Array.from(part.children).forEach((child) => {
        if (child.textContent.trim() || child.querySelector('img')) cell.appendChild(child);
      });
      if (!part.children.length && part.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = part.textContent.trim();
        cell.appendChild(p);
      }
    });
    return cell;
  });
  if (panelRow.length) rows.push(panelRow);

  const width = Math.max(...rows.map((r) => r.length), 1);
  const cells = rows.map((r) => {
    const padded = r.slice();
    while (padded.length < width) padded.push('');
    return padded;
  });

  const block = WebImporter.Blocks.createBlock(document, { name: `columns-panels (${variant})`, cells });
  element.replaceWith(block);
}
