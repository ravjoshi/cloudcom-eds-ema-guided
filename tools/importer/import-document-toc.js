/* eslint-disable */
/* global WebImporter */

import pageTocParser from './parsers/page-toc.js';
import heroPageTitleParser from './parsers/hero-page-title.js';
import tableDataParser from './parsers/table-data.js';
import accordionExpandAllParser from './parsers/accordion-expand-all.js';
import cardsFeatureParser from './parsers/cards-feature.js';
import columnsFeatureParser from './parsers/columns-feature.js';
import cloudCleanupTransformer from './transformers/cloud-cleanup.js';
import cloudSectionsTransformer from './transformers/cloud-sections.js';

const PAGE_TEMPLATE = {
  "name": "document-toc",
  "urls": [
    "https://www.cloud.com/legal/business-conduct-reporting-privacy-policy",
    "https://www.cloud.com/legal/community-terms-of-use",
    "https://www.cloud.com/legal/event-terms-and-conditions",
    "https://www.cloud.com/legal/governance",
    "https://www.cloud.com/legal/public-country-by-country-reporting-eu",
    "https://www.cloud.com/privacy",
    "https://www.cloud.com/privacy/candidate",
    "https://www.cloud.com/privacy/do-not-sell-my-information",
    "https://www.cloud.com/privacy/do-not-sell-my-information/candidate",
    "https://www.cloud.com/terms-of-use",
    "https://www.cloud.com/trust-center/agreements",
    "https://www.cloud.com/trust-center/product-documentation",
    "https://www.cloud.com/trust-center/product-security/disclosure-policy",
    "https://www.cloud.com/trust-center/product-security/vulnerability-response",
    "https://www.cloud.com/trust-center/services-security-exhibit",
    "https://www.cloud.com/legal/european-digital-service-act",
    "https://www.cloud.com/trust-center/cloud-software-group-data-processing-agreement",
    "https://www.cloud.com/trust-center/fips",
    "https://www.cloud.com/trust-center/section-508",
    "https://www.cloud.com/trust-center/security-assurance",
    "https://www.cloud.com/trust-center/common-criteria",
    "https://www.cloud.com/trust-center/privacy"
  ],
  "description": "Legal and Trust Center document with a left table-of-contents sidebar beside the body text, optionally opening with a title banner",
  "blocks": [
    {
      "name": "page-toc",
      "instances": [
        "#main-content > section.section.page-toc-container > aside.page-toc-wrapper"
      ]
    },
    {
      "name": "hero-page-title",
      "instances": [
        "#main-content > section.section.fragment-container:first-child header",
        "#main-content > section.section.page-toc-container article > div.custom-text-wrapper .custom-text-heading"
      ],
      "pageInstances": {
        "https://www.cloud.com/legal/governance": [
          "#main-content > section.section.pt-lg.custom-text-container > div > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/privacy": [
          "#main-content > section.section.page-toc-container.accordion-container.custom-text-container.page-with-toc-layout > article > div.custom-text-wrapper > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/trust-center/agreements": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/product-documentation": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/product-security/disclosure-policy": [
          "#main-content > section:nth-child(1) > div > div > div > div > header",
          "#main-content > section:nth-child(3) > div > div > div.custom-text-wrapper > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/trust-center/product-security/vulnerability-response": [
          "#main-content > section:nth-child(1) > div > div > div > div > header",
          "#main-content > section:nth-child(3) > div > div > div.custom-text-wrapper > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/trust-center/services-security-exhibit": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/cloud-software-group-data-processing-agreement": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/fips": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/security-assurance": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ],
        "https://www.cloud.com/trust-center/common-criteria": [
          "#main-content > section > article > div.content-text-wrapper"
        ],
        "https://www.cloud.com/trust-center/privacy": [
          "#main-content > section.section.fragment-container > div > div > div > div > header"
        ]
      }
    },
    {
      "name": "table-data",
      "instances": [
        "#main-content > section.section.page-toc-container article > div.table-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/legal/public-country-by-country-reporting-eu": [
          "#main-content > section.section.page-toc-container.table-container.page-with-toc-layout > article > div.table-wrapper"
        ],
        "https://www.cloud.com/privacy/candidate": [
          "#main-content > section.section.page-toc-container.table-container.page-with-toc-layout > article > div.table-wrapper"
        ]
      }
    },
    {
      "name": "accordion-expand-all",
      "instances": [
        "#main-content > section.section.page-toc-container article > div.accordion-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/privacy": [
          "#main-content > section.section.page-toc-container.accordion-container.custom-text-container.page-with-toc-layout > article > div.accordion-wrapper"
        ],
        "https://www.cloud.com/trust-center/product-documentation": [
          "#main-content > section.section.page-toc-container.accordion-container.page-with-toc-layout > article > div.accordion-wrapper"
        ],
        "https://www.cloud.com/trust-center/services-security-exhibit": [
          "#main-content > section.section.page-toc-container.accordion-container.page-with-toc-layout > article > div.accordion-wrapper"
        ],
        "https://www.cloud.com/trust-center/cloud-software-group-data-processing-agreement": [
          "#main-content > section.section.pt-3xl.page-toc-container.accordion-container.page-with-toc-layout > article"
        ],
        "https://www.cloud.com/trust-center/section-508": [
          "#main-content > section.section.pt-3xl.page-toc-container.custom-text-container.accordion-container.page-with-toc-layout > article"
        ]
      }
    },
    {
      "name": "cards-feature",
      "instances": [
        "#main-content > section.section.page-toc-container article > div.feature-cards-wrapper",
        "#main-content > section.section div.icon-text-cards-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/trust-center/product-security/disclosure-policy": [
          "#main-content > section:nth-child(3) > div > div > div.icon-text-cards-wrapper"
        ],
        "https://www.cloud.com/trust-center/product-security/vulnerability-response": [
          "#main-content > section.section.page-toc-container.content-text-container.feature-cards-container.page-with-toc-layout > article > div.feature-cards-wrapper",
          "#main-content > section:nth-child(3) > div > div > div.icon-text-cards-wrapper"
        ]
      }
    },
    {
      "name": "columns-feature",
      "instances": [
        "#main-content > section.section.info-cta-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/trust-center/section-508": [
          "#main-content > section.section.pb-3xl.info-cta-container"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "banner",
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
      "id": "banner-2",
      "name": "embedded fragment",
      "selector": [
        "#main-content > section.section.fragment-container ~ section.fragment-container"
      ],
      "style": null,
      "blocks": [
        "cards-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "intro",
      "name": "page intro",
      "selector": [
        "#main-content > section.section.custom-text-container:first-child:not(.page-toc-container)"
      ],
      "style": "light-gradient",
      "blocks": [
        "hero-page-title"
      ],
      "defaultContent": []
    },
    {
      "id": "intro-2",
      "name": "intro text",
      "selector": [
        "#main-content > section.section.custom-text-container:not(:first-child):not(.page-toc-container)"
      ],
      "style": null,
      "blocks": [
        "hero-page-title"
      ],
      "defaultContent": []
    },
    {
      "id": "document",
      "name": "document with contents sidebar",
      "selector": [
        "#main-content > section.section.page-toc-container"
      ],
      "style": "with-toc",
      "blocks": [
        "page-toc",
        "hero-page-title",
        "table-data",
        "accordion-expand-all",
        "cards-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "document-2",
      "name": "second document part",
      "selector": [
        "#main-content > section.section.page-toc-container ~ section.page-toc-container"
      ],
      "style": "with-toc",
      "blocks": [
        "page-toc",
        "table-data",
        "accordion-expand-all",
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
      "id": "info-cta",
      "name": "call to action",
      "selector": [
        "#main-content > section.section.info-cta-container"
      ],
      "style": null,
      "blocks": [
        "columns-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "cards",
      "name": "icon cards",
      "selector": [
        "#main-content > section.section.icon-text-cards-container"
      ],
      "style": null,
      "blocks": [
        "cards-feature"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.cloud.com/legal/business-conduct-reporting-privacy-policy": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/legal/community-terms-of-use": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/legal/event-terms-and-conditions": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/legal/governance": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/legal/public-country-by-country-reporting-eu": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/privacy": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/privacy/candidate": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/privacy/do-not-sell-my-information": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/privacy/do-not-sell-my-information/candidate": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/terms-of-use": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/agreements": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/product-documentation": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/product-security/disclosure-policy": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/product-security/vulnerability-response": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/services-security-exhibit": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/legal/european-digital-service-act": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/cloud-software-group-data-processing-agreement": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/fips": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/section-508": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/security-assurance": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/common-criteria": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/trust-center/privacy": [
      "aside.dg-consent-banner.visible"
    ]
  }
};

const parsers = {
  'page-toc': pageTocParser,
  'hero-page-title': heroPageTitleParser,
  'table-data': tableDataParser,
  'accordion-expand-all': accordionExpandAllParser,
  'cards-feature': cardsFeatureParser,
  'columns-feature': columnsFeatureParser,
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
