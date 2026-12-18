/* eslint-disable */
/* global WebImporter */

import heroPageTitleParser from './parsers/hero-page-title.js';
import columnsFeatureParser from './parsers/columns-feature.js';
import cardsFeatureParser from './parsers/cards-feature.js';
import tableDataParser from './parsers/table-data.js';
import accordionExpandAllParser from './parsers/accordion-expand-all.js';
import columnsPanelsParser from './parsers/columns-panels.js';
import cloudCleanupTransformer from './transformers/cloud-cleanup.js';
import cloudSectionsTransformer from './transformers/cloud-sections.js';

const PAGE_TEMPLATE = {
  "name": "hub-page",
  "urls": [
    "https://www.cloud.com/fragments/tab-fragment",
    "https://www.cloud.com/trust-center",
    "https://www.cloud.com/trust-center/certifications",
    "https://www.cloud.com/trust-center/due-diligence-package",
    "https://www.cloud.com/trust-center/faqs",
    "https://www.cloud.com/trust-center/product-security",
    "https://www.cloud.com/trust-center/product-security/bug-bounty-program",
    "https://www.cloud.com/trust-center/product-security/hall-of-fame",
    "https://www.cloud.com/trust-center/product-security/security-advisories",
    "https://www.cloud.com/trust-center/resources",
    "https://www.cloud.com/trust-center/sub-processor-list-rss",
    "https://www.cloud.com/trust-center/support",
    "https://www.cloud.com/trust-center/support/crowdstrike-update"
  ],
  "description": "Section hub page opening with a page-title banner, followed by stacked content blocks such as cards, tabs, accordions and tables",
  "blocks": [
    {
      "name": "hero-page-title",
      "instances": [
        "#main-content > section.section.fragment-container header",
        "#main-content > section.section.feature-cards-container > div.custom-text-wrapper",
        "#main-content > section.section.icon-text-cards-container .custom-text-heading",
        "#main-content > section.section.cards-cta-container .custom-text-heading"
      ],
      "pageInstances": {
        "https://www.cloud.com/trust-center": [
          "#main-content > section.section.fragment-container > div > div > div > div > header",
          "#main-content > section.section.pb-xl.pt-md.custom-text-container.feature-cards-container > div.custom-text-wrapper"
        ],
        "https://www.cloud.com/trust-center/certifications": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/due-diligence-package": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/faqs": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/product-security": [
          "#main-content > section.section.fragment-container > div > div > div > div > header",
          "#main-content > section.section.py-2xl.custom-text-container.icon-text-cards-container > div.custom-text-wrapper > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/trust-center/product-security/bug-bounty-program": [
          "#main-content > section:nth-child(1) > div > div > div > div > header",
          "#main-content > section:nth-child(3) > div > div > div.custom-text-wrapper > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/trust-center/product-security/hall-of-fame": [
          "#main-content > section:nth-child(1) > div > div > div > div > header",
          "#main-content > section:nth-child(3) > div > div > div.custom-text-wrapper > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/trust-center/product-security/security-advisories": [
          "#main-content > section:nth-child(1) > div > div > div > div > header",
          "#main-content > section:nth-child(3) > div > div > div.custom-text-wrapper > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/trust-center/resources": [
          "#main-content > section.section.fragment-container > div > div > div > div > header",
          "#main-content > section.section.custom-text-container.cards-cta-container > div.custom-text-wrapper > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/trust-center/sub-processor-list-rss": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/support": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/support/crowdstrike-update": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ]
      }
    },
    {
      "name": "columns-feature",
      "instances": [
        "#main-content > section.section.info-cta-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/trust-center": [
          "#main-content > section.section.pt-xl.pb-xl.info-cta-container"
        ]
      }
    },
    {
      "name": "cards-feature",
      "instances": [
        "#main-content > section.section.cards-cta-container > div.cards-cta-wrapper",
        "#main-content > section.section.feature-cards-container > div.feature-cards-wrapper",
        "#main-content > section.section div.icon-text-cards-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/trust-center": [
          "#main-content > section.section.pb-xl.pt-md.custom-text-container.feature-cards-container > div.feature-cards-wrapper"
        ],
        "https://www.cloud.com/trust-center/product-security": [
          "#main-content > section.section.py-2xl.custom-text-container.icon-text-cards-container > div.icon-text-cards-wrapper"
        ],
        "https://www.cloud.com/trust-center/product-security/bug-bounty-program": [
          "#main-content > section:nth-child(3) > div > div > div.icon-text-cards-wrapper"
        ],
        "https://www.cloud.com/trust-center/product-security/hall-of-fame": [
          "#main-content > section:nth-child(3) > div > div > div.icon-text-cards-wrapper"
        ],
        "https://www.cloud.com/trust-center/product-security/security-advisories": [
          "#main-content > section:nth-child(3) > div > div > div.icon-text-cards-wrapper"
        ],
        "https://www.cloud.com/trust-center/resources": [
          "#main-content > section.section.custom-text-container.cards-cta-container > div.cards-cta-wrapper"
        ]
      }
    },
    {
      "name": "table-data",
      "instances": [
        "#main-content > section.section.table-container > div.table-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/trust-center/certifications": [
          "#table > div:nth-child(2)",
          "#table > div:nth-child(4)",
          "#table > div:nth-child(6)"
        ],
        "https://www.cloud.com/trust-center/product-security/hall-of-fame": [
          "#main-content > section.section.content-text-container.table-container > div.table-wrapper"
        ]
      }
    },
    {
      "name": "accordion-expand-all",
      "instances": [
        "#main-content > section.section.legal-container",
        "#legal > div.legal-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/trust-center/certifications": [
          "#legal > div.legal-wrapper"
        ],
        "https://www.cloud.com/trust-center/faqs": [
          "#legal"
        ],
        "https://www.cloud.com/trust-center/sub-processor-list-rss": [
          "#main-content > section.section.legal-container"
        ]
      }
    },
    {
      "name": "columns-panels",
      "instances": [
        "#main-content > section.section.media-content-cards-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/trust-center/product-security": [
          "#main-content > section.section.media-content-cards-container"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "tab-nav",
      "name": "navigation tabs",
      "selector": [
        "#main-content > section.section.navigation-tabs-container"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "title-banner",
      "name": "page title banner",
      "selector": [
        "#main-content > section.section.fragment-container"
      ],
      "style": "link-row, rule-below",
      "blocks": [
        "hero-page-title"
      ],
      "defaultContent": []
    },
    {
      "id": "title-banner-2",
      "name": "second banner",
      "selector": [
        "#main-content > section.section.fragment-container ~ section.fragment-container"
      ],
      "style": null,
      "blocks": [
        "hero-page-title"
      ],
      "defaultContent": []
    },
    {
      "id": "info-cta",
      "name": "call to action",
      "selector": [
        "#main-content > section.section.info-cta-container"
      ],
      "style": "blue",
      "blocks": [
        "columns-feature"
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
        "hero-page-title",
        "cards-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "para-space",
      "name": "intro text",
      "selector": [
        "#para-space"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "table",
      "name": "table",
      "selector": [
        "#table"
      ],
      "style": null,
      "blocks": [
        "table-data"
      ],
      "defaultContent": []
    },
    {
      "id": "legal",
      "name": "accordion",
      "selector": [
        "#legal",
        "#main-content > section.section.legal-container"
      ],
      "style": null,
      "blocks": [
        "accordion-expand-all"
      ],
      "defaultContent": []
    },
    {
      "id": "center",
      "name": "centred text",
      "selector": [
        "#main-content > section.section.fixed-width-center-aligned"
      ],
      "style": "narrow",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "center-2",
      "name": "second centred text",
      "selector": [
        "#main-content > section.section.fixed-width-center-aligned ~ section.fixed-width-center-aligned"
      ],
      "style": "narrow",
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
      "id": "icon-cards",
      "name": "icon cards",
      "selector": [
        "#main-content > section.section.icon-text-cards-container"
      ],
      "style": null,
      "blocks": [
        "hero-page-title",
        "cards-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "alert",
      "name": "notice strip",
      "selector": [
        "#main-content > section.section.alert-strip-container"
      ],
      "style": "blue-strip",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "table-container",
      "name": "data table",
      "selector": [
        "#main-content > section.section.table-container"
      ],
      "style": null,
      "blocks": [
        "table-data"
      ],
      "defaultContent": []
    },
    {
      "id": "cards-cta",
      "name": "resource cards",
      "selector": [
        "#main-content > section.section.cards-cta-container"
      ],
      "style": null,
      "blocks": [
        "hero-page-title",
        "cards-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "article-list",
      "name": "article list",
      "selector": [
        "#main-content > section.section.article-list-container"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "content",
      "name": "content",
      "selector": [
        "#main-content > section.section.custom-text-container:not(.feature-cards-container):not(.icon-text-cards-container):not(.cards-cta-container):not(.article-list-container)"
      ],
      "style": null,
      "blocks": [
        "hero-page-title"
      ],
      "defaultContent": []
    },
    {
      "id": "plain",
      "name": "plain section",
      "selector": [
        "#main-content > section.section[class=\"section\"]"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.cloud.com/fragments/tab-fragment": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/certifications": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/due-diligence-package": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/faqs": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/product-security": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/product-security/bug-bounty-program": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/product-security/hall-of-fame": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/product-security/security-advisories": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/resources": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/sub-processor-list-rss": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/support": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/support/crowdstrike-update": [
      "aside.dg-consent-banner.visible"
    ]
  }
};

const parsers = {
  'hero-page-title': heroPageTitleParser,
  'columns-feature': columnsFeatureParser,
  'cards-feature': cardsFeatureParser,
  'table-data': tableDataParser,
  'accordion-expand-all': accordionExpandAllParser,
  'columns-panels': columnsPanelsParser,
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
