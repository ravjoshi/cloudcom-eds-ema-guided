/*
 * Timeline
 * Vertical alternating timeline of dated milestones.
 * Each row is one milestone: date cell (year) + details cell (month in bold, description).
 * A single-cell row is treated as details only, with the first line as the date.
 */
import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const ol = document.createElement('ol');
  ol.className = 'timeline-list';

  [...block.children].forEach((row, idx) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() !== '');
    if (!cells.length) return;
    const li = document.createElement('li');
    li.className = `timeline-item ${idx % 2 === 0 ? 'timeline-item-start' : 'timeline-item-end'}`;
    moveInstrumentation(row, li);

    const card = document.createElement('div');
    card.className = 'timeline-card';

    const date = document.createElement('p');
    date.className = 'timeline-date';
    const details = document.createElement('div');
    details.className = 'timeline-details';

    if (cells.length > 1) {
      date.append(...cells[0].childNodes);
      // unwrap a single <p> in the date cell
      if (date.children.length === 1 && date.firstElementChild.tagName === 'P') {
        date.replaceChildren(...date.firstElementChild.childNodes);
      }
      cells.slice(1).forEach((c) => details.append(...c.childNodes));
    } else {
      details.append(...cells[0].childNodes);
      const first = details.firstElementChild;
      if (first) {
        date.append(...first.childNodes);
        first.remove();
      }
    }

    const time = document.createElement('time');
    time.append(...date.childNodes);
    date.append(time);

    card.append(date, details);
    li.append(card);
    ol.append(li);
  });

  block.replaceChildren(ol);
}
