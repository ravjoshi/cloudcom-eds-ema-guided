/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-photo-landing.js
  var import_photo_landing_exports = {};
  __export(import_photo_landing_exports, {
    default: () => import_photo_landing_default
  });

  // tools/importer/parsers/hero-page-title.js
  function parse(element, { document }) {
    const textParts = [];
    if (/^H[1-6]$/.test(element.tagName)) {
      if (element.textContent.trim()) textParts.push(element.cloneNode(true));
    } else {
      Array.from(element.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol")).forEach((el) => {
        const outer = el.parentElement && el.parentElement.closest("p, ul, ol, h1, h2, h3, h4, h5, h6");
        if (outer && element.contains(outer)) return;
        if (!el.textContent.trim()) return;
        const wrapLink = /^H[1-6]$/.test(el.tagName) && !el.querySelector("a") && el.parentElement && el.parentElement.closest("a");
        if (wrapLink && element.contains(wrapLink) && wrapLink.getAttribute("href")) {
          const a = document.createElement("a");
          a.setAttribute("href", wrapLink.getAttribute("href"));
          while (el.firstChild) a.appendChild(el.firstChild);
          el.appendChild(a);
        }
        textParts.push(el);
      });
    }
    const img = element.querySelector("picture img, img");
    const imageCell = document.createDocumentFragment();
    if (img) {
      imageCell.appendChild(document.createComment(" field:image "));
      img.removeAttribute("class");
      img.removeAttribute("style");
      imageCell.appendChild(img);
    }
    const clean = (el) => {
      [el, ...el.querySelectorAll("*")].forEach((n) => {
        n.removeAttribute("style");
        n.removeAttribute("class");
      });
      return el;
    };
    const textCell = document.createDocumentFragment();
    if (textParts.length) {
      textCell.appendChild(document.createComment(" field:text "));
      textParts.forEach((el) => textCell.appendChild(clean(el)));
    }
    const cells = [[imageCell], [textCell]];
    const name = img ? "hero-page-title (photo-banner)" : "hero-page-title";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-shortcuts.js
  function parse2(element, { document }) {
    const cells = [];
    Array.from(element.querySelectorAll(":scope > .icon-card-item")).forEach((item) => {
      const imageCell = document.createDocumentFragment();
      const textCell = document.createDocumentFragment();
      const img = item.querySelector(".icon-card-icon-wrapper img");
      if (img) {
        imageCell.appendChild(document.createComment(" field:image "));
        imageCell.appendChild(img.closest("picture") || img);
      }
      const textWrap = item.querySelector(".icon-card-text");
      if (textWrap) {
        const link = item.querySelector("a[href]");
        const parts = Array.from(textWrap.querySelectorAll(":scope > p, :scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6")).filter((p) => p.textContent.trim());
        if (!parts.length && textWrap.textContent.trim()) {
          const p = document.createElement("p");
          p.textContent = textWrap.textContent.trim();
          parts.push(p);
        }
        if (parts.length) {
          textCell.appendChild(document.createComment(" field:text "));
          parts.forEach((part) => {
            const p = document.createElement("p");
            let target = p;
            if (link && !part.querySelector("a[href]")) {
              const a = document.createElement("a");
              a.setAttribute("href", link.getAttribute("href"));
              p.appendChild(a);
              target = a;
            }
            Array.from(part.childNodes).forEach((n) => target.appendChild(n));
            textCell.appendChild(p);
          });
        }
      }
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-shortcuts", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-feature.js
  function parse3(element, { document }) {
    let variant = null;
    let items = Array.from(element.querySelectorAll("li.content-card-item"));
    if (!items.length) items = Array.from(element.querySelectorAll("article.feature-cards-card"));
    if (!items.length) items = Array.from(element.querySelectorAll(".user-card-item"));
    if (items.length) {
      variant = "large-two-tone-heading";
    } else {
      items = Array.from(element.querySelectorAll("article.icon-text-card"));
    }
    if (!items.length) items = Array.from(element.querySelectorAll("li.cards-cta-item"));
    const cells = [];
    items.forEach((item) => {
      const imageCell = document.createDocumentFragment();
      const textCell = document.createDocumentFragment();
      const icon = item.querySelector(".card-icon img, .icon-text-card-icon-wrapper img, .feature-cards-card-icon img, .user-card-item img");
      if (icon) {
        imageCell.appendChild(document.createComment(" field:image "));
        imageCell.appendChild(icon.closest("picture") || icon);
      }
      const parts = [];
      const meta = item.querySelector(".cards-cta-meta");
      if (meta && meta.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = meta.textContent.trim();
        parts.push(p);
      }
      const heading = item.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) {
        const h = document.createElement("h3");
        const link = heading.querySelector("a[href]");
        const lines = Array.from(heading.querySelectorAll(":scope > p"));
        if (link) {
          const a = document.createElement("a");
          a.setAttribute("href", link.getAttribute("href"));
          a.textContent = link.textContent.trim();
          h.appendChild(a);
        } else if (lines.length) {
          lines.forEach((p, i) => {
            if (i > 0) h.appendChild(document.createElement("br"));
            Array.from(p.childNodes).forEach((n) => {
              if (n.nodeType === 3) h.appendChild(document.createTextNode(n.textContent.replace(/\s+/g, " ").trim()));
              else h.appendChild(n);
            });
          });
        } else {
          h.textContent = heading.textContent.trim();
        }
        parts.push(h);
      }
      const desc = item.querySelector(".content-card-card-description, .icon-text-card-description, .feature-cards-card-subtitle, .user-card-description");
      if (desc) {
        Array.from(desc.children).forEach((child) => {
          if (child.textContent.trim()) parts.push(child);
        });
        const list = item.querySelector("ul.feature-cards-card-list");
        if (list && list.textContent.trim()) parts.push(list);
        const cta = item.querySelector("a.user-card-cta[href]");
        if (cta && cta.textContent.trim()) {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.setAttribute("href", cta.getAttribute("href"));
          a.textContent = cta.textContent.replace(/\s+/g, " ").trim();
          p.appendChild(a);
          parts.push(p);
        }
      } else if (item.matches("li.cards-cta-item")) {
        const cta = item.querySelector("a.cards-cta-link[href]");
        if (cta && cta.textContent.trim()) {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.setAttribute("href", cta.getAttribute("href"));
          const label = cta.getAttribute("aria-label");
          if (label) a.setAttribute("title", label);
          a.textContent = cta.textContent.replace(/\s+/g, " ").trim();
          p.appendChild(a);
          parts.push(p);
        }
      } else {
        const body = item.querySelector(".content-card-card-body, .icon-text-card-contents");
        if (body) {
          Array.from(body.querySelectorAll(":scope > p, :scope > ul, :scope > ol")).forEach((child) => {
            if (child.textContent.trim()) parts.push(child);
          });
        }
      }
      if (parts.length) {
        textCell.appendChild(document.createComment(" field:text "));
        parts.forEach((n) => textCell.appendChild(n));
      }
      cells.push([imageCell, textCell]);
    });
    const name = variant ? `cards-feature (${variant})` : "cards-feature";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/notice.js
  function parse4(element, { document }) {
    const imageCell = document.createDocumentFragment();
    const textCell = document.createDocumentFragment();
    const img = element.querySelector(".alert-strip-icon img");
    if (img) {
      const clean = document.createElement("img");
      clean.setAttribute("src", img.getAttribute("src"));
      clean.setAttribute("alt", img.getAttribute("alt") || "");
      imageCell.appendChild(document.createComment(" field:image "));
      imageCell.appendChild(clean);
      img.remove();
    }
    const textWrap = element.querySelector(".alert-strip-text") || element;
    const parts = Array.from(textWrap.querySelectorAll("p, ul, ol")).filter((el) => !(el.parentElement && el.parentElement.closest("p, ul, ol") && textWrap.contains(el.parentElement.closest("p, ul, ol")))).filter((el) => el.textContent.trim());
    if (parts.length) {
      textCell.appendChild(document.createComment(" field:text "));
      parts.forEach((p) => textCell.appendChild(p));
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "notice", cells: [[imageCell], [textCell]] });
    element.replaceWith(block);
  }

  // tools/importer/transformers/cloud-cleanup.js
  var CATALOG_CLEANUP_RULES = [];
  function pathOf(url) {
    if (!url) return null;
    try {
      const u = new URL(url, "https://www.cloud.com");
      let p = u.pathname.replace(/\/index\.html?$/, "").replace(/\.html?$/, "");
      if (p.length > 1) p = p.replace(/\/+$/, "");
      return p.toLowerCase() || "/";
    } catch (e) {
      return null;
    }
  }
  function currentPagePath(document, payload) {
    const candidates = [
      payload && payload.params && payload.params.originalURL,
      payload && payload.url
    ];
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) candidates.push(canonical.getAttribute("href"));
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) candidates.push(ogUrl.getAttribute("content"));
    for (const c of candidates) {
      if (!c) continue;
      const p = pathOf(c);
      if (p && !/^(about:|blob:)/.test(c)) {
        if (/localhost|127\.0\.0\.1/.test(c) && p === "/") continue;
        return p;
      }
    }
    return null;
  }
  function findPageEntry(map, pagePath) {
    if (!map || !pagePath) return null;
    const key = Object.keys(map).find((k) => pathOf(k) === pagePath);
    return key ? map[key] : null;
  }
  function removeSingleMatch(root, selector) {
    let matches;
    try {
      matches = root.querySelectorAll(selector);
    } catch (e) {
      return;
    }
    if (matches.length === 1) matches[0].remove();
  }
  function removeOutsideMain(document, selector) {
    let matches;
    try {
      matches = [...document.querySelectorAll(selector)];
    } catch (e) {
      return;
    }
    matches.filter((el) => !el.closest("main")).forEach((el) => el.remove());
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    if (hookName === "beforeTransform") {
      const pagePath = currentPagePath(document, payload);
      const template = payload && payload.template;
      const pageSelectors = findPageEntry(template && template.pageCleanup, pagePath) || [];
      pageSelectors.forEach((entry) => {
        const selector = typeof entry === "string" ? entry : entry && entry.selector;
        if (selector) removeSingleMatch(document, selector);
      });
      CATALOG_CLEANUP_RULES.forEach((rule) => {
        const exceptions = (rule.exceptions || []).map(pathOf);
        if (pagePath && exceptions.includes(pagePath)) return;
        const selectors = rule.selectors || (rule.selector ? [rule.selector] : []);
        selectors.forEach((s) => removeOutsideMain(document, s));
      });
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "header.header-wrapper.site-header",
        "header.site-header",
        "footer.footer-wrapper.site-footer",
        "footer.site-footer",
        "a.skip-to-main-content-link",
        "#consent_blackbar",
        "aside.dg-consent-banner",
        'iframe[name="__gppLocator"]',
        "script",
        "style",
        "noscript",
        "link",
        // mobile-only duplicate of the first quick link (the full list follows it)
        ".cta-links-mobile-toggle",
        ".navigation-tabs-mobile-toggle",
        // contents sidebar: the mobile open/close bar and its decorative chevrons
        ".page-toc-bar",
        ".page-toc-subtitle-icon"
      ]);
      element.querySelectorAll('a img[src*="/icons/"]').forEach((img) => {
        const link = img.closest("a");
        if (!link || !link.textContent.trim()) return;
        (img.closest("picture") || img).remove();
        const last = link.lastChild;
        if (last && last.nodeType === 3) last.textContent = last.textContent.replace(/[\s\u00a0]+$/, "");
        const next = link.nextSibling;
        if (next && next.nodeType === 3 && /^[\s\u00a0]*[A-Za-z0-9(]/.test(next.textContent)) {
          next.textContent = ` ${next.textContent.replace(/^[\s\u00a0]+/, "")}`;
        }
      });
      element.querySelectorAll('img[src*="/icons/external"]').forEach((img) => {
        (img.closest("picture") || img).remove();
      });
      element.querySelectorAll("[data-section-status], [data-block-status], [data-ta-type]").forEach((el) => {
        el.removeAttribute("data-section-status");
        el.removeAttribute("data-block-status");
        el.removeAttribute("data-ta-type");
      });
    }
  }

  // tools/importer/transformers/cloud-sections.js
  var ATTR = "data-excat-section-id";
  var FIRST_ATTR = "data-excat-section-first";
  function resolveSection(document, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      let el = null;
      try {
        el = document.querySelector(sel);
      } catch (e) {
        el = null;
      }
      if (el) return el;
    }
    return null;
  }
  function resolveAll(document, sections) {
    const resolved = [];
    sections.forEach((section) => {
      const el = resolveSection(document, section);
      if (el) resolved.push({ section, el });
    });
    resolved.sort((a, b) => {
      if (a.el === b.el) return 0;
      return a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1;
    });
    const kept = [];
    resolved.forEach((r) => {
      const clash = kept.some((k) => k.el === r.el || k.el.contains(r.el) || r.el.contains(k.el));
      if (!clash) kept.push(r);
    });
    return kept;
  }
  function transform2(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const sections = payload && payload.template && payload.template.sections || [];
    if (sections.length < 2) return;
    if (hookName === "beforeTransform") {
      const resolved = resolveAll(document, sections);
      for (let i = resolved.length - 1; i >= 0; i -= 1) {
        const { section, el } = resolved[i];
        const styled = !!section.style;
        if (i === 0 && !styled) continue;
        const hr = document.createElement("hr");
        if (styled) {
          hr.setAttribute(ATTR, section.id);
          el.setAttribute(ATTR, section.id);
        }
        if (i === 0) hr.setAttribute(FIRST_ATTR, "true");
        el.before(hr);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = document.querySelector(`hr[${ATTR}="${section.id}"]`);
        const sectionEl = document.querySelector(`[${ATTR}="${section.id}"]:not(hr)`);
        if (!marker && !sectionEl) continue;
        const meta = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        if (sectionEl) {
          sectionEl.after(meta);
        } else {
          let end = marker.nextElementSibling;
          while (end && end.tagName !== "HR") end = end.nextElementSibling;
          if (end) end.before(meta);
          else marker.parentElement.append(meta);
        }
        if (sectionEl) sectionEl.removeAttribute(ATTR);
        if (marker) marker.removeAttribute(ATTR);
      }
      document.querySelectorAll(`hr[${FIRST_ATTR}]`).forEach((hr) => hr.remove());
      document.querySelectorAll(`[${ATTR}]`).forEach((el) => el.removeAttribute(ATTR));
    }
  }

  // tools/importer/import-photo-landing.js
  var PAGE_TEMPLATE = {
    "name": "photo-landing",
    "urls": [
      "https://www.cloud.com/bridge"
    ],
    "description": "Landing page opening with a full-width photo, followed by side-by-side column sections and an alert strip",
    "blocks": [
      {
        "name": "hero-page-title",
        "instances": [
          "#main-content > section.section.bridge-banner-container",
          "#main-content > section.section.icon-card-container .icon-card-title-section"
        ],
        "pageInstances": {
          "https://www.cloud.com/bridge": [
            "#main-content > section.section.bg-gradient-light.bridge-banner-container",
            "#main-content > section.section.icon-card-container > div > div > div > div.icon-card-title-section"
          ]
        }
      },
      {
        "name": "cards-shortcuts",
        "instances": [
          "#main-content > section.section.icon-card-container .icon-card-grid"
        ],
        "pageInstances": {
          "https://www.cloud.com/bridge": [
            "#main-content > section.section.icon-card-container > div > div > div > div.icon-card-grid"
          ]
        }
      },
      {
        "name": "cards-feature",
        "instances": [
          "#main-content > section.section.user-cards-container"
        ],
        "pageInstances": {
          "https://www.cloud.com/bridge": [
            "#main-content > section.section.pt-2xl.py-3xl.user-cards-container"
          ]
        }
      },
      {
        "name": "notice",
        "instances": [
          "#main-content > section.section.alert-strip-container"
        ],
        "pageInstances": {
          "https://www.cloud.com/bridge": [
            "#main-content > section.section.alert-strip-container"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "banner",
        "name": "photo banner",
        "selector": [
          "#main-content > section.section.bridge-banner-container"
        ],
        "style": "navy-band",
        "blocks": [
          "hero-page-title"
        ],
        "defaultContent": []
      },
      {
        "id": "shortcuts",
        "name": "topic shortcuts",
        "selector": [
          "#main-content > section.section.icon-card-container"
        ],
        "style": null,
        "blocks": [
          "hero-page-title",
          "cards-shortcuts"
        ],
        "defaultContent": []
      },
      {
        "id": "audiences",
        "name": "audience panels",
        "selector": [
          "#main-content > section.section.user-cards-container"
        ],
        "style": null,
        "blocks": [
          "cards-feature"
        ],
        "defaultContent": []
      },
      {
        "id": "notice",
        "name": "notice strip",
        "selector": [
          "#main-content > section.section.alert-strip-container"
        ],
        "style": "blue-strip",
        "blocks": [
          "notice"
        ],
        "defaultContent": []
      }
    ],
    "pageCleanup": {
      "https://www.cloud.com/bridge": [
        "aside.dg-consent-banner.visible"
      ]
    }
  };
  var parsers = {
    "hero-page-title": parse,
    "cards-shortcuts": parse2,
    "cards-feature": parse3,
    "notice": parse4
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_photo_landing_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_photo_landing_exports);
})();
