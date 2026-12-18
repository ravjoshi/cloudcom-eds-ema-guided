/* eslint-disable */
/* global WebImporter */

/**
 * Parser for table-data.
 * Sources:
 *  - https://www.cloud.com/trust-center/product-security/hall-of-fame
 *    (section.table-container > div.table-wrapper)
 *  - https://www.cloud.com/trust-center/certifications (#table > div.table-wrapper, x3)
 * Block: one row per table row (table-data-row model, column1text..column10text);
 * every row has the same number of cells. The first row is the header row when the
 * source has <thead>/<th> cells (the block renders row 1 as the header).
 * Repeating unit is <tr> for both header (th cells) and body (td cells) rows.
 * Certification "check-cell" cells are empty on the source (checkmark drawn by CSS);
 * they are carried as a visible check mark so the content survives authoring.
 */
const MAX_COLS = 10;

function cellContent(document, srcCell, colIndex) {
  const frag = document.createDocumentFragment();
  const nodes = [];
  if (srcCell) {
    if (srcCell.classList.contains('check-cell') && !srcCell.textContent.trim()) {
      // Source authoring convention (cloud.com table.js): "Y" marks a checked cell;
      // the table-data decorator renders y/yes/x/✓ cells as a CSS checkmark.
      nodes.push(document.createTextNode('Y'));
    } else if (srcCell.textContent.trim() || srcCell.querySelector('img, picture')) {
      Array.from(srcCell.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) return;
          const p = document.createElement('p');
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

export default function parse(element, { document }) {
  const table = element.matches('table') ? element : element.querySelector('table');
  const cells = [];

  if (table) {
    const rows = Array.from(table.querySelectorAll('tr')).filter(
      (tr) => tr.closest('table') === table,
    );
    const cellsOf = (tr) => Array.from(tr.children).filter((c) => c.matches('th, td'));
    const width = Math.min(MAX_COLS, Math.max(1, ...rows.map((tr) => cellsOf(tr).length)));

    rows.forEach((tr) => {
      const srcCells = cellsOf(tr);
      if (!srcCells.some((c) => c.textContent.trim() || c.classList.contains('check-cell'))) return;
      const row = [];
      for (let c = 0; c < width; c += 1) {
        row.push(cellContent(document, srcCells[c], c));
      }
      cells.push(row);
    });
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'table-data', cells });
  element.replaceWith(block);
}
