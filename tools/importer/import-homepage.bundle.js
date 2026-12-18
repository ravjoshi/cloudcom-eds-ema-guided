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

  // tools/importer/import-homepage.js
  var import_homepage_exports = {};
  __export(import_homepage_exports, {
    default: () => import_homepage_default
  });

  // tools/importer/parsers/columns-panels.js
  function imgSrcKey(img) {
    const src = img.getAttribute("src") || "";
    return src.split("?")[0];
  }
  function cleanAlt(img) {
    if (!img) return img;
    const alt = img.getAttribute("alt");
    if (!alt) return img;
    const fixed = alt.replace(/&amp;/g, "&").replace(/&#34;|&quot;/g, '"').replace(/&#39;/g, "'").replace(/^\s*alt\s*=\s*"?/i, "").replace(/^"|"\s*$/g, "").replace(/\s+/g, " ").trim();
    img.setAttribute("alt", fixed);
    return img;
  }
  function parse(element, { document }) {
    const desktopImg = element.querySelector(".media-content-panel-background-desktop img, .media-content-cards-background-desktop img") || element.querySelector(".media-content-panel-background img, .media-content-cards-background img");
    const mobileImgRaw = element.querySelector(".media-content-panel-background-mobile img, .media-content-cards-background-mobile img");
    const mobileImg = mobileImgRaw && desktopImg && imgSrcKey(mobileImgRaw) !== imgSrcKey(desktopImg) ? mobileImgRaw : null;
    const panelHeading = element.querySelector(".media-content-panel-inner > h2, .media-content-panel-heading");
    const variant = panelHeading ? "photo-banner-panel-heading" : "photo-banner-separate-cards";
    cleanAlt(desktopImg);
    cleanAlt(mobileImg);
    const rows = [];
    const bannerRow = [];
    if (desktopImg) bannerRow.push(desktopImg.closest("picture") || desktopImg);
    if (mobileImg) bannerRow.push(mobileImg.closest("picture") || mobileImg);
    if (panelHeading) {
      const h = document.createElement("h2");
      h.textContent = panelHeading.textContent.trim();
      bannerRow.push(h);
    }
    if (bannerRow.length) rows.push(bannerRow);
    let cards = Array.from(element.querySelectorAll("article.media-content-panel-card"));
    if (!cards.length) cards = Array.from(element.querySelectorAll("li.media-content-cards-card > article"));
    const panelRow = cards.map((card) => {
      const cell = document.createElement("div");
      Array.from(card.children).forEach((part) => {
        if (part.matches("ul.media-content-panel-industries, ul.icon-grid-list")) {
          const ul = document.createElement("ul");
          part.querySelectorAll(":scope > li").forEach((li) => {
            const item = document.createElement("li");
            const icon = li.querySelector("img");
            const label = li.querySelector(".media-content-panel-industry-label");
            if (icon) item.appendChild(icon);
            const text = (label || li).textContent.trim().replace(/\s+/g, " ");
            if (text) item.appendChild(document.createTextNode(text));
            ul.appendChild(item);
          });
          cell.appendChild(ul);
          return;
        }
        Array.from(part.children).forEach((child) => {
          if (child.textContent.trim() || child.querySelector("img")) cell.appendChild(child);
        });
        if (!part.children.length && part.textContent.trim()) {
          const p = document.createElement("p");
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
      while (padded.length < width) padded.push("");
      return padded;
    });
    const block = WebImporter.Blocks.createBlock(document, { name: `columns-panels (${variant})`, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-cards.js
  function buildHeading(document, heading) {
    const level = /^H[1-6]$/.test(heading.tagName) ? heading.tagName.toLowerCase() : "h3";
    const h = document.createElement(level);
    const blocks = Array.from(heading.children).filter((c) => /^(P|DIV)$/.test(c.tagName));
    const sources = blocks.length ? blocks : [heading];
    sources.forEach((src, i) => {
      if (i > 0) h.appendChild(document.createElement("br"));
      Array.from(src.childNodes).forEach((n) => {
        if (n.nodeType === 1 && /^(P|DIV)$/.test(n.tagName)) {
          h.append(...Array.from(n.childNodes));
        } else {
          h.appendChild(n);
        }
      });
    });
    return h;
  }
  function parse2(element, { document }) {
    let cards = Array.from(element.querySelectorAll(".info-carousel-card"));
    if (!cards.length) cards = Array.from(element.querySelectorAll(".carousel-slide"));
    let hasImages = false;
    const cells = [];
    cards.forEach((card) => {
      const imageCell = document.createDocumentFragment();
      const media = card.querySelector(".cards-carousel-image");
      const img = media ? media.querySelector("picture img, img") : card.querySelector("picture img, img");
      if (img) {
        hasImages = true;
        imageCell.appendChild(document.createComment(" field:media_image "));
        imageCell.appendChild(img);
      }
      const parts = [];
      const newsTitle = card.querySelector(".cards-carousel-text");
      if (newsTitle) {
        const date = card.querySelector(".cards-carousel-chip-text");
        if (date && date.textContent.trim()) {
          const p = document.createElement("p");
          p.textContent = date.textContent.trim();
          parts.push(p);
        }
        if (newsTitle.textContent.trim()) {
          const h = document.createElement("h3");
          h.textContent = newsTitle.textContent.trim();
          parts.push(h);
        }
        const cta = card.querySelector("a.cards-carousel-cta, .card-footer a[href]");
        if (cta) {
          const a = document.createElement("a");
          a.href = cta.getAttribute("href");
          a.textContent = cta.textContent.replace(/\s+/g, " ").trim() || "Read full article";
          const strong = document.createElement("strong");
          strong.appendChild(a);
          const p = document.createElement("p");
          p.appendChild(strong);
          parts.push(p);
        }
        const contentCell2 = document.createDocumentFragment();
        if (parts.length) {
          contentCell2.appendChild(document.createComment(" field:content_text "));
          parts.forEach((n) => contentCell2.appendChild(n));
        }
        cells.push([imageCell, contentCell2]);
        return;
      }
      const heading = card.querySelector(".info-carousel-card-title, h1, h2, h3, h4, h5, h6");
      if (heading && heading.textContent.trim()) parts.push(buildHeading(document, heading));
      const desc = card.querySelector(".info-carousel-card-description");
      if (desc) {
        Array.from(desc.children).forEach((child) => {
          if (child.textContent.trim()) parts.push(child);
        });
        if (!desc.children.length && desc.textContent.trim()) {
          const p = document.createElement("p");
          p.textContent = desc.textContent.trim();
          parts.push(p);
        }
      } else {
        Array.from(card.querySelectorAll("p, ul, ol")).forEach((el) => {
          if (heading && heading.contains(el)) return;
          const outer = el.parentElement && el.parentElement.closest("p, ul, ol");
          if (outer && card.contains(outer)) return;
          if (el.textContent.trim()) parts.push(el);
        });
      }
      const contentCell = document.createDocumentFragment();
      if (parts.length) {
        contentCell.appendChild(document.createComment(" field:content_text "));
        parts.forEach((n) => contentCell.appendChild(n));
      }
      cells.push([imageCell, contentCell]);
    });
    const name = hasImages ? "carousel-cards" : "carousel-cards (outlined)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-page-title.js
  function parse3(element, { document }) {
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

  // tools/importer/parsers/cards-feature.js
  function parse4(element, { document }) {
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

  // tools/importer/import-homepage.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "columns-panels": parse,
    "carousel-cards": parse2,
    "hero-page-title": parse3,
    "cards-feature": parse4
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
  var import_homepage_default = {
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
  return __toCommonJS(import_homepage_exports);
})();
