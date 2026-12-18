/* eslint-disable */
/* global WebImporter */

import heroPageTitleParser from './parsers/hero-page-title.js';
import carouselCardsParser from './parsers/carousel-cards.js';
import cloudCleanupTransformer from './transformers/cloud-cleanup.js';
import cloudSectionsTransformer from './transformers/cloud-sections.js';

const PAGE_TEMPLATE = {
  "name": "article",
  "urls": [
    "https://www.cloud.com/blogs/cloud-software-group-communication-regarding-recent-php-vulnerabilities",
    "https://www.cloud.com/blogs/cloud-software-group-joins-project-glasswing",
    "https://www.cloud.com/legal/terms",
    "https://www.cloud.com/news/announcements-ceo-update",
    "https://www.cloud.com/news/cloud-software-group-and-microsoft-sign-8-year-strategic-partnership",
    "https://www.cloud.com/news/cloud-software-group-completes-acquisition-of-arctera",
    "https://www.cloud.com/news/cloud-software-group-joins-anthropic-s-project-glasswing",
    "https://www.cloud.com/news/cloud-software-group-to-acquire-arctera",
    "https://www.cloud.com/news/vista-equity-partners-and-evergreen-coast-capital-complete-transaction-to-acquire-citrix-and-combine-with-tibco"
  ],
  "description": "Article page with a page-title banner and a left-aligned heading followed by a long single-column text body",
  "blocks": [
    {
      "name": "hero-page-title",
      "instances": [
        "#main-content > section.section.content-text-container article.content-text-article > h1"
      ],
      "pageInstances": {
        "https://www.cloud.com/blogs/cloud-software-group-communication-regarding-recent-php-vulnerabilities": [
          "#content-text-heading-ualql0tn"
        ],
        "https://www.cloud.com/blogs/cloud-software-group-joins-project-glasswing": [
          "#content-text-heading-vz5zuwd0"
        ],
        "https://www.cloud.com/legal/terms": [
          "#content-text-heading-5pkjampy"
        ],
        "https://www.cloud.com/news/announcements-ceo-update": [
          "#content-text-heading-fiy7vs3b"
        ],
        "https://www.cloud.com/news/cloud-software-group-and-microsoft-sign-8-year-strategic-partnership": [
          "#content-text-heading-5vaob44t"
        ],
        "https://www.cloud.com/news/cloud-software-group-completes-acquisition-of-arctera": [
          "#content-text-heading-v7c246rn"
        ],
        "https://www.cloud.com/news/cloud-software-group-joins-anthropic-s-project-glasswing": [
          "#content-text-heading-fcixbvkj"
        ],
        "https://www.cloud.com/news/cloud-software-group-to-acquire-arctera": [
          "#content-text-heading-w9vlh9k7"
        ],
        "https://www.cloud.com/news/vista-equity-partners-and-evergreen-coast-capital-complete-transaction-to-acquire-citrix-and-combine-with-tibco": [
          "#content-text-heading-fps10iwf"
        ]
      }
    },
    {
      "name": "carousel-cards",
      "instances": [
        "#main-content > section.section.cards-carousel-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/news/announcements-ceo-update": [
          "#main-content > section.section.cards-carousel-container"
        ],
        "https://www.cloud.com/news/cloud-software-group-and-microsoft-sign-8-year-strategic-partnership": [
          "#main-content > section.section.cards-carousel-container"
        ],
        "https://www.cloud.com/news/cloud-software-group-completes-acquisition-of-arctera": [
          "#main-content > section.section.pt-0.cards-carousel-container"
        ],
        "https://www.cloud.com/news/cloud-software-group-to-acquire-arctera": [
          "#main-content > section.section.cards-carousel-container"
        ],
        "https://www.cloud.com/news/vista-equity-partners-and-evergreen-coast-capital-complete-transaction-to-acquire-citrix-and-combine-with-tibco": [
          "#main-content > section.section.cards-carousel-container"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "article",
      "name": "article body",
      "selector": [
        "#main-content > section.section.content-text-container"
      ],
      "style": "article",
      "blocks": [
        "hero-page-title"
      ],
      "defaultContent": []
    },
    {
      "id": "read-more-heading",
      "name": "read more heading",
      "selector": [
        "#main-content > section.section.custom-text-container"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "read-more",
      "name": "related news",
      "selector": [
        "#main-content > section.section.cards-carousel-container"
      ],
      "style": null,
      "blocks": [
        "carousel-cards"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.cloud.com/blogs/cloud-software-group-communication-regarding-recent-php-vulnerabilities": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/blogs/cloud-software-group-joins-project-glasswing": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/legal/terms": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/news/announcements-ceo-update": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/news/cloud-software-group-and-microsoft-sign-8-year-strategic-partnership": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/news/cloud-software-group-completes-acquisition-of-arctera": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/news/cloud-software-group-joins-anthropic-s-project-glasswing": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/news/cloud-software-group-to-acquire-arctera": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/news/vista-equity-partners-and-evergreen-coast-capital-complete-transaction-to-acquire-citrix-and-combine-with-tibco": [
      "aside.dg-consent-banner.visible"
    ]
  }
};

const parsers = {
  'hero-page-title': heroPageTitleParser,
  'carousel-cards': carouselCardsParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [cloudSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cloudCleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
