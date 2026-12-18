/* eslint-disable */
/* global WebImporter */

import heroPageTitleParser from './parsers/hero-page-title.js';
import cardsFeatureParser from './parsers/cards-feature.js';
import columnsFeatureParser from './parsers/columns-feature.js';
import timelineParser from './parsers/timeline.js';
import tabsAudienceParser from './parsers/tabs-audience.js';
import cardsProfileParser from './parsers/cards-profile.js';
import officeMapParser from './parsers/office-map.js';
import cardsBrandParser from './parsers/cards-brand.js';
import accordionExpandAllParser from './parsers/accordion-expand-all.js';
import cardsArticleParser from './parsers/cards-article.js';
import columnsPanelsParser from './parsers/columns-panels.js';
import cloudCleanupTransformer from './transformers/cloud-cleanup.js';
import cloudSectionsTransformer from './transformers/cloud-sections.js';

const PAGE_TEMPLATE = {
  "name": "landing-page",
  "urls": [
    "https://www.cloud.com/about-us",
    "https://www.cloud.com/blogs",
    "https://www.cloud.com/contact-us",
    "https://www.cloud.com/fragments/explore-more-fragment",
    "https://www.cloud.com/legal",
    "https://www.cloud.com/machine-translation-disclaimer",
    "https://www.cloud.com/news",
    "https://www.cloud.com/news/press-releases",
    "https://www.cloud.com/our-businesses",
    "https://www.cloud.com/privacy/unsubscribe"
  ],
  "description": "Landing page opening with a centered heading, followed by stacked marketing sections such as columns, card grids and carousels",
  "blocks": [
    {
      "name": "hero-page-title",
      "instances": [
        "#main-content > section.section.content-card-container .content-card-title",
        "#main-content > section.section.geo-location-container .custom-text-wrapper .custom-text-heading",
        "#main-content > section.section.stacked-list-container > div.custom-text-wrapper",
        "#main-content > section.section.pt-sm.custom-text-container .custom-text-heading",
        "#main-content > section.section.image-card-container > div.custom-text-wrapper .custom-text-heading"
      ],
      "pageInstances": {
        "https://www.cloud.com/about-us": [
          "#main-content > section:nth-child(1) > div > div > div > div.custom-text-heading",
          "#main-content > section.section.pt-0.content-card-container > div > div > div > div.content-card-title",
          "#main-content > section.section.pt-2xl.custom-text-container.image-card-container > div:nth-child(1) > div > div > div.custom-text-heading",
          "#main-content > section.section.pt-2xl.custom-text-container.image-card-container > div:nth-child(2)",
          "#main-content > section.section.pt-2xl.custom-text-container.image-card-container > div:nth-child(4)"
        ],
        "https://www.cloud.com/contact-us": [
          "#main-content > section.section.shadow-blue-light.pb-3xl.geo-location-container.custom-text-container > div > div.custom-text-wrapper > div > div > div.custom-text-heading"
        ],
        "https://www.cloud.com/news": [
          "#main-content > section.section.custom-text-container.stacked-list-container > div.custom-text-wrapper"
        ],
        "https://www.cloud.com/privacy/unsubscribe": [
          "#main-content > section.section.pt-sm.custom-text-container > div > div > div > div.custom-text-heading"
        ]
      }
    },
    {
      "name": "cards-feature",
      "instances": [
        "#main-content > section.section.content-card-container ul",
        "#main-content > section.section.icon-text-cards-container > div.icon-text-cards-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/about-us": [
          "#main-content > section.section.pt-0.content-card-container > div > div > ul"
        ],
        "https://www.cloud.com/fragments/explore-more-fragment": [
          "#main-content > section > div.icon-text-cards-wrapper"
        ]
      }
    },
    {
      "name": "columns-feature",
      "instances": [
        "#main-content > section.section.info-cta-container",
        "#main-content > section.section.cards-slider-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/about-us": [
          "#main-content > section.section.info-cta-container"
        ],
        "https://www.cloud.com/blogs": [
          "#main-content > section.section.cards-slider-container"
        ],
        "https://www.cloud.com/contact-us": [
          "#main-content > section:nth-child(4)",
          "#main-content > section:nth-child(5)"
        ],
        "https://www.cloud.com/news": [
          "#main-content > section.section.cards-slider-container"
        ],
        "https://www.cloud.com/our-businesses": [
          "#main-content > section.section.info-cta-container"
        ]
      }
    },
    {
      "name": "timeline",
      "instances": [
        "#main-content > section.section.milestone-cards-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/about-us": [
          "#main-content > section.section.py-xl.milestone-cards-container"
        ]
      }
    },
    {
      "name": "tabs-audience",
      "instances": [
        "#main-content > section.section.tabs-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/about-us": [
          "#main-content > section.section.tabs-container"
        ]
      }
    },
    {
      "name": "cards-profile",
      "instances": [],
      "pageInstances": {
        "https://www.cloud.com/about-us": [
          "#main-content > section.section.pt-2xl.custom-text-container.image-card-container > div:nth-child(3)",
          "#main-content > section.section.pt-2xl.custom-text-container.image-card-container > div:nth-child(5)"
        ]
      }
    },
    {
      "name": "office-map",
      "instances": [
        "#main-content > section.section.geo-location-container div.geo-location-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/contact-us": [
          "#main-content > section.section.shadow-blue-light.pb-3xl.geo-location-container.custom-text-container > div > div.geo-location-wrapper"
        ]
      }
    },
    {
      "name": "cards-brand",
      "instances": [
        "#main-content > section.section.entity-cards-container",
        "#main-content > section.section.stacked-list-container > div.stacked-list-wrapper",
        "#main-content > section.section.stacked-cards-container:not(.custom-text-container)",
        "#main-content > section.section.stacked-cards-container.custom-text-container > div.stacked-cards-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/contact-us": [
          "#main-content > section.section.pb-3xl.entity-cards-container"
        ],
        "https://www.cloud.com/news": [
          "#main-content > section.section.custom-text-container.stacked-list-container > div.stacked-list-wrapper"
        ],
        "https://www.cloud.com/our-businesses": [
          "#main-content > section.section.pt-xl.stacked-cards-container"
        ],
        "https://www.cloud.com/privacy/unsubscribe": [
          "#main-content > section.section.pb-2xl.stacked-cards-container.custom-text-container > div.stacked-cards-wrapper"
        ]
      }
    },
    {
      "name": "accordion-expand-all",
      "instances": [
        "#main-content > section.section.legal-container"
      ],
      "pageInstances": {
        "https://www.cloud.com/legal": [
          "#main-content > section.section.pt-0.legal-container"
        ]
      }
    },
    {
      "name": "cards-article",
      "instances": [
        "#main-content > section.section.listing-cards-container",
        "#main-content > section.section.blog-list-container > div.blog-list-wrapper"
      ],
      "pageInstances": {
        "https://www.cloud.com/news": [
          "#main-content > section.section.listing-cards-container"
        ],
        "https://www.cloud.com/news/press-releases": [
          "#main-content > section > div.blog-list-wrapper"
        ]
      }
    },
    {
      "name": "columns-panels",
      "instances": [
        "#main-content > section.section.media-content-panel-container > div > div"
      ],
      "pageInstances": {
        "https://www.cloud.com/our-businesses": [
          "#main-content > section.section.pt-lg.media-content-panel-container > div > div"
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
      "blocks": [
        "hero-page-title"
      ],
      "defaultContent": []
    },
    {
      "id": "intro-continued",
      "name": "intro continued",
      "selector": [
        "#main-content > section.section.pt-0.py-0.custom-text-container"
      ],
      "style": "light-gradient",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "content-cards",
      "name": "content cards",
      "selector": [
        "#main-content > section.section.content-card-container"
      ],
      "style": null,
      "blocks": [
        "hero-page-title",
        "cards-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "info-cta-blue",
      "name": "blue call to action",
      "selector": [
        "#main-content > section.section.info-cta-container:not(.pb-3xl)"
      ],
      "style": "blue",
      "blocks": [
        "columns-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "info-cta",
      "name": "call to action",
      "selector": [
        "#main-content > section.section.pb-3xl.info-cta-container"
      ],
      "style": null,
      "blocks": [
        "columns-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "info-cta-second",
      "name": "second call to action",
      "selector": [
        "#main-content > section.section.info-cta-container + section.info-cta-container"
      ],
      "style": null,
      "blocks": [
        "columns-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "milestones",
      "name": "milestones",
      "selector": [
        "#main-content > section.section.milestone-cards-container"
      ],
      "style": null,
      "blocks": [
        "timeline"
      ],
      "defaultContent": []
    },
    {
      "id": "tabs",
      "name": "audience tabs",
      "selector": [
        "#main-content > section.section.tabs-container"
      ],
      "style": null,
      "blocks": [
        "tabs-audience"
      ],
      "defaultContent": []
    },
    {
      "id": "profiles",
      "name": "leadership profiles",
      "selector": [
        "#main-content > section.section.image-card-container"
      ],
      "style": null,
      "blocks": [
        "hero-page-title",
        "cards-profile"
      ],
      "defaultContent": []
    },
    {
      "id": "cards-slider",
      "name": "featured story",
      "selector": [
        "#main-content > section.section.cards-slider-container"
      ],
      "style": null,
      "blocks": [
        "columns-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "offices",
      "name": "office locations",
      "selector": [
        "#main-content > section.section.geo-location-container"
      ],
      "style": null,
      "blocks": [
        "hero-page-title",
        "office-map"
      ],
      "defaultContent": []
    },
    {
      "id": "brands",
      "name": "brand cards",
      "selector": [
        "#main-content > section.section.entity-cards-container",
        "#main-content > section.section.stacked-cards-container"
      ],
      "style": null,
      "blocks": [
        "cards-brand"
      ],
      "defaultContent": []
    },
    {
      "id": "explore-more",
      "name": "explore more cards",
      "selector": [
        "#main-content > section.section.icon-text-cards-container"
      ],
      "style": "light-gradient",
      "blocks": [
        "cards-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "legal-list",
      "name": "legal documents",
      "selector": [
        "#main-content > section.section.legal-container"
      ],
      "style": null,
      "blocks": [
        "accordion-expand-all"
      ],
      "defaultContent": []
    },
    {
      "id": "news-listing",
      "name": "news listing",
      "selector": [
        "#main-content > section.section.listing-cards-container"
      ],
      "style": null,
      "blocks": [
        "cards-article"
      ],
      "defaultContent": []
    },
    {
      "id": "brand-directory",
      "name": "brand directory",
      "selector": [
        "#main-content > section.section.stacked-list-container"
      ],
      "style": null,
      "blocks": [
        "hero-page-title",
        "cards-brand"
      ],
      "defaultContent": []
    },
    {
      "id": "press-list",
      "name": "press releases list",
      "selector": [
        "#main-content > section.section.blog-list-container"
      ],
      "style": "light-gradient",
      "blocks": [
        "cards-article"
      ],
      "defaultContent": []
    },
    {
      "id": "capabilities",
      "name": "capabilities panel",
      "selector": [
        "#main-content > section.section.media-content-panel-container"
      ],
      "style": null,
      "blocks": [
        "columns-panels"
      ],
      "defaultContent": []
    },
    {
      "id": "content",
      "name": "content section",
      "selector": [
        "#main-content > section.section.cards-slider-container + section.custom-text-container",
        "#main-content > section.section.custom-text-container + section.custom-text-container"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "plain",
      "name": "plain section",
      "selector": [
        "#main-content > section.section[class=\"section\"]"
      ],
      "style": null,
      "blocks": [
        "columns-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "section-heading",
      "name": "section heading",
      "selector": [
        "#main-content > section.section > div.custom-text-wrapper"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "section-body",
      "name": "section body",
      "selector": [
        "#main-content > section.section > div.default-content-wrapper",
        "#main-content > section.section > div.icon-text-cards-wrapper",
        "#main-content > section.section > div.blog-list-wrapper"
      ],
      "style": null,
      "blocks": [
        "cards-feature",
        "cards-article"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.cloud.com/about-us": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/blogs": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/contact-us": [
      "div.gm-style > div:nth-child(3)",
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/fragments/explore-more-fragment": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/legal": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/machine-translation-disclaimer": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/news": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/news/press-releases": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/our-businesses": [
      "aside.dg-consent-banner.visible"
    ],
    "https://www.cloud.com/privacy/unsubscribe": [
      "aside.dg-consent-banner.visible"
    ]
  }
};

const parsers = {
  'hero-page-title': heroPageTitleParser,
  'cards-feature': cardsFeatureParser,
  'columns-feature': columnsFeatureParser,
  'timeline': timelineParser,
  'tabs-audience': tabsAudienceParser,
  'cards-profile': cardsProfileParser,
  'office-map': officeMapParser,
  'cards-brand': cardsBrandParser,
  'accordion-expand-all': accordionExpandAllParser,
  'cards-article': cardsArticleParser,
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
