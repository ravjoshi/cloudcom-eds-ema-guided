/*
 * Columns Panels
 * Two (or more) outlined panels side by side, optionally over a photo banner.
 *
 * Rows:
 * - optional banner row: a cell holding only a picture (the photo banner); any other
 *   non-empty cell in that row is the panel heading (e.g. "Comprehensive capabilities")
 * - panel rows: one panel per cell (heading, text, lists, CTA)
 *
 * Options:
 * - `photo-banner-separate-cards`: separate white cards overlapping the bottom of the photo
 * - `photo-banner-panel-heading`: one heading panel overlapping the photo, holding the panels
 */
export default function decorate(block) {
  const rows = [...block.children];
  const banner = document.createElement('div');
  banner.className = 'columns-panels-banner';
  const heading = document.createElement('div');
  heading.className = 'columns-panels-heading';
  const panels = document.createElement('div');
  panels.className = 'columns-panels-panels';

  rows.forEach((row) => {
    const cells = [...row.children];
    const pictureCells = cells.filter((c) => c.querySelector('picture') && c.textContent.trim() === '');
    if (pictureCells.length && !banner.querySelector('picture')) {
      if (pictureCells.length > 1) {
        // first picture cell: desktop banner; second: mobile banner
        banner.classList.add('columns-panels-banner-responsive');
        pictureCells.slice(0, 2).forEach((c, i) => {
          const wrap = document.createElement('div');
          wrap.className = i === 0 ? 'columns-panels-banner-desktop' : 'columns-panels-banner-mobile';
          wrap.append(...c.childNodes);
          banner.append(wrap);
        });
      } else {
        banner.append(...pictureCells[0].childNodes);
      }
      cells.filter((c) => !pictureCells.includes(c) && c.textContent.trim() !== '')
        .forEach((c) => heading.append(...c.childNodes));
      row.remove();
      return;
    }
    cells.forEach((cell) => {
      if (cell.textContent.trim() === '' && !cell.querySelector('picture')) {
        cell.remove();
        return;
      }
      cell.classList.add('columns-panels-panel');
      panels.append(cell);
    });
    row.remove();
  });

  const body = document.createElement('div');
  body.className = 'columns-panels-body';
  if (heading.childNodes.length) body.append(heading);
  body.append(panels);
  panels.classList.add(`columns-panels-${panels.children.length}-cols`);

  // icon lists: list items that start with an image become icon + label rows
  panels.querySelectorAll('li').forEach((li) => {
    if (li.firstElementChild?.tagName === 'PICTURE' || li.querySelector(':scope > .icon, :scope > picture')) {
      li.classList.add('columns-panels-icon-item');
      li.closest('ul, ol')?.classList.add('columns-panels-icon-list');
      // wrap the bare label text so it sizes to its text next to the icon
      const textNodes = [...li.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
      if (textNodes.length) {
        const label = document.createElement('span');
        label.className = 'columns-panels-icon-label';
        textNodes[0].before(label);
        label.append(...textNodes);
      }
    }
  });

  // standalone panel links (a paragraph holding only the link) are the panel's CTA button
  panels.querySelectorAll('.columns-panels-panel p').forEach((p) => {
    const links = p.querySelectorAll('a[href]');
    if (links.length !== 1) return;
    const a = links[0];
    if (a.classList.contains('button') || a.querySelector('img')) return;
    if (p.textContent.trim() !== a.textContent.trim()) return;
    p.classList.add('button-wrapper');
    a.classList.add('button', 'primary');
  });

  block.replaceChildren(...(banner.querySelector('picture') ? [banner] : []), body);
  if (banner.querySelector('picture')) block.classList.add('columns-panels-has-banner');
}
