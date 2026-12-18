/*
 * Columns Feature
 * A text panel (heading, text, optional date and CTA) beside a photo panel.
 * Default: text left, photo right. `image-left`: photo first on desktop.
 * `light-blue`: light tinted text panel instead of the solid brand panel.
 */
export default function decorate(block) {
  const firstRow = block.firstElementChild;
  if (!firstRow) return;
  block.classList.add(`columns-feature-${firstRow.children.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-feature-row');
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      if (pic && col.textContent.trim() === '') {
        col.classList.add('columns-feature-img-col');
      } else if (col.textContent.trim() !== '') {
        col.classList.add('columns-feature-text-col');
        // paragraphs authored above the heading (e.g. a date) are an eyebrow line
        const heading = col.querySelector('h1, h2, h3, h4, h5, h6');
        if (heading) {
          col.querySelectorAll('p').forEach((p) => {
            // eslint-disable-next-line no-bitwise
            if (p.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING) {
              p.classList.add('columns-feature-eyebrow');
            }
          });
        }
      }
    });
  });
}
