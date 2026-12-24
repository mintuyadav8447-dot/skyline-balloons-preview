/* Skyline Balloons — Interactive UI Scripts */
(function () {
  'use strict';

  // 1. Sticky Header Shadow
  const header = document.getElementById('site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile Navigation Drawer
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileClose = document.getElementById('mobile-menu-close');
  const mobileBackdrop = document.getElementById('mobile-drawer-backdrop');

  function setDrawer(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (mobileToggle) mobileToggle.addEventListener('click', () => setDrawer(true));
  if (mobileClose) mobileClose.addEventListener('click', () => setDrawer(false));
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', () => setDrawer(false));

  // 3. Desktop Dropdown Click Toggle (Accessibility + Touch laptops)
  document.querySelectorAll('.nav-item.has-dropdown > .nav-link').forEach((link) => {
    link.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        link.parentElement.classList.remove('is-open');
      }
    });
  });

  // 4. Product Detail Thumbnail Switcher
  const mainImg = document.getElementById('product-main-image');
  const thumbs = document.querySelectorAll('.detail-thumb');
  if (mainImg && thumbs.length) {
    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-full');
        const alt = btn.getAttribute('data-alt');
        if (src) mainImg.src = src;
        if (alt) mainImg.alt = alt;
        thumbs.forEach((t) => t.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
    });
  }

  // 5. Gallery Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        galleryItems.forEach((item) => {
          const cat = item.getAttribute('data-category');
          const show = filter === 'all' || cat === filter;
          item.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  // 6. Lightbox Modal
  const lightbox = document.getElementById('skyline-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  let activeList = [];
  let activeIndex = 0;

  function getVisibleItems() {
    return Array.from(document.querySelectorAll('.gallery-item:not(.is-hidden)'));
  }

  function showLightboxItem(index) {
    if (!activeList.length || !lbImg) return;
    activeIndex = (index + activeList.length) % activeList.length;
    const el = activeList[activeIndex];
    lbImg.src = el.getAttribute('data-full') || el.querySelector('img').src;
    lbImg.alt = el.getAttribute('data-title') || '';
    if (lbCaption) lbCaption.textContent = el.getAttribute('data-title') || '';
  }

  function openLightbox(el) {
    if (!lightbox) return;
    activeList = getVisibleItems();
    activeIndex = Math.max(0, activeList.indexOf(el));
    showLightboxItem(activeIndex);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function openSingleLightbox(src, title) {
    if (!lightbox || !lbImg) return;
    activeList = [];
    lbImg.src = src;
    lbImg.alt = title || '';
    if (lbCaption) lbCaption.textContent = title || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
  });

  if (mainImg) {
    mainImg.addEventListener('click', () => openSingleLightbox(mainImg.src, mainImg.alt));
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => showLightboxItem(activeIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => showLightboxItem(activeIndex + 1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) {
      if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        setDrawer(false);
      }
      return;
    }
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft' && activeList.length > 1) showLightboxItem(activeIndex - 1);
    if (e.key === 'ArrowRight' && activeList.length > 1) showLightboxItem(activeIndex + 1);
  });

  // 7. FAQ Accordion
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('is-open');
      document.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('is-open');
        const q = other.querySelector('.faq-question');
        if (q) q.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 8. Static / WhatsApp Fallback Form Handler (Preview Mode)
  const inquiryForm = document.getElementById('skyline-inquiry-form');
  if (inquiryForm && inquiryForm.getAttribute('data-preview-mode') === 'true') {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('inq-name') || {}).value || '';
      const phone = (document.getElementById('inq-phone') || {}).value || '';
      const product = (document.getElementById('inq-product') || {}).value || '';
      const message = (document.getElementById('inq-message') || {}).value || '';
      const alertBox = document.getElementById('preview-form-status');
      const waText = encodeURIComponent(
        `Hello Skyline Balloons, I am ${name} (${phone}). Interested in: ${product}. ${message}`
      );
      if (alertBox) {
        alertBox.className = 'alert-success';
        alertBox.innerHTML =
          `Thank you, <strong>${name.replace(/</g, '&lt;')}</strong>! On your live WordPress site, this inquiry is emailed to your inbox and saved in WP Admin. ` +
          `<a href="https://wa.me/919911859118?text=${waText}" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:700;">Click here to send on WhatsApp now →</a>`;
        alertBox.style.display = 'block';
      }
    });
  }
})();
