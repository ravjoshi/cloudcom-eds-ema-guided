/* eslint-disable */
/* global WebImporter */

import columnsPanelsParser from './parsers/columns-panels.js';
import carouselCardsParser from './parsers/carousel-cards.js';
import heroPageTitleParser from './parsers/hero-page-title.js';
import cardsFeatureParser from './parsers/cards-feature.js';
import cloudCleanupTransformer from './transformers/cloud-cleanup.js';
import cloudSectionsTransformer from './transformers/cloud-sections.js';

const PAGE_TEMPLATE = {
  "name": "homepage",
  "urls": [
    "https://www.cloud.com/"
  ],
  "description": "Site homepage opening with a centered heading, followed by photo banners with cards, icon text panels, carousels and feature columns",
  "blocks": [
    {
      "name": "columns-panels",
      "instances": [
        "#main-content > section.section.media-content-cards-container > div > div",
        "#main-content > section.section.media-content-panel-container > div > div"
      ],
      "pageInstances": {
        "https://www.cloud.com/": [
          "#main-content > section.section.pt-xs.pb-2xl.media-content-cards-container > div > div"
        ]
      }
    },
    {
      "name": "carousel-cards",
      "instances": [
        "#main-content > section.section.info-carousel-container section.carousel-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/": [
          "#main-content > section.section.shadow-blue-expanded.pb-xl.pt-0.info-carousel-container > div > div > section"
        ]
      }
    },
    {
      "name": "hero-page-title",
      "instances": [
        "#main-content > section.section.custom-text-container:not(:first-child) .custom-text-heading"
      ],
      "pageInstances": {
        "https://www.cloud.com/": [
          "#main-content > section.section.pb-xl.pt-xl.custom-text-container > div > div > div > div.custom-text-heading"
        ]
      }
    },
    {
      "name": "cards-feature",
      "instances": [
        "#main-content > section.section.feature-cards-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/": [
          "#main-content > section.section.pb-2xl.feature-cards-container"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "intro",
      "name": "page intro",
      "selector": [
        "#main-content > section.section.custom-text-container:first-child"
      ],
      "style": "light-gradient",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "media-banner",
      "name": "photo banner",
      "selector": [
        "#main-content > section.section.media-banner-container"
      ],
      "style": "photo-arcs",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "media-cards",
      "name": "photo banner with cards",
      "selector": [
        "#main-content > section.section.media-content-cards-container"
      ],
      "style": null,
      "blocks": [
        "columns-panels"
      ],
      "defaultContent": []
    },
    {
      "id": "trust-carousel",
      "name": "why enterprises trust us",
      "selector": [
        "#main-content > section.section.info-carousel-container"
      ],
      "style": "blue-band",
      "blocks": [
        "carousel-cards"
      ],
      "defaultContent": []
    },
    {
      "id": "cta-links",
      "name": "quick links",
      "selector": [
        "#main-content > section.section.cta-links-container"
      ],
      "style": "link-row",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "content",
      "name": "section heading",
      "selector": [
        "#main-content > section.section.custom-text-container:not(:first-child)"
      ],
      "style": "centered",
      "blocks": [
        "hero-page-title"
      ],
      "defaultContent": []
    },
    {
      "id": "feature-cards",
      "name": "feature cards",
      "selector": [
        "#main-content > section.section.feature-cards-container"
      ],
      "style": null,
      "blocks": [
        "cards-feature"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.cloud.com/": [
      "aside.dg-consent-banner.visible"
    ]
  }
};

const parsers = {
  'columns-panels': columnsPanelsParser,
  'carousel-cards': carouselCardsParser,
  'hero-page-title': heroPageTitleParser,
  'cards-feature': cardsFeatureParser,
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
