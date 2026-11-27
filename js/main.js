/**
 * SANDRA DE MANUEL — ARTE FLAMENCO
 * Interacciones, animaciones de viewport, galería interactiva de 15 fotos,
 * lightbox navegable, control multimedia y reproductor de sonido
 */

document.addEventListener('DOMContentLoaded', () => {
  initViewportReveals();
  initHeroVideo();
  initInteractiveGallery();
  initLightbox();
  initMobileNav();
  initAmbientAudio();
  initBookingForm();
  initSmoothScroll();
});

/* ==========================================================================
   1. REVELACIÓN AL ENTRAR AL VIEWPORT (opacity + translateY)
   ========================================================================== */
function initViewportReveals() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.1
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  reveals.forEach(el => revealObserver.observe(el));
}

/* ==========================================================================
   2. HERO VIDEO & PAUSA FUERA DE VIEWPORT + PREFERS-REDUCED-MOTION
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

    // Pausar el vídeo al salir de pantalla
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (!reducedMotionQuery.matches) {
            heroVideo.play().catch(() => {});
          }
        } else {
          heroVideo.pause();
        }
      });
    }, { threshold: 0.1 });

    videoObserver.observe(heroVideo);
  }

  // Estilo cabecera al hacer scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      siteHeader?.classList.add('is-scrolled');
    } else {
      siteHeader?.classList.remove('is-scrolled');
    }
  }, { passive: true });
}

/* ==========================================================================
   3. GALERÍA INTERACTIVA (15 FOTOGRAFÍAS PARA PASAR)
   ========================================================================== */
let currentGalleryIndex = 0;
const totalGalleryPhotos = 15;
const galleryPhotos = Array.from({ length: totalGalleryPhotos }, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return {
    src: `assets/photos/gallery/galeria-${num}.jpg`,
    alt: `Sandra de Manuel — Fotografía en directo ${i + 1}`
  };
});

function initInteractiveGallery() {
  const featuredImg = document.getElementById('galleryFeaturedImg');
  const counterEl = document.getElementById('galleryCounter');
  const prevBtn = document.getElementById('galleryPrevBtn');
  const nextBtn = document.getElementById('galleryNextBtn');
  const mainDisplay = document.getElementById('galleryMainDisplay');
  const filmstripTrack = document.getElementById('galleryFilmstripTrack');
  const thumbs = document.querySelectorAll('.filmstrip-thumb');

  if (!featuredImg || !thumbs.length) return;

  function updateGallery(index) {
    // Normalizar índice
    currentGalleryIndex = (index + totalGalleryPhotos) % totalGalleryPhotos;
    const photo = galleryPhotos[currentGalleryIndex];

    // Animación suave de transición en la imagen principal
    featuredImg.style.opacity = '0.35';
    featuredImg.style.transform = 'scale(0.99)';

    setTimeout(() => {
      featuredImg.src = photo.src;
      featuredImg.alt = photo.alt;
      featuredImg.style.opacity = '1';
      featuredImg.style.transform = 'scale(1)';
    }, 100);

    // Contador numérico
    if (counterEl) {
      const currentFormatted = String(currentGalleryIndex + 1).padStart(2, '0');
      const totalFormatted = String(totalGalleryPhotos).padStart(2, '0');
      counterEl.textContent = `${currentFormatted} / ${totalFormatted}`;
    }

    // Actualizar miniatura activa en la tira
    thumbs.forEach((thumb, idx) => {
      const isActive = idx === currentGalleryIndex;
      thumb.classList.toggle('is-active', isActive);
      thumb.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (isActive && filmstripTrack) {
        // Desplazar suavemente la tira para mantener visible la miniatura seleccionada
        const thumbLeft = thumb.offsetLeft;
        const thumbWidth = thumb.offsetWidth;
        const trackParent = filmstripTrack.parentElement;
        const trackWidth = trackParent ? trackParent.offsetWidth : 600;
        const scrollTarget = thumbLeft - (trackWidth / 2) + (thumbWidth / 2);
        if (trackParent) {
          trackParent.scrollTo({
            left: Math.max(0, scrollTarget),
            behavior: 'smooth'
          });
        }
      }
    });
  }

  // Asignar eventos de clic a cada miniatura
  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const idx = parseInt(thumb.getAttribute('data-index') || '0', 10);
      updateGallery(idx);
    });
  });

  // Botones anterior / siguiente
  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      updateGallery(currentGalleryIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      updateGallery(currentGalleryIndex + 1);
    });
  }

  // Soporte de gestos táctiles (Swipe) en la imagen principal
  let touchStartX = 0;
  let touchEndX = 0;

  if (mainDisplay) {
    mainDisplay.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    mainDisplay.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const swipeDistance = touchEndX - touchStartX;
      if (swipeDistance > 45) {
        // Deslizar a la derecha -> foto anterior
        updateGallery(currentGalleryIndex - 1);
      } else if (swipeDistance < -45) {
        // Deslizar a la izquierda -> foto siguiente
        updateGallery(currentGalleryIndex + 1);
      }
    }
  }

  // Exponer función de actualización global
  window.setGalleryIndex = updateGallery;

  // Pase automático de la galería (cada 4.5 segundos)
  let autoSlideTimer = null;
  let isPaused = false;
  const gallerySection = document.getElementById('galeria');
  const lightboxModal = document.getElementById('lightboxModal');

  function startAutoSlide() {
    stopAutoSlide();
    autoSlideTimer = setInterval(() => {
      const isLightboxOpen = lightboxModal?.classList.contains('is-open');
      if (!isPaused && !isLightboxOpen) {
        updateGallery(currentGalleryIndex + 1);
      }
    }, 4500);
  }

  function stopAutoSlide() {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  }

  function resetAutoSlide() {
    startAutoSlide();
  }

  if (gallerySection) {
    gallerySection.addEventListener('mouseenter', () => { isPaused = true; });
    gallerySection.addEventListener('mouseleave', () => { isPaused = false; });
    gallerySection.addEventListener('touchstart', () => { isPaused = true; }, { passive: true });
    gallerySection.addEventListener('touchend', () => {
      setTimeout(() => { isPaused = false; }, 3000);
    }, { passive: true });
  }

  // Reiniciar el temporizador al interactuar manualmente
  prevBtn?.addEventListener('click', resetAutoSlide);
  nextBtn?.addEventListener('click', resetAutoSlide);
  thumbs.forEach(thumb => thumb.addEventListener('click', resetAutoSlide));

  startAutoSlide();
}

/* ==========================================================================
   4. LIGHTBOX FOTOGRÁFICO NAVEGABLE
   ========================================================================== */
function initLightbox() {
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCounter = document.getElementById('lightboxCounterBadge');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');

  // Elementos que pueden abrir el lightbox
  const galleryMainDisplay = document.getElementById('galleryMainDisplay');
  const externalPhotoCards = document.querySelectorAll('.show-media-card');

  if (!lightboxModal || !lightboxImg) return;

  let activeMode = 'gallery'; // 'gallery' o 'external'
  let externalItems = [];
  let currentExternalIndex = 0;

  if (externalPhotoCards.length) {
    externalItems = Array.from(externalPhotoCards).map(card => {
      const img = card.querySelector('img');
      return {
        src: img?.getAttribute('src') || '',
        alt: img?.getAttribute('alt') || 'Fotografía de espectáculo'
      };
    });
  }

  function openLightboxGallery(index) {
    activeMode = 'gallery';
    currentGalleryIndex = (index + totalGalleryPhotos) % totalGalleryPhotos;
    const photo = galleryPhotos[currentGalleryIndex];

    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt;

    if (lightboxCounter) {
      const currentFormatted = String(currentGalleryIndex + 1).padStart(2, '0');
      const totalFormatted = String(totalGalleryPhotos).padStart(2, '0');
      lightboxCounter.textContent = `${currentFormatted} / ${totalFormatted}`;
      lightboxCounter.style.display = 'block';
    }

    if (lightboxPrevBtn) lightboxPrevBtn.style.display = 'flex';
    if (lightboxNextBtn) lightboxNextBtn.style.display = 'flex';

    lightboxModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    // Sincronizar visor en página
    if (window.setGalleryIndex) {
      window.setGalleryIndex(currentGalleryIndex);
    }
  }

  function openLightboxExternal(index) {
    activeMode = 'external';
    currentExternalIndex = index;
    const item = externalItems[currentExternalIndex];
    if (!item || !item.src) return;

    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;

    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentExternalIndex + 1} / ${externalItems.length}`;
      lightboxCounter.style.display = 'block';
    }

    if (lightboxPrevBtn) lightboxPrevBtn.style.display = 'flex';
    if (lightboxNextBtn) lightboxNextBtn.style.display = 'flex';

    lightboxModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightboxModal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function navigateLightbox(direction) {
    if (activeMode === 'gallery') {
      const nextIndex = currentGalleryIndex + direction;
      openLightboxGallery(nextIndex);
    } else {
      const nextIndex = (currentExternalIndex + direction + externalItems.length) % externalItems.length;
      openLightboxExternal(nextIndex);
    }
  }

  // Abrir desde el visor principal de galería
  if (galleryMainDisplay) {
    galleryMainDisplay.addEventListener('click', () => {
      openLightboxGallery(currentGalleryIndex);
    });

    galleryMainDisplay.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightboxGallery(currentGalleryIndex);
      }
    });
  }

  // Abrir desde fotos de espectáculos (Arambha)
  externalPhotoCards.forEach((card, index) => {
    card.addEventListener('click', () => openLightboxExternal(index));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightboxExternal(index);
      }
    });
  });

  // Botones de navegación en Lightbox
  lightboxPrevBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    navigateLightbox(-1);
  });

  lightboxNextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    navigateLightbox(1);
  });

  lightboxCloseBtn?.addEventListener('click', closeLightbox);

  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal || e.target === lightboxCloseBtn) {
      closeLightbox();
    }
  });

  // Teclas izquierda, derecha y escape
  document.addEventListener('keydown', (e) => {
    if (!lightboxModal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') navigateLightbox(1);
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
  });
}

/* ==========================================================================
   5. NAVEGACIÓN MÓVIL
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
   6. MÚSICA DE FONDO AMBIENTAL (GUITARRA FLAMENCA)
   ========================================================================== */
function initAmbientAudio() {
  const audioBtn = document.getElementById('audioToggleBtn');
  const audioEl = document.getElementById('ambientAudio');
  const labelEl = document.getElementById('audioBtnLabel');

  if (!audioBtn || !audioEl) return;

  let isPlaying = false;

  function toggleAudio() {
    if (!isPlaying) {
      audioEl.volume = 0.6;
      const playPromise = audioEl.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setPlayingState(true);
          })
          .catch((err) => {
            console.warn('Error al reproducir audio ambiental:', err);
          });
      }
    } else {
      audioEl.pause();
      setPlayingState(false);
    }
  }

  function setPlayingState(playing) {
    isPlaying = playing;
    if (playing) {
      audioBtn.classList.add('is-playing');
      if (labelEl) labelEl.textContent = 'Música: Activa';
      audioBtn.setAttribute('aria-label', 'Pausar música ambiental');
    } else {
      audioBtn.classList.remove('is-playing');
      if (labelEl) labelEl.textContent = 'Música ambiental';
      audioBtn.setAttribute('aria-label', 'Reproducir música ambiental');
    }
  }

  audioBtn.addEventListener('click', toggleAudio);
}

/* ==========================================================================
   7. FORMULARIO DE CONTRATACIÓN (WHATSAPP DIRECTO)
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
        <div style="margin-top: 14px; padding: 16px; background: rgba(70, 116, 176, 0.12); border-radius: 12px; border: 1px solid var(--color-blue-vivid);">
          <p style="color: var(--color-blue-light); font-weight: 600; margin-bottom: 8px;">¡Gracias, ${name}!</p>
          <p style="font-size: 13px; color: var(--color-ink); margin-bottom: 12px;">Para agilizar la respuesta directa con Sandra, haz clic para abrir la conversación en WhatsApp:</p>
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn-round btn-round-accent" style="font-size: 12px; padding: 10px 22px;">
            Continuar a WhatsApp →
          </a>
        </div>
      `;
    }

    form.reset();
  });
}

/* ==========================================================================
   8. DESPLAZAMIENTO SUAVE
   ========================================================================== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}
