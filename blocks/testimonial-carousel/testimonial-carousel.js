/**
 * Testimonial Carousel block
 * Expects each row: [text cell: quote + author + company] [photo cell: picture (optional)]
 */
export default function decorate(block) {
  const rows = [...block.querySelectorAll(':scope > div')];
  if (!rows.length) return;

  // Build slide elements from each row
  const slides = rows.map((row) => {
    const cells = [...row.querySelectorAll(':scope > div')];
    const textCell = cells[0];
    const photoCell = cells[1];

    const slide = document.createElement('div');
    slide.className = 'testimonial-carousel-slide';

    // --- text side ---
    const content = document.createElement('div');
    content.className = 'testimonial-carousel-content';

    // decorative quote mark
    const quoteIcon = document.createElement('span');
    quoteIcon.className = 'testimonial-carousel-quote-icon';
    quoteIcon.setAttribute('aria-hidden', 'true');
    quoteIcon.textContent = '“';
    content.append(quoteIcon);

    const paras = textCell ? [...textCell.querySelectorAll('p')] : [];

    // first paragraph = quote text
    const quoteEl = document.createElement('blockquote');
    quoteEl.className = 'testimonial-carousel-quote';
    if (paras[0]) quoteEl.append(paras[0]);
    content.append(quoteEl);

    // paragraph with <strong> = author line
    const authorPara = paras.find((p) => p.querySelector('strong'));
    if (authorPara) {
      const authorEl = document.createElement('p');
      authorEl.className = 'testimonial-carousel-author';
      authorEl.innerHTML = authorPara.innerHTML;
      content.append(authorEl);
    }

    // remaining plain paragraph = company name
    const companyPara = paras.find(
      (p) => p !== paras[0] && p !== authorPara && p.textContent.trim(),
    );
    if (companyPara) {
      const companyEl = document.createElement('p');
      companyEl.className = 'testimonial-carousel-company';
      companyEl.textContent = companyPara.textContent.trim();
      content.append(companyEl);
    }

    slide.append(content);

    // --- photo side ---
    const picture = photoCell?.querySelector('picture');
    if (picture) {
      const photoWrapper = document.createElement('div');
      photoWrapper.className = 'testimonial-carousel-photo';
      photoWrapper.append(picture);
      slide.append(photoWrapper);
    }

    return slide;
  });

  // Build carousel wrapper
  const track = document.createElement('div');
  track.className = 'testimonial-carousel-track';
  slides.forEach((slide) => track.append(slide));

  // Navigation (dots + prev/next) — only when more than one slide
  let nav = null;
  if (slides.length > 1) {
    nav = document.createElement('div');
    nav.className = 'testimonial-carousel-nav';

    const prevBtn = document.createElement('button');
    prevBtn.className = 'testimonial-carousel-prev';
    prevBtn.setAttribute('aria-label', 'Previous testimonial');
    prevBtn.textContent = '‹';

    const dots = document.createElement('div');
    dots.className = 'testimonial-carousel-dots';
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'testimonial-carousel-dot';
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      if (i === 0) dot.classList.add('active');
      dots.append(dot);
    });

    const nextBtn = document.createElement('button');
    nextBtn.className = 'testimonial-carousel-next';
    nextBtn.setAttribute('aria-label', 'Next testimonial');
    nextBtn.textContent = '›';

    nav.append(prevBtn, dots, nextBtn);
  }

  block.replaceChildren(track, ...(nav ? [nav] : []));

  // --- carousel logic ---
  let current = 0;
  let autoplayTimer;
  const dotButtons = nav ? [...nav.querySelectorAll('.testimonial-carousel-dot')] : [];

  function goTo(index) {
    slides[current].classList.remove('active');
    if (dotButtons[current]) dotButtons[current].classList.remove('active');

    current = (index + slides.length) % slides.length;

    slides[current].classList.add('active');
    if (dotButtons[current]) dotButtons[current].classList.add('active');
    track.style.transform = `translateX(-${current * 100}%)`;
  }

  // initialise first slide
  goTo(0);

  if (slides.length > 1) {
    const startAutoplay = () => {
      autoplayTimer = setInterval(() => goTo(current + 1), 5000);
    };

    const stopAutoplay = () => {
      clearInterval(autoplayTimer);
    };

    nav.querySelector('.testimonial-carousel-prev').addEventListener('click', () => {
      stopAutoplay();
      goTo(current - 1);
      startAutoplay();
    });

    nav.querySelector('.testimonial-carousel-next').addEventListener('click', () => {
      stopAutoplay();
      goTo(current + 1);
      startAutoplay();
    });

    dotButtons.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        stopAutoplay();
        goTo(i);
        startAutoplay();
      });
    });

    block.addEventListener('mouseenter', stopAutoplay);
    block.addEventListener('mouseleave', startAutoplay);
    block.addEventListener('focusin', stopAutoplay);
    block.addEventListener('focusout', startAutoplay);

    startAutoplay();
  }
}
