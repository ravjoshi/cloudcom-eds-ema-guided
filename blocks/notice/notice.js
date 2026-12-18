/*
 * Notice
 * Full-width disclaimer strip: info icon + short text.
 * An optional authored icon image replaces the default info glyph.
 */
export default function decorate(block) {
  const icon = document.createElement('div');
  icon.className = 'notice-icon';
  icon.setAttribute('aria-hidden', 'true');
  const text = document.createElement('div');
  text.className = 'notice-text';

  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      const pic = cell.querySelector('picture');
      if (pic && cell.textContent.trim() === '') {
        icon.append(pic);
      } else if (cell.textContent.trim() !== '') {
        text.append(...cell.childNodes);
      }
    });
  });

  if (!icon.querySelector('picture')) icon.classList.add('notice-icon-default');
  block.setAttribute('role', 'note');
  block.replaceChildren(icon, text);
}
