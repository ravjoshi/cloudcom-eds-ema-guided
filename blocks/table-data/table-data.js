/*
 * Table Data
 * Bordered data table. First row is the header row.
 * Columns that are empty in every row (unused UE column fields) are dropped.
 */
import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  // a row is either authored cells, or (UE) one cell per column field
  const width = Math.max(...rows.map((r) => r.children.length));
  const used = [];
  for (let c = 0; c < width; c += 1) {
    used[c] = rows.some((r) => {
      const cell = r.children[c];
      return cell && (cell.textContent.trim() !== '' || cell.querySelector('img, picture'));
    });
  }
  let lastUsed = used.lastIndexOf(true);
  if (lastUsed < 0) lastUsed = width - 1;

  const header = !block.classList.contains('no-header');
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');

  rows.forEach((row, i) => {
    const tr = document.createElement('tr');
    moveInstrumentation(row, tr);
    const isHead = i === 0 && header;
    [...row.children].slice(0, lastUsed + 1).forEach((cell) => {
      const td = document.createElement(isHead ? 'th' : 'td');
      if (isHead) td.setAttribute('scope', 'col');
      moveInstrumentation(cell, td);
      const mark = cell.textContent.trim().toLowerCase();
      if (!isHead && ['y', 'yes', 'x', '✓'].includes(mark) && !cell.querySelector('img, a')) {
        // checkmark cell (authored as "Y"), drawn by CSS
        td.classList.add('check-cell');
        const label = document.createElement('span');
        label.className = 'table-data-check-label';
        label.textContent = 'Yes';
        td.append(label);
      } else {
        td.append(...cell.childNodes);
      }
      tr.append(td);
    });
    if (isHead) thead.append(tr);
    else tbody.append(tr);
  });

  if (thead.children.length) table.append(thead);
  table.append(tbody);

  const scroller = document.createElement('div');
  scroller.className = 'table-data-scroller';
  scroller.setAttribute('tabindex', '0');
  scroller.setAttribute('role', 'region');
  scroller.setAttribute('aria-label', 'Data table');
  scroller.append(table);
  block.replaceChildren(scroller);
}
