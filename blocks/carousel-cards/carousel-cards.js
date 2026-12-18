/*
 * Carousel Cards
 * Multi-card carousel: several cards visible at once, prev/next arrows and page dots.
 * Each row is one card: optional image cell + content cell (date, heading, text, CTA).
 * `outlined` option: text-only outlined cards (heading + text).
 */
import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

let carouselCount = 0;

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });
}

function buildSlide(row, idx, id) {
  const slide = document.createElement('li');
  slide.className = 'carousel-cards-slide';
  slide.id = `carousel-cards-${id}-slide-${idx}`;
  slide.dataset.slideIndex = idx;
  moveInstrumentation(row, slide);
  while (row.firstElementChild) slide.append(row.firstElementChild);

  [...slide.children].forEach((cell) => {
    const hasPicture = !!cell.querySelector('picture');
    if (hasPicture && cell.textContent.trim() === '') {
      cell.className = 'carousel-cards-slide-image';
    } else if (!hasPicture && cell.textContent.trim() === '') {
      cell.remove();
    } else {
      cell.className = 'carousel-cards-slide-content';
    }
  });

  const content = slide.querySelector('.carousel-cards-slide-content');
  if (content) {
    const first = content.firstElementChild;
    // a plain paragraph ahead of the heading is the date line
    if (first && first.tagName === 'P' && !first.querySelector('a') && content.querySelector('h1, h2, h3, h4, h5, h6')) {
      first.classList.add('carousel-cards-slide-date');
      // text in its own span so it sits beside the CSS calendar icon
      const text = document.createElement('span');
      text.className = 'carousel-cards-slide-date-text';
      text.append(...first.childNodes);
      first.append(text);
    }
    const ctas = content.querySelectorAll('.button-wrapper, .button-container');
    if (ctas.length) ctas[ctas.length - 1].classList.add('carousel-cards-slide-cta');
    const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      if (!heading.id) heading.id = `${slide.id}-title`;
      slide.setAttribute('aria-labelledby', heading.id);
    }
  }
  return slide;
}

export default function decorate(block) {
  carouselCount += 1;
  const id = carouselCount;
  const rows = [...block.children];

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');

  const viewport = document.createElement('div');
  viewport.className = 'carousel-cards-viewport';
  const track = document.createElement('ul');
  track.className = 'carousel-cards-slides';
  rows.forEach((row, idx) => {
    track.append(buildSlide(row, idx, id));
    row.remove();
  });
  optimizePictures(track);
  viewport.append(track);
  block.replaceChildren(viewport);

  const slides = [...track.children];
  if (slides.length < 2) return;

  // control names follow the source: news cards page by "cards", outlined by "slide"
  const unit = block.classList.contains('outlined') ? 'slide' : 'cards';
  const dotUnit = unit === 'slide' ? 'slide' : 'page';

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'carousel-cards-prev';
  prev.setAttribute('aria-label', `Previous ${unit}`);
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'carousel-cards-next';
  next.setAttribute('aria-label', `Next ${unit}`);
  viewport.prepend(prev);
  viewport.append(next);

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Carousel slide controls');
  const dots = document.createElement('ol');
  dots.className = 'carousel-cards-indicators';
  nav.append(dots);
  block.append(nav);

  // stacked layout (CSS sets the track to flex-direction: column): a page is
  // --carousel-cards-per-view cards shown one above the other, the rest hidden
  let stackedPage = 0;
  const isStacked = () => getComputedStyle(track).flexDirection === 'column';

  const perView = () => {
    if (isStacked()) {
      const n = parseInt(getComputedStyle(block).getPropertyValue('--carousel-cards-per-view'), 10);
      return Math.max(1, n || 1);
    }
    const w = slides[0].getBoundingClientRect().width;
    if (!w) return 1;
    return Math.max(1, Math.round(track.clientWidth / w));
  };
  const pageCount = () => Math.max(1, Math.ceil(slides.length / perView()));
  const currentPage = () => {
    if (isStacked()) return Math.min(stackedPage, pageCount() - 1);
    const w = slides[0].getBoundingClientRect().width || 1;
    return Math.round(track.scrollLeft / (w * perView()));
  };

  // when cards hug their content (align-items other than stretch), size the
  // track to the cards in view instead of the tallest card in the set
  let heightFrame;
  const fitHeight = (visible) => {
    cancelAnimationFrame(heightFrame);
    heightFrame = requestAnimationFrame(() => {
      const align = getComputedStyle(track).alignItems;
      if (align === 'normal' || align === 'stretch') {
        track.style.removeProperty('height');
        return;
      }
      const tallest = Math.max(0, ...visible.map((s) => s.getBoundingClientRect().height));
      if (tallest) track.style.height = `${Math.ceil(tallest)}px`;
      else track.style.removeProperty('height');
    });
  };

  const update = () => {
    const page = currentPage();
    [...dots.children].forEach((dot, i) => {
      const btn = dot.querySelector('button');
      dot.classList.toggle('carousel-cards-indicator-active', i === page);
      if (i === page) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
    const first = page * perView();
    const visible = [];
    slides.forEach((s, i) => {
      const hidden = i < first || i >= first + perView();
      if (!hidden) visible.push(s);
      s.setAttribute('aria-hidden', hidden);
      s.querySelectorAll('a, button').forEach((el) => {
        if (hidden) el.setAttribute('tabindex', '-1');
        else el.removeAttribute('tabindex');
      });
    });
    fitHeight(visible);
  };

  const goToPage = (page) => {
    const pages = pageCount();
    let target = page;
    if (target < 0) target = pages - 1;
    if (target >= pages) target = 0;
    if (isStacked()) {
      stackedPage = target;
      update();
      return;
    }
    const slide = slides[Math.min(target * perView(), slides.length - 1)];
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
  };

  const buildDots = () => {
    const pages = pageCount();
    dots.replaceChildren();
    for (let i = 0; i < pages; i += 1) {
      const li = document.createElement('li');
      li.className = 'carousel-cards-indicator';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Go to ${dotUnit} ${i + 1}`);
      btn.addEventListener('click', () => goToPage(i));
      li.append(btn);
      dots.append(li);
    }
    block.classList.toggle('carousel-cards-single-page', pages < 2);
    update();
  };

  prev.addEventListener('click', () => goToPage(currentPage() - 1));
  next.addEventListener('click', () => goToPage(currentPage() + 1));

  let scrollTimer;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(update, 100);
  }, { passive: true });

  // rebuild on width changes only (height changes come from fitHeight)
  let lastWidth = -1;
  new ResizeObserver(([entry]) => {
    const { width } = entry.contentRect;
    if (width === lastWidth) return;
    lastWidth = width;
    buildDots();
  }).observe(track);
  // card content can settle late (fonts, clamps): re-fit the visible height
  const slideObserver = new ResizeObserver(() => update());
  slides.forEach((s) => slideObserver.observe(s));
  buildDots();
}
