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

  // tools/importer/import-table-fragment.js
  var import_table_fragment_exports = {};
  __export(import_table_fragment_exports, {
    default: () => import_table_fragment_default
  });

  // tools/importer/parsers/table-data.js
  var MAX_COLS = 10;
  function cellContent(document, srcCell, colIndex) {
    const frag = document.createDocumentFragment();
    const nodes = [];
    if (srcCell) {
      if (srcCell.classList.contains("check-cell") && !srcCell.textContent.trim()) {
        nodes.push(document.createTextNode("Y"));
      } else if (srcCell.textContent.trim() || srcCell.querySelector("img, picture")) {
        Array.from(srcCell.childNodes).forEach((n) => {
          if (n.nodeType === 3) {
            if (!n.textContent.trim()) return;
            const p = document.createElement("p");
            p.textContent = n.textContent.trim();
            nodes.push(p);
          } else if (n.nodeType === 1) {
            nodes.push(n);
          }
        });
      }
    }
    if (nodes.length) {
      frag.appendChild(document.createComment(` field:column${colIndex + 1}text `));
      nodes.forEach((n) => frag.appendChild(n));
    }
    return frag;
  }
  function parse(element, { document }) {
    const table = element.matches("table") ? element : element.querySelector("table");
    const cells = [];
    if (table) {
      const rows = Array.from(table.querySelectorAll("tr")).filter(
        (tr) => tr.closest("table") === table
      );
      const cellsOf = (tr) => Array.from(tr.children).filter((c) => c.matches("th, td"));
      const width = Math.min(MAX_COLS, Math.max(1, ...rows.map((tr) => cellsOf(tr).length)));
      rows.forEach((tr) => {
        const srcCells = cellsOf(tr);
        if (!srcCells.some((c) => c.textContent.trim() || c.classList.contains("check-cell"))) return;
        const row = [];
        for (let c = 0; c < width; c += 1) {
          row.push(cellContent(document, srcCells[c], c));
        }
        cells.push(row);
      });
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "table-data", cells });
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

  // tools/importer/import-table-fragment.js
  var PAGE_TEMPLATE = {
    "name": "table-fragment",
    "urls": [
      "https://www.cloud.com/fragments/table-fragments/arctera-sub-processors-table",
      "https://www.cloud.com/fragments/table-fragments/citrix-cloud-government-sub-processors-table",
      "https://www.cloud.com/fragments/table-fragments/citrix-cloud-government-support-services-sub-processors",
      "https://www.cloud.com/fragments/table-fragments/citrix-cloud-sub-processors-table",
      "https://www.cloud.com/fragments/table-fragments/citrix-daas-sub-processors-table",
      "https://www.cloud.com/fragments/table-fragments/citrix-sub-processors-used-for-providing-support-services",
      "https://www.cloud.com/fragments/table-fragments/cloud-software-group-affiliates-by-country-table",
      "https://www.cloud.com/fragments/table-fragments/enterprise-vault-sub-processors-table",
      "https://www.cloud.com/fragments/table-fragments/tibco-platform-subprocessors-table",
      "https://www.cloud.com/fragments/table-fragments/tibco-sub-processors-used-for-providing-support-services-table"
    ],
    "description": "Fragment page holding a single wide multi-column data table",
    "blocks": [
      {
        "name": "table-data",
        "instances": [
          "#main-content > section.section.table-container > div.table-wrapper"
        ],
        "pageInstances": {
          "https://www.cloud.com/fragments/table-fragments/arctera-sub-processors-table": [
            "#main-content"
          ],
          "https://www.cloud.com/fragments/table-fragments/citrix-cloud-government-sub-processors-table": [
            "#main-content"
          ],
          "https://www.cloud.com/fragments/table-fragments/citrix-cloud-government-support-services-sub-processors": [
            "#main-content"
          ],
          "https://www.cloud.com/fragments/table-fragments/citrix-cloud-sub-processors-table": [
            "#main-content"
          ],
          "https://www.cloud.com/fragments/table-fragments/citrix-daas-sub-processors-table": [
            "#main-content"
          ],
          "https://www.cloud.com/fragments/table-fragments/citrix-sub-processors-used-for-providing-support-services": [
            "#main-content"
          ],
          "https://www.cloud.com/fragments/table-fragments/cloud-software-group-affiliates-by-country-table": [
            "#main-content"
          ],
          "https://www.cloud.com/fragments/table-fragments/enterprise-vault-sub-processors-table": [
            "#main-content"
          ],
          "https://www.cloud.com/fragments/table-fragments/tibco-platform-subprocessors-table": [
            "#main-content"
          ],
          "https://www.cloud.com/fragments/table-fragments/tibco-sub-processors-used-for-providing-support-services-table": [
            "#main-content"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "table",
        "name": "data table",
        "selector": [
          "#main-content > section.section.table-container"
        ],
        "style": null,
        "blocks": [
          "table-data"
        ],
        "defaultContent": []
      }
    ],
    "pageCleanup": {
      "https://www.cloud.com/fragments/table-fragments/arctera-sub-processors-table": [
        "aside.dg-consent-banner.visible"
      ],
      "https://www.cloud.com/fragments/table-fragments/citrix-cloud-government-sub-processors-table": [
        "aside.dg-consent-banner.visible"
      ],
      "https://www.cloud.com/fragments/table-fragments/citrix-cloud-government-support-services-sub-processors": [
        "aside.dg-consent-banner.visible"
      ],
      "https://www.cloud.com/fragments/table-fragments/citrix-cloud-sub-processors-table": [
        "aside.dg-consent-banner.visible"
      ],
      "https://www.cloud.com/fragments/table-fragments/citrix-daas-sub-processors-table": [
        "aside.dg-consent-banner.visible"
      ],
      "https://www.cloud.com/fragments/table-fragments/citrix-sub-processors-used-for-providing-support-services": [
        "aside.dg-consent-banner.visible"
      ],
      "https://www.cloud.com/fragments/table-fragments/cloud-software-group-affiliates-by-country-table": [
        "aside.dg-consent-banner.visible"
      ],
      "https://www.cloud.com/fragments/table-fragments/enterprise-vault-sub-processors-table": [
        "aside.dg-consent-banner.visible"
      ],
      "https://www.cloud.com/fragments/table-fragments/tibco-platform-subprocessors-table": [
        "aside.dg-consent-banner.visible"
      ],
      "https://www.cloud.com/fragments/table-fragments/tibco-sub-processors-used-for-providing-support-services-table": [
        "aside.dg-consent-banner.visible"
      ]
    }
  };
  var parsers = {
    "table-data": parse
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
  var import_table_fragment_default = {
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
  return __toCommonJS(import_table_fragment_exports);
})();
