/**
 * SANDRA DE MANUEL — ARTE FLAMENCO
 * Interacciones, revelación en viewport, lightbox para carriles de fotos,
 * música ambiental y formulario directo a WhatsApp
 */

document.addEventListener('DOMContentLoaded', () => {
  initViewportReveals();
  initHeroVideo();
  initRailLightbox();
  initMobileNav();
  initAmbientAudio();
  initBookingForm();
  initSmoothScroll();
});

/* ==========================================================================
   1. REVELACIÓN AL ENTRAR AL VIEWPORT
   ========================================================================== */
function initViewportReveals() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { root: null, rootMargin: '0px 0px -40px 0px', threshold: 0.08 });

  reveals.forEach(el => revealObserver.observe(el));
}

/* ==========================================================================
   2. HERO VIDEO & CABECERA
   ========================================================================== */
function initHeroVideo() {
  const heroVideo = document.getElementById('heroVideo');
  const siteHeader = document.querySelector('.site-header');

  if (heroVideo) {
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    function handleMotionPreference() {
      if (reducedMotionQuery.matches) {
        heroVideo.pause();
      } else {
        heroVideo.play().catch(() => {});
      }
    }

    handleMotionPreference();
    reducedMotionQuery.addEventListener('change', handleMotionPreference);

    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !reducedMotionQuery.matches) {
          heroVideo.play().catch(() => {});
        } else {
          heroVideo.pause();
        }
      });
    }, { threshold: 0.1 });

    videoObserver.observe(heroVideo);
  }

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      siteHeader?.classList.add('is-scrolled');
    } else {
      siteHeader?.classList.remove('is-scrolled');
    }
  }, { passive: true });
}

/* ==========================================================================
   3. LIGHTBOX PARA LOS CARRILES DE FOTOS (TRAYECTORIA & SHOW MATINAL)
   ========================================================================== */
function initRailLightbox() {
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCounter = document.getElementById('lightboxCounterBadge');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const railCards = document.querySelectorAll('.rail-photo-card');

  if (!lightboxModal || !lightboxImg || !railCards.length) return;

  let currentGroup = [];
  let currentIndex = 0;

  function showSlide(index) {
    if (!currentGroup.length) return;
    currentIndex = (index + currentGroup.length) % currentGroup.length;
    const item = currentGroup[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;

    if (lightboxCounter) {
      const curr = String(currentIndex + 1).padStart(2, '0');
      const total = String(currentGroup.length).padStart(2, '0');
      lightboxCounter.textContent = `${curr} / ${total}`;
    }
  }

  function openLightbox(cardsInRail, index) {
    currentGroup = Array.from(cardsInRail).map(c => ({
      src: c.getAttribute('data-lightbox-src') || '',
      alt: c.getAttribute('data-lightbox-alt') || 'Sandra de Manuel'
    }));
    showSlide(index);
    lightboxModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightboxModal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.photo-rail').forEach(rail => {
    const cards = rail.querySelectorAll('.rail-photo-card');
    cards.forEach((card, idx) => {
      card.addEventListener('click', () => openLightbox(cards, idx));
    });
  });

  lightboxPrevBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    showSlide(currentIndex - 1);
  });

  lightboxNextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    showSlide(currentIndex + 1);
  });

  lightboxCloseBtn?.addEventListener('click', closeLightbox);

  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal || e.target === lightboxCloseBtn) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!lightboxModal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showSlide(currentIndex + 1);
    if (e.key === 'ArrowLeft') showSlide(currentIndex - 1);
  });
}

/* ==========================================================================
   4. NAVEGACIÓN MÓVIL
   ========================================================================== */
function initMobileNav() {
  const mobileToggle = document.getElementById('mobileNavToggle');
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (!mobileToggle || !mobileDrawer) return;

  function toggleDrawer() {
    const isOpen = mobileDrawer.classList.toggle('is-open');
    mobileToggle.setAttribute('aria-expanded', isOpen);
    const span = mobileToggle.querySelector('span') || mobileToggle;
    span.textContent = isOpen ? 'Cerrar' : 'Menú';
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  mobileToggle.addEventListener('click', toggleDrawer);

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('is-open');
      const span = mobileToggle.querySelector('span') || mobileToggle;
      span.textContent = 'Menú';
      document.body.style.overflow = '';
    });
  });
}

/* ==========================================================================
   5. MÚSICA DE FONDO AMBIENTAL
   ========================================================================== */
function initAmbientAudio() {
  const audioBtn = document.getElementById('audioToggleBtn');
  const audioEl = document.getElementById('ambientAudio');
  const labelEl = document.getElementById('audioBtnLabel');

  if (!audioBtn || !audioEl) return;

  let isPlaying = false;

  audioBtn.addEventListener('click', () => {
    if (!isPlaying) {
      audioEl.volume = 0.6;
      audioEl.play().then(() => {
        isPlaying = true;
        audioBtn.classList.add('is-playing');
        if (labelEl) labelEl.textContent = 'Música: Activa';
      }).catch(() => {});
    } else {
      audioEl.pause();
      isPlaying = false;
      audioBtn.classList.remove('is-playing');
      if (labelEl) labelEl.textContent = 'Música ambiental';
    }
  });
}

/* ==========================================================================
   6. FORMULARIO DE CONTRATACIÓN (WHATSAPP DIRECTO)
   ========================================================================== */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const feedback = document.getElementById('formFeedback');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('formName')?.value.trim();
    const phone = document.getElementById('formPhone')?.value.trim();
    const email = document.getElementById('formEmail')?.value.trim();
    const type = document.getElementById('formType')?.value;
    const msg = document.getElementById('formMsg')?.value.trim();

    if (!name || !phone || !email || !msg) {
      if (feedback) feedback.textContent = 'Por favor, completa todos los campos requeridos.';
      return;
    }

    const whatsappText = `Hola Sandra, mi nombre es ${name}.%0A%0A*Teléfono:* ${phone}%0A*Email:* ${email}%0A*Tipo de solicitud:* ${type}%0A*Detalles:* ${msg}%0A%0A_Enviado desde tu web oficial._`;
    const whatsappUrl = `https://wa.me/34646364554?text=${whatsappText}`;

    if (feedback) {
      feedback.innerHTML = `
        <div style="margin-top: 12px; padding: 14px; background: var(--color-lilac-soft); border-radius: 12px; border: 1px solid var(--color-lilac-deep);">
          <p style="color: var(--color-ink); font-weight: 600; margin-bottom: 6px;">¡Gracias, ${name}!</p>
          <p style="font-size: 13px; color: var(--color-ink-muted); margin-bottom: 10px;">Haz clic para abrir la conversación en WhatsApp:</p>
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn-round btn-round-accent" style="font-size: 12px; padding: 10px 20px;">
            Continuar a WhatsApp →
          </a>
        </div>
      `;
    }

    form.reset();
  });
}

/* ==========================================================================
   7. DESPLAZAMIENTO SUAVE
   ========================================================================== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}
