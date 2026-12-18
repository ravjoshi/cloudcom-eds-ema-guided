/* eslint-disable */
/* global WebImporter */

/**
 * Section transformer for www.cloud.com.
 *
 * Each template section resolves to the first element matching its selector
 * list (tried in order). Resolved elements are processed in document order;
 * an element nested inside (or already claimed by) another resolved section
 * does not start a section of its own.
 *
 * beforeTransform: insert <hr> before every non-first section (parsers have
 *   not yet replaced the elements). Styled sections get a temporary marker;
 *   a styled first section gets a temporary marked <hr> that is removed later.
 * afterTransform: insert Section Metadata (style) at the end of each styled
 *   section, then drop markers and the first section's temporary <hr>.
 */

const ATTR = 'data-excat-section-id';
const FIRST_ATTR = 'data-excat-section-first';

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
    // eslint-disable-next-line no-bitwise
    return a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1;
  });
  const kept = [];
  resolved.forEach((r) => {
    const clash = kept.some((k) => k.el === r.el || k.el.contains(r.el) || r.el.contains(k.el));
    if (!clash) kept.push(r);
  });
  return kept;
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;
  const sections = (payload && payload.template && payload.template.sections) || [];
  if (sections.length < 2) return;

  if (hookName === 'beforeTransform') {
    const resolved = resolveAll(document, sections);
    for (let i = resolved.length - 1; i >= 0; i -= 1) {
      const { section, el } = resolved[i];
      const styled = !!section.style;
      if (i === 0 && !styled) continue;
      const hr = document.createElement('hr');
      if (styled) {
        hr.setAttribute(ATTR, section.id);
        el.setAttribute(ATTR, section.id);
      }
      if (i === 0) hr.setAttribute(FIRST_ATTR, 'true');
      el.before(hr);
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;
      const marker = document.querySelector(`hr[${ATTR}="${section.id}"]`);
      const sectionEl = document.querySelector(`[${ATTR}="${section.id}"]:not(hr)`);
      if (!marker && !sectionEl) continue;

      const meta = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });

      if (sectionEl) {
        sectionEl.after(meta);
      } else {
        // Section element was replaced: content runs from the marker to the next <hr>.
        let end = marker.nextElementSibling;
        while (end && end.tagName !== 'HR') end = end.nextElementSibling;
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
