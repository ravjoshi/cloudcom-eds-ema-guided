/* eslint-disable */
var CustomImportScript = (() => {
  // tools/importer/import-hub-page.bundle.js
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
    var import_hub_page_exports = {};
    __export(import_hub_page_exports, {
      default: () => import_hub_page_default
    });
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
    function cleanAlt(img) {
      const alt = img.getAttribute("alt");
      if (alt) img.setAttribute("alt", alt.replace(/&amp;#39;|&#39;/g, "'").replace(/\s+/g, " ").trim());
      return img;
    }
    function ctaParagraph(document, a) {
      const link = document.createElement("a");
      link.setAttribute("href", a.getAttribute("href"));
      if (a.getAttribute("title")) link.setAttribute("title", a.getAttribute("title"));
      link.textContent = a.textContent.trim().replace(/\s+/g, " ");
      const strong = document.createElement("strong");
      strong.appendChild(link);
      const p = document.createElement("p");
      p.appendChild(strong);
      return p;
    }
    function buildTextCell(document, panel) {
      const cell = document.createElement("div");
      const date = panel.querySelector("time, .card-date");
      if (date && date.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = date.textContent.trim();
        cell.appendChild(p);
      }
      const heading = panel.querySelector("h1, h2, h3, h4");
      if (heading) {
        const h = document.createElement(heading.tagName.toLowerCase());
        h.innerHTML = heading.innerHTML;
        cell.appendChild(h);
      }
      const body = panel.querySelector(".info-cta-body, .cards-slider-description");
      if (body) {
        Array.from(body.children).forEach((child) => {
          if (child.textContent.trim()) cell.appendChild(child);
        });
      }
      panel.querySelectorAll(".info-cta-action a[href], .cards-slider-cta-wrapper a[href]").forEach((a) => {
        cell.appendChild(ctaParagraph(document, a));
      });
      return cell;
    }
    function parse2(element, { document }) {
      const cells = [];
      let variant = null;
      const slides = Array.from(element.querySelectorAll("li.cards-slider-card"));
      if (slides.length) {
        variant = "image-left";
        slides.forEach((slide) => {
          const body = slide.querySelector(".cards-slider-card-body") || slide;
          const img = slide.querySelector(".cards-slider-card-image img");
          cells.push([buildTextCell(document, body), img ? cleanAlt(img) : ""]);
        });
      } else {
        const cta = element.querySelector(".info-cta") || element;
        const isBlue = cta.classList.contains("info-cta-variant-blue") || !!element.querySelector(".info-cta-variant-blue");
        const isReverse = cta.classList.contains("layout-reverse") || cta.classList.contains("info-cta-layout-reverse");
        if (!isBlue) variant = "light-blue";
        const textPanel = element.querySelector(".info-cta-text") || element;
        const img = element.querySelector(".info-cta-media img");
        const textCell = buildTextCell(document, textPanel);
        const imgCell = img ? cleanAlt(img) : "";
        cells.push(isReverse && variant === "light-blue" ? [imgCell, textCell] : [textCell, imgCell]);
      }
      const name = variant ? `columns-feature (${variant})` : "columns-feature";
      const block = WebImporter.Blocks.createBlock(document, { name, cells });
      element.replaceWith(block);
    }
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
    function parse4(element, { document }) {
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
    function pageSlug(document, params) {
      try {
        const url = new URL(params && params.originalURL || document.URL || document.location && document.location.href || "");
        const parts = url.pathname.replace(/\.html?$/, "").split("/").filter(Boolean);
        return parts.join("-") || "index";
      } catch (e) {
        return "page";
      }
    }
    function slugify(text, fallback) {
      const s = (text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      return s || fallback;
    }
    function tablesToBlocks(document, holder) {
      Array.from(holder.querySelectorAll("table")).forEach((table) => {
        if (table.parentElement && table.parentElement.closest("table")) return;
        const rows = Array.from(table.querySelectorAll("tr")).filter((tr) => tr.closest("table") === table);
        const cellsOf = (tr) => Array.from(tr.children).filter((c) => c.matches("th, td"));
        const width = Math.min(10, Math.max(1, ...rows.map((tr) => cellsOf(tr).length)));
        const cells = [];
        rows.forEach((tr) => {
          const src = cellsOf(tr);
          if (!src.some((c) => c.textContent.trim() || c.classList.contains("check-cell"))) return;
          const row = [];
          for (let c = 0; c < width; c += 1) {
            const frag = document.createDocumentFragment();
            const cell = src[c];
            if (cell && (cell.textContent.trim() || cell.classList.contains("check-cell") || cell.querySelector("img"))) {
              frag.appendChild(document.createComment(` field:column${c + 1}text `));
              if (!cell.textContent.trim() && cell.classList.contains("check-cell")) frag.appendChild(document.createTextNode("Y"));
              else frag.append(...cell.childNodes);
            }
            row.push(frag);
          }
          cells.push(row);
        });
        const target = table.closest(".table-wrapper") || table;
        target.replaceWith(WebImporter.Blocks.createBlock(document, { name: "table-data", cells }));
      });
    }
    function parse5(element, { document, params }) {
      if (element.tagName === "ARTICLE") {
        const inner = element.querySelector(".accordion-wrapper, .legal-wrapper");
        if (inner) element = inner;
      }
      const fragments = params && params.fragments || null;
      const items = Array.from(element.querySelectorAll("li.accordion-item, li.legal-item"));
      const cells = [];
      items.forEach((item, idx) => {
        const titleEl = item.querySelector(".legal-title, .accordion-trigger, h2, h3");
        const title = titleEl ? titleEl.textContent.trim().replace(/\s+/g, " ") : "";
        let panel = item.querySelector(".legal-content, .accordion-panel");
        while (panel && panel.children.length === 1 && panel.firstElementChild.tagName === "DIV" && ![...panel.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
          panel = panel.firstElementChild;
        }
        const summaryCell = document.createDocumentFragment();
        if (title) {
          summaryCell.appendChild(document.createComment(" field:summary "));
          summaryCell.appendChild(document.createTextNode(title));
        }
        panel == null ? void 0 : panel.querySelectorAll("p.legal-description").forEach((p) => {
          if (p.querySelector("strong, b")) return;
          const strong = document.createElement("strong");
          strong.append(...p.childNodes);
          p.append(strong);
        });
        const bodyCell = document.createDocumentFragment();
        if (panel && panel.textContent.trim()) {
          const needsFragment = fragments && panel.querySelector("table, [data-block-name]");
          bodyCell.appendChild(document.createComment(" field:text "));
          if (needsFragment) {
            const path = `/fragments/${pageSlug(document, params)}/accordion/${slugify(title, `item-${idx + 1}`)}`;
            const holder = document.createElement("div");
            holder.append(...panel.childNodes);
            tablesToBlocks(document, holder);
            fragments.push({ element: holder, path });
            const link = document.createElement("a");
            link.setAttribute("href", path);
            link.textContent = path;
            const p = document.createElement("p");
            p.appendChild(link);
            bodyCell.appendChild(p);
          } else {
            bodyCell.append(...panel.childNodes);
          }
        }
        cells.push([summaryCell, bodyCell]);
      });
      const isDark = element.matches(".dark, .theme-dark") || !!element.querySelector(".legal.dark, .accordion-dark, .theme-dark, .legal.left-aligned-full-width");
      const name = isDark ? "accordion-expand-all (dark)" : "accordion-expand-all";
      const block = WebImporter.Blocks.createBlock(document, { name, cells });
      element.replaceWith(block);
    }
    function imgSrcKey(img) {
      const src = img.getAttribute("src") || "";
      return src.split("?")[0];
    }
    function cleanAlt2(img) {
      if (!img) return img;
      const alt = img.getAttribute("alt");
      if (!alt) return img;
      const fixed = alt.replace(/&amp;/g, "&").replace(/&#34;|&quot;/g, '"').replace(/&#39;/g, "'").replace(/^\s*alt\s*=\s*"?/i, "").replace(/^"|"\s*$/g, "").replace(/\s+/g, " ").trim();
      img.setAttribute("alt", fixed);
      return img;
    }
    function parse6(element, { document }) {
      const desktopImg = element.querySelector(".media-content-panel-background-desktop img, .media-content-cards-background-desktop img") || element.querySelector(".media-content-panel-background img, .media-content-cards-background img");
      const mobileImgRaw = element.querySelector(".media-content-panel-background-mobile img, .media-content-cards-background-mobile img");
      const mobileImg = mobileImgRaw && desktopImg && imgSrcKey(mobileImgRaw) !== imgSrcKey(desktopImg) ? mobileImgRaw : null;
      const panelHeading = element.querySelector(".media-content-panel-inner > h2, .media-content-panel-heading");
      const variant = panelHeading ? "photo-banner-panel-heading" : "photo-banner-separate-cards";
      cleanAlt2(desktopImg);
      cleanAlt2(mobileImg);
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
    var PAGE_TEMPLATE = {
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
          "style": "centered",
          "blocks": [],
          "defaultContent": []
        },
        {
          "id": "center-2",
          "name": "second centred text",
          "selector": [
            "#main-content > section.section.fixed-width-center-aligned ~ section.fixed-width-center-aligned"
          ],
          "style": "centered",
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
          "style": "centered",
          "blocks": [
            "hero-page-title"
          ],
          "defaultContent": []
        },
        {
          "id": "plain",
          "name": "plain section",
          "selector": [
            '#main-content > section.section[class="section"]'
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
    var parsers = {
      "hero-page-title": parse,
      "columns-feature": parse2,
      "cards-feature": parse3,
      "table-data": parse4,
      "accordion-expand-all": parse5,
      "columns-panels": parse6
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
    var import_hub_page_default = {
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
    return __toCommonJS(import_hub_page_exports);
  })();
})();
