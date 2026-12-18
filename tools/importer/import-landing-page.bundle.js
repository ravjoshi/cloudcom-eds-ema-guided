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

  // tools/importer/import-landing-page.js
  var import_landing_page_exports = {};
  __export(import_landing_page_exports, {
    default: () => import_landing_page_default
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

  // tools/importer/parsers/cards-feature.js
  function parse2(element, { document }) {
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

  // tools/importer/parsers/columns-feature.js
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
  function parse3(element, { document }) {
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

  // tools/importer/parsers/timeline.js
  function parse4(element, { document }) {
    const items = Array.from(element.querySelectorAll("li.milestone-cards-item, li.timeline-event")).filter((el, i, arr) => arr.indexOf(el) === i);
    const cells = [];
    items.forEach((item) => {
      const yearEl = item.querySelector("time.milestone-cards-year, time");
      const year = yearEl ? yearEl.textContent.trim() : "";
      const dateCell = document.createDocumentFragment();
      if (year) {
        dateCell.appendChild(document.createComment(" field:date "));
        dateCell.appendChild(document.createTextNode(year));
      }
      const parts = [];
      const month = item.querySelector(".milestone-cards-month");
      if (month && month.textContent.trim()) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = month.textContent.trim();
        p.appendChild(strong);
        parts.push(p);
      }
      const text = item.querySelector(".milestone-cards-text");
      if (text) {
        const paras = Array.from(text.querySelectorAll("p")).map((p) => p.textContent.trim()).filter(Boolean);
        if (paras.length) {
          const p = document.createElement("p");
          p.textContent = paras.join(" ");
          parts.push(p);
        } else if (text.textContent.trim()) {
          const p = document.createElement("p");
          p.textContent = text.textContent.trim();
          parts.push(p);
        }
      }
      const textCell = document.createDocumentFragment();
      if (parts.length) {
        textCell.appendChild(document.createComment(" field:text "));
        parts.forEach((n) => textCell.appendChild(n));
      }
      cells.push([dateCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "timeline", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-audience.js
  function pageSlug(document) {
    try {
      const url = new URL(document.URL || document.location && document.location.href || "");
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
  function buildCarousel(document, slider) {
    const cards = Array.from(slider.querySelectorAll(".tabs-card"));
    const rows = cards.map((card) => {
      const content = document.createDocumentFragment();
      const kids = Array.from(card.children).filter((c) => c.textContent.trim());
      if (kids.length) {
        content.appendChild(document.createComment(" field:content_text "));
        kids.forEach((k) => content.appendChild(k));
      }
      return ["", content];
    });
    return WebImporter.Blocks.createBlock(document, { name: "carousel-cards (outlined)", cells: rows });
  }
  function buildPanelContent(document, panel) {
    const holder = document.createElement("div");
    const inner = panel.querySelector(".tabs-panel-inner > div") || panel.querySelector(".tabs-panel-inner") || panel;
    Array.from(inner.children).forEach((child) => {
      if (child.matches(".tabs-cards")) {
        holder.appendChild(buildCarousel(document, child));
        return;
      }
      if (child.matches(".tabs-cta")) {
        child.querySelectorAll("a[href]").forEach((a) => {
          const p = document.createElement("p");
          const strong = document.createElement("strong");
          const link = document.createElement("a");
          link.setAttribute("href", a.getAttribute("href"));
          if (a.getAttribute("title")) link.setAttribute("title", a.getAttribute("title"));
          link.textContent = a.textContent.trim();
          strong.appendChild(link);
          p.appendChild(strong);
          holder.appendChild(p);
        });
        return;
      }
      if (child.textContent.trim() || child.querySelector("img")) holder.appendChild(child);
    });
    return holder;
  }
  function parse5(element, { document, params }) {
    const fragments = params && params.fragments || null;
    const buttons = Array.from(element.querySelectorAll('[role="tab"], .tabs-tab')).filter((el, i, arr) => arr.indexOf(el) === i);
    const panels = Array.from(element.querySelectorAll('.tabs-panel, [role="tabpanel"]')).filter((el, i, arr) => arr.indexOf(el) === i);
    const slugBase = pageSlug(document);
    const cells = [];
    panels.forEach((panel, idx) => {
      const labelledBy = panel.getAttribute("aria-labelledby");
      const button = labelledBy && buttons.find((b) => b.id === labelledBy) || buttons[idx];
      const title = button ? button.textContent.trim().replace(/\s+/g, " ") : `Tab ${idx + 1}`;
      const titleCell = document.createDocumentFragment();
      titleCell.appendChild(document.createComment(" field:title "));
      titleCell.appendChild(document.createTextNode(title));
      const contentCell = document.createDocumentFragment();
      const content = buildPanelContent(document, panel);
      if (content.textContent.trim()) {
        contentCell.appendChild(document.createComment(" field:content_richtext "));
        if (fragments) {
          const slug = panel.getAttribute("data-tab-slug") || slugify(title, `tab-${idx + 1}`);
          const path = `/fragments/${slugBase}/audience-tabs/${slug}`;
          fragments.push({ element: content, path });
          const p = document.createElement("p");
          const link = document.createElement("a");
          link.setAttribute("href", path);
          link.textContent = path;
          p.appendChild(link);
          contentCell.appendChild(p);
        } else {
          contentCell.append(...content.childNodes);
        }
      }
      cells.push([titleCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-audience", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-profile.js
  function parse6(element, { document }) {
    const items = Array.from(element.querySelectorAll("article.profile-card, article.image-card__item")).filter((el, i, arr) => arr.indexOf(el) === i);
    const cells = [];
    items.forEach((item) => {
      const imageCell = document.createDocumentFragment();
      const textCell = document.createDocumentFragment();
      const img = item.querySelector(".image-card__media img");
      const nameEl = item.querySelector(".image-card__name, h2");
      const roleEl = item.querySelector(".image-card__role, h3");
      const bioBtn = item.querySelector(".image-card__read-bio");
      if (img) {
        const name = nameEl ? nameEl.textContent.trim() : "";
        const role = roleEl ? roleEl.textContent.trim() : "";
        if (name) img.setAttribute("alt", role ? `${name}, ${role}` : name);
        imageCell.appendChild(document.createComment(" field:image "));
        imageCell.appendChild(img);
      }
      const parts = [];
      if (nameEl && nameEl.textContent.trim()) {
        const h = document.createElement("h3");
        h.textContent = nameEl.textContent.trim();
        parts.push(h);
      }
      if (roleEl && roleEl.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = roleEl.textContent.trim().replace(/\s+/g, " ");
        parts.push(p);
      }
      if (bioBtn && bioBtn.textContent.trim()) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", "#");
        a.textContent = bioBtn.textContent.trim();
        p.appendChild(a);
        parts.push(p);
      }
      if (parts.length) {
        textCell.appendChild(document.createComment(" field:text "));
        parts.forEach((n) => textCell.appendChild(n));
      }
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-profile", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/office-map.js
  function parse7(element, { document }) {
    const cells = [];
    const mapLink = element.querySelector('.geo-map-wrapper a[href*="google."][href*="/maps"]:not([href*="maps/@"]):not([title*="Report"])');
    const linkCell = document.createDocumentFragment();
    if (mapLink && /[?&]q=|\/place\//.test(mapLink.getAttribute("href") || "")) {
      linkCell.appendChild(document.createComment(" field:link "));
      const a = document.createElement("a");
      a.setAttribute("href", mapLink.getAttribute("href"));
      a.textContent = mapLink.getAttribute("href");
      linkCell.appendChild(a);
    }
    cells.push([linkCell]);
    const offices = Array.from(element.querySelectorAll(".geo-cards > .geo-card, .geo-card")).filter((el, i, arr) => arr.indexOf(el) === i);
    offices.forEach((office) => {
      const imageCell = document.createDocumentFragment();
      const photo = office.querySelector('img:not([src*="/icons/"])');
      if (photo) {
        imageCell.appendChild(document.createComment(" field:image "));
        imageCell.appendChild(photo);
      }
      const parts = [];
      const label = office.querySelector(".geo-card-pill-label");
      if (label && label.textContent.trim()) {
        const p = document.createElement("p");
        const em = document.createElement("em");
        em.textContent = label.textContent.trim();
        p.appendChild(em);
        parts.push(p);
      }
      const title = office.querySelector(".geo-card-title, h3, h4");
      if (title) {
        const h = document.createElement("h3");
        const city = title.querySelector(".geo-card-city");
        const state = title.querySelector(".geo-card-state");
        if (city && state) {
          h.appendChild(document.createTextNode(city.textContent.trim()));
          h.appendChild(document.createElement("br"));
          h.appendChild(document.createTextNode(state.textContent.trim()));
        } else {
          h.textContent = title.textContent.trim().replace(/\s+/g, " ");
        }
        parts.push(h);
      }
      const address = office.querySelector("address, .geo-card-address");
      if (address) {
        address.innerHTML.split(/<br\s*\/?>/i).forEach((line) => {
          const tmp = document.createElement("div");
          tmp.innerHTML = line;
          const text = tmp.textContent.trim().replace(/\s+/g, " ");
          if (text) {
            const p = document.createElement("p");
            p.textContent = text;
            parts.push(p);
          }
        });
      }
      office.querySelectorAll(".geo-card-phone a[href], .geo-card-body a[href]").forEach((a) => {
        if (parts.some((n) => n.contains && n.contains(a))) return;
        const p = document.createElement("p");
        const link = document.createElement("a");
        link.setAttribute("href", a.getAttribute("href"));
        link.textContent = a.textContent.trim();
        p.appendChild(link);
        parts.push(p);
      });
      const textCell = document.createDocumentFragment();
      if (parts.length) {
        textCell.appendChild(document.createComment(" field:text "));
        parts.forEach((n) => textCell.appendChild(n));
      }
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "office-map", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-brand.js
  function linkFrom(document, a, text) {
    const link = document.createElement("a");
    link.setAttribute("href", a.getAttribute("href"));
    link.textContent = (text || a.textContent).trim().replace(/\s+/g, " ");
    return link;
  }
  function parse8(element, { document }) {
    let variant = null;
    let items = Array.from(element.querySelectorAll("article.entity-card"));
    if (!items.length) {
      items = Array.from(element.querySelectorAll("li.stacked-list-item"));
      if (items.length) variant = "list-rows-boxed";
    }
    if (!items.length) {
      items = Array.from(element.querySelectorAll("article.stacked-card"));
      if (items.length) variant = "list-rows";
    }
    const cells = [];
    items.forEach((item) => {
      const imageCell = document.createDocumentFragment();
      const textCell = document.createDocumentFragment();
      let logo = item.querySelector(".entity-card-logo img, a.stacked-list-logo img, .stacked-card-logo img");
      if (!logo) {
        const leftImgs = item.querySelectorAll(".stacked-list-left img, .business-brand img");
        if (leftImgs.length) logo = leftImgs[leftImgs.length - 1];
      }
      if (!logo) {
        console.warn(`[cards-brand] no logo found in item: ${item.innerHTML.slice(0, 300)}`);
      }
      if (logo) {
        imageCell.appendChild(document.createComment(" field:image "));
        imageCell.appendChild(logo);
      }
      const parts = [];
      const heading = item.querySelector("h2, h3, h4");
      if (heading) {
        const h = document.createElement("h3");
        h.textContent = heading.textContent.trim();
        parts.push(h);
      }
      item.querySelectorAll(".entity-card-description, .card-description").forEach((desc) => {
        const p = document.createElement("p");
        const descLink = desc.querySelector("a[href]");
        if (descLink && desc.textContent.trim() === descLink.textContent.trim()) {
          p.appendChild(linkFrom(document, descLink));
        } else {
          p.textContent = desc.textContent.trim();
        }
        if (p.textContent.trim()) parts.push(p);
      });
      item.querySelectorAll("li.contact-item").forEach((li) => {
        const a = li.querySelector("a[href]");
        const label = li.querySelector(".link-label");
        const p = document.createElement("p");
        if (label && label.textContent.trim()) {
          p.appendChild(document.createTextNode(`${label.textContent.trim().replace(/\s+/g, " ")} `));
        }
        if (a) p.appendChild(linkFrom(document, a));
        if (p.textContent.trim()) parts.push(p);
      });
      item.querySelectorAll("a.stacked-list-link, a.stacked-card-link").forEach((a) => {
        const label = a.querySelector(".stacked-list-link-text, .stacked-card-link-text");
        const p = document.createElement("p");
        p.appendChild(linkFrom(document, a, label ? label.textContent : a.textContent));
        if (p.textContent.trim()) parts.push(p);
      });
      if (parts.length) {
        textCell.appendChild(document.createComment(" field:text "));
        parts.forEach((n) => textCell.appendChild(n));
      }
      cells.push([imageCell, textCell]);
    });
    const cta = element.querySelector(".stacked-list-cta-wrapper a[href]");
    let ctaPara = null;
    if (cta) {
      const label = cta.querySelector(".stacked-list-cta-text");
      ctaPara = document.createElement("p");
      const strong = document.createElement("strong");
      strong.appendChild(linkFrom(document, cta, label ? label.textContent : cta.textContent));
      ctaPara.appendChild(strong);
    }
    const name = variant ? `cards-brand (${variant})` : "cards-brand";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
    if (ctaPara) block.after(ctaPara);
  }

  // tools/importer/parsers/accordion-expand-all.js
  function pageSlug2(document, params) {
    try {
      const url = new URL(params && params.originalURL || document.URL || document.location && document.location.href || "");
      const parts = url.pathname.replace(/\.html?$/, "").split("/").filter(Boolean);
      return parts.join("-") || "index";
    } catch (e) {
      return "page";
    }
  }
  function slugify2(text, fallback) {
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
  function parse9(element, { document, params }) {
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
          const path = `/fragments/${pageSlug2(document, params)}/accordion/${slugify2(title, `item-${idx + 1}`)}`;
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

  // tools/importer/parsers/cards-article.js
  function parse10(element, { document }) {
    const isList = !!element.querySelector("li.blog-list-item") && !element.querySelector("article.listing-card-item");
    const items = isList ? Array.from(element.querySelectorAll("li.blog-list-item")) : Array.from(element.querySelectorAll("article.listing-card-item"));
    const cells = [];
    items.forEach((item) => {
      const imageCell = document.createDocumentFragment();
      const textCell = document.createDocumentFragment();
      if (!isList) {
        const img = item.querySelector(".listing-card-image img");
        if (img) {
          imageCell.appendChild(document.createComment(" field:image "));
          imageCell.appendChild(img);
        }
      }
      const dateEl = item.querySelector("time, .listing-card-chip-text, .blog-list-date");
      const titleEl = item.querySelector(".listing-card-text, .blog-list-title");
      const titleText = titleEl ? titleEl.textContent.trim().replace(/\s+/g, " ") : "";
      const cta = item.querySelector("a.listing-card-cta");
      const titleHref = titleEl && titleEl.tagName === "A" ? titleEl.getAttribute("href") : null;
      const parts = [];
      if (dateEl && dateEl.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = dateEl.textContent.trim();
        parts.push(p);
      }
      if (titleText) {
        const h = document.createElement("h3");
        const href = titleHref || cta && cta.getAttribute("href");
        if (href) {
          const a = document.createElement("a");
          a.setAttribute("href", href);
          a.textContent = titleText;
          h.appendChild(a);
        } else {
          h.textContent = titleText;
        }
        parts.push(h);
      }
      if (cta) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        const a = document.createElement("a");
        a.setAttribute("href", cta.getAttribute("href"));
        const label = cta.querySelector(".listing-card-cta-text");
        a.textContent = (label ? label.textContent : cta.textContent).trim() || "Read more";
        strong.appendChild(a);
        p.appendChild(strong);
        parts.push(p);
      }
      if (parts.length) {
        textCell.appendChild(document.createComment(" field:text "));
        parts.forEach((n) => textCell.appendChild(n));
      }
      cells.push([imageCell, textCell]);
    });
    const name = isList ? "cards-article (list)" : "cards-article";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-panels.js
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
  function parse11(element, { document }) {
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

  // tools/importer/import-landing-page.js
  var PAGE_TEMPLATE = {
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
          '#main-content > section.section[class="section"]'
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
  var parsers = {
    "hero-page-title": parse,
    "cards-feature": parse2,
    "columns-feature": parse3,
    "timeline": parse4,
    "tabs-audience": parse5,
    "cards-profile": parse6,
    "office-map": parse7,
    "cards-brand": parse8,
    "accordion-expand-all": parse9,
    "cards-article": parse10,
    "columns-panels": parse11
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
  var import_landing_page_default = {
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
  return __toCommonJS(import_landing_page_exports);
})();
