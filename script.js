(() => {
  const nav = document.querySelector('#site-nav');
  const menuOpen = document.querySelector('#menu-open');
  const menuClose = document.querySelector('#menu-close');
  const scrim = document.querySelector('#nav-scrim');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const sections = [...document.querySelectorAll('main .section[id]')];
  const bookingForm = document.querySelector('#booking-form');
  const videoCards = [...document.querySelectorAll('.video-card[data-youtube-id]')];
  const formNote = document.querySelector('#form-note');
  // Add the band's confirmed booking email here before launch.
  const BOOKING_EMAIL = '';

  // Optional site-wide soundtrack. Audio only starts after an explicit visitor action.
  const soundtrack = document.querySelector('#site-soundtrack');
  const soundGate = document.querySelector('#sound-gate');
  const soundToggle = document.querySelector('#sound-toggle');
  const soundStatus = document.querySelector('#sound-status');
  const soundWithMusic = document.querySelector('#sound-with-music');
  const soundWithoutMusic = document.querySelector('#sound-without-music');
  let soundGateOpen = Boolean(soundGate && !soundGate.classList.contains('is-dismissed'));
  const soundGateBackground = [
    document.querySelector('.skip-link'),
    document.querySelector('.mobile-topbar'),
    document.querySelector('#site-nav'),
    document.querySelector('#nav-scrim'),
    document.querySelector('main')
  ].filter(Boolean);

  function updateSoundToggle() {
    if (!soundToggle || !soundtrack) return;
    const playing = !soundtrack.paused && !soundtrack.ended;
    soundToggle.classList.toggle('is-playing', playing);
    soundToggle.setAttribute('aria-pressed', String(playing));
    soundToggle.setAttribute('aria-label', playing ? 'Pause Sarhadein' : 'Play Sarhadein');
    soundToggle.title = playing ? 'Pause Sarhadein' : 'Play Sarhadein';
  }

  function showSoundError(message = 'Sarhadein could not be loaded. Please check your connection and try again.') {
    if (soundStatus) {
      soundStatus.textContent = message;
      soundStatus.classList.add('is-visible');
    }
    updateSoundToggle();
  }

  async function playSoundtrack() {
    if (!soundtrack) return;
    soundtrack.volume = 0.48;
    try {
      await soundtrack.play();
      if (soundStatus) {
        soundStatus.textContent = '';
        soundStatus.classList.remove('is-visible');
      }
      updateSoundToggle();
    } catch (error) {
      updateSoundToggle();
      if (error?.name === 'NotAllowedError') {
        showSoundError('Playback was blocked by the browser. Tap the speaker button to try again.');
      } else {
        showSoundError();
      }
    }
  }

  function dismissSoundGate() {
    if (!soundGate || !soundGateOpen) return;
    soundGateOpen = false;
    soundGate.classList.add('is-dismissed');
    soundGate.setAttribute('aria-hidden', 'true');
    soundGate.inert = true;
    document.body.classList.remove('sound-gate-active');
    soundGateBackground.forEach((element) => { element.inert = false; });
    soundToggle?.focus({ preventScroll: true });
  }

  if (soundGateOpen) {
    document.body.classList.add('sound-gate-active');
    soundGateBackground.forEach((element) => { element.inert = true; });
    window.setTimeout(() => soundWithMusic?.focus(), 0);
    document.addEventListener('keydown', (event) => {
      if (!soundGateOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event.key !== 'Tab') return;
      const choices = [soundWithMusic, soundWithoutMusic].filter(Boolean);
      const first = choices[0], last = choices[choices.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }, true);
  }

  soundWithMusic?.addEventListener('click', () => {
    dismissSoundGate();
    void playSoundtrack();
  });

  soundWithoutMusic?.addEventListener('click', () => {
    soundtrack?.pause();
    updateSoundToggle();
    dismissSoundGate();
  });

  soundToggle?.addEventListener('click', () => {
    if (!soundtrack) return;
    if (soundtrack.paused || soundtrack.ended) void playSoundtrack();
    else soundtrack.pause();
  });

  soundtrack?.addEventListener('play', updateSoundToggle);
  soundtrack?.addEventListener('pause', updateSoundToggle);
  soundtrack?.addEventListener('ended', updateSoundToggle);
  soundtrack?.addEventListener('error', () => showSoundError());
  updateSoundToggle();
  document.body.classList.add('sound-feature-ready');


  function setDrawer(open) {
    nav.classList.toggle('is-open', open);
    scrim.classList.toggle('is-visible', open);
    document.body.classList.toggle('drawer-open', open);
    menuOpen?.setAttribute('aria-expanded', String(open));
    if (open) menuClose?.focus();
    else menuOpen?.focus();
  }
  menuOpen?.addEventListener('click', () => setDrawer(true));
  menuClose?.addEventListener('click', () => setDrawer(false));
  scrim?.addEventListener('click', () => setDrawer(false));
  navLinks.forEach((link) => link.addEventListener('click', () => {
    navLinks.forEach((item) => {
      const active = item === link;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    });
    if (window.matchMedia('(max-width: 620px)').matches) setDrawer(false);
  }));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) setDrawer(false);
    if (event.key === 'Tab' && nav.classList.contains('is-open')) {
      const focusable = [...nav.querySelectorAll('a[href],button:not([disabled])')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  // Split headings accessibly, then reveal each one as it approaches the viewport.
  const sectionHeadings = [...document.querySelectorAll('main > .section .section-heading')];
  const headingMotionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headingLeadIn = Math.round(Math.min(Math.max(window.innerHeight * 0.1, 72), 128));
  const headingObserver = ('IntersectionObserver' in window && headingMotionAllowed)
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove('heading-pending');
          entry.target.classList.add('heading-revealed');
          headingObserver.unobserve(entry.target);
        });
      }, { rootMargin: `0px 0px ${headingLeadIn}px 0px`, threshold: 0 })
    : null;

  sectionHeadings.forEach((heading) => {
    const label = heading.textContent.trim();
    if (!label || heading.classList.contains('heading-letters')) return;

    heading.setAttribute('aria-label', label);
    const fragments = [...label].map((letter, index) => {
      const span = document.createElement('span');
      span.className = 'heading-letter';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--letter-index', String(index));
      span.textContent = letter === ' ' ? '\\u00a0' : letter;
      return span;
    });

    heading.replaceChildren(...fragments);
    heading.classList.add('heading-letters');

    // Unsupported browsers and reduced-motion users get the complete static heading.
    if (headingObserver) {
      heading.classList.add('heading-pending');
      headingObserver.observe(heading);
    }
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-in-view');
      });
      const visible = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        const active = link.dataset.section === visible.target.id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-28% 0px -48% 0px', threshold: [0, .1, .25, .5] });
    sections.forEach((section) => observer.observe(section));
  }

  // About carousel: three editorial slides, with a five-second, visibility-aware rotation.
  const aboutCarousel = document.querySelector('[data-about-carousel]');
  if (aboutCarousel) {
    const aboutTrack = aboutCarousel.querySelector('[data-about-track]');
    const aboutViewport = aboutCarousel.querySelector('[data-about-viewport]');
    const aboutSlides = [...aboutCarousel.querySelectorAll('[data-about-slide]')];
    const aboutDots = [...aboutCarousel.querySelectorAll('[data-about-dot]')];
    const aboutPrevious = aboutCarousel.querySelector('[data-about-prev]');
    const aboutNext = aboutCarousel.querySelector('[data-about-next]');
    const aboutStatus = aboutCarousel.querySelector('[data-about-status]');
    const aboutMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const aboutSlideCount = aboutSlides.length;
    let aboutActiveIndex = 0;
    let aboutTimer = 0;
    let aboutInView = true;
    let aboutPointerPaused = false;
    let aboutFocusPaused = false;
    let aboutDocumentVisible = !document.hidden;
    let aboutSwipeStart = null;

    const updateAboutSlide = (nextIndex) => {
      aboutActiveIndex = (nextIndex + aboutSlideCount) % aboutSlideCount;
      const offset = aboutActiveIndex * 100;
      aboutTrack.style.transform = 'translate3d(-' + offset + '%, 0, 0)';

      aboutSlides.forEach((slide, index) => {
        const isActive = index === aboutActiveIndex;
        slide.setAttribute('aria-hidden', String(!isActive));
        slide.inert = !isActive;
      });

      aboutDots.forEach((dot, index) => {
        const isActive = index === aboutActiveIndex;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-pressed', String(isActive));
      });

      if (aboutStatus) {
        aboutStatus.innerHTML = String(aboutActiveIndex + 1).padStart(2, '0')
          + ' <span>/ ' + String(aboutSlideCount).padStart(2, '0') + '</span>';
      }
    };

    const stopAboutAutoplay = () => {
      if (aboutTimer) window.clearInterval(aboutTimer);
      aboutTimer = 0;
    };

    const syncAboutAutoplay = () => {
      stopAboutAutoplay();
      const canRotate = !aboutMotionPreference.matches
        && aboutDocumentVisible
        && aboutInView
        && !aboutPointerPaused
        && !aboutFocusPaused;
      if (canRotate && aboutSlideCount > 1) {
        aboutTimer = window.setInterval(() => updateAboutSlide(aboutActiveIndex + 1), 5000);
      }
    };

    const moveAboutSlide = (nextIndex) => {
      updateAboutSlide(nextIndex);
      syncAboutAutoplay();
    };

    updateAboutSlide(0);
    aboutPrevious?.addEventListener('click', () => moveAboutSlide(aboutActiveIndex - 1));
    aboutNext?.addEventListener('click', () => moveAboutSlide(aboutActiveIndex + 1));
    aboutDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const selectedIndex = Number(dot.dataset.aboutDot);
        if (Number.isInteger(selectedIndex)) moveAboutSlide(selectedIndex);
      });
    });

    aboutCarousel.addEventListener('mouseenter', () => {
      aboutPointerPaused = true;
      syncAboutAutoplay();
    });
    aboutCarousel.addEventListener('mouseleave', () => {
      aboutPointerPaused = false;
      syncAboutAutoplay();
    });
    aboutCarousel.addEventListener('focusin', () => {
      aboutFocusPaused = true;
      syncAboutAutoplay();
    });
    aboutCarousel.addEventListener('focusout', (event) => {
      if (!aboutCarousel.contains(event.relatedTarget)) {
        aboutFocusPaused = false;
        syncAboutAutoplay();
      }
    });
    document.addEventListener('visibilitychange', () => {
      aboutDocumentVisible = !document.hidden;
      syncAboutAutoplay();
    });
    aboutMotionPreference.addEventListener?.('change', syncAboutAutoplay);

    aboutCarousel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        moveAboutSlide(aboutActiveIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        moveAboutSlide(aboutActiveIndex + 1);
      }
    });

    aboutViewport?.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
      aboutSwipeStart = event.clientX;
    }, { passive: true });
    aboutViewport?.addEventListener('pointerup', (event) => {
      if (aboutSwipeStart === null) return;
      const distance = event.clientX - aboutSwipeStart;
      aboutSwipeStart = null;
      if (Math.abs(distance) < 48) return;
      moveAboutSlide(aboutActiveIndex + (distance < 0 ? 1 : -1));
    }, { passive: true });
    aboutViewport?.addEventListener('pointercancel', () => { aboutSwipeStart = null; }, { passive: true });

    if ('IntersectionObserver' in window) {
      const aboutVisibilityObserver = new IntersectionObserver((entries) => {
        aboutInView = entries.some((entry) => entry.isIntersecting);
        syncAboutAutoplay();
      }, { threshold: 0.12 });
      aboutVisibilityObserver.observe(aboutCarousel);
    }
    syncAboutAutoplay();
  }

  // Interactive Listen artwork: pointer parallax on desktop, a short response to touch.
  const listenSection = document.querySelector('.listen-section');
  const listenArt = listenSection?.querySelector('.listen-art');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Wait for both masthead images to decode before animating, preventing decode jank.
  const brandBanner = document.querySelector('.brand-banner');
  const brandImages = brandBanner ? [...brandBanner.querySelectorAll('img')] : [];
  const brandAssetsDecoded = Promise.all(brandImages.map((image) => {
    if (typeof image.decode !== 'function') return Promise.resolve();
    return image.decode().catch(() => undefined);
  }));

  if (brandBanner) {
    brandAssetsDecoded.then(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          brandBanner.classList.remove('brand-loading');
          brandBanner.classList.add('brand-ready');
        });
      });
    });
  }

  if (listenSection && listenArt && !reducedMotion) {
    let artFrame = 0;
    let touchResetTimer = 0;

    const resetArtworkPointer = () => {
      if (artFrame) cancelAnimationFrame(artFrame);
      artFrame = requestAnimationFrame(() => {
        listenArt.style.setProperty('--tree-shift-x', '0px');
        listenArt.style.setProperty('--tree-shift-y', '0px');
        listenArt.style.setProperty('--bird-shift-x', '0px');
        listenArt.style.setProperty('--bird-shift-y', '0px');
        listenArt.style.setProperty('--paint-shift-x', '0px');
        listenArt.style.setProperty('--paint-shift-y', '0px');
        listenArt.style.setProperty('--paint-tilt', '0deg');
      });
    };

    listenSection.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const bounds = listenArt.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const insideArtwork = event.clientX >= bounds.left && event.clientX <= bounds.right
        && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      if (!insideArtwork) {
        resetArtworkPointer();
        return;
      }

      const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - .5) * 2));
      const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - .5) * 2));

      if (artFrame) cancelAnimationFrame(artFrame);
      artFrame = requestAnimationFrame(() => {
        listenArt.style.setProperty('--tree-shift-x', `${(-x * 5.5).toFixed(1)}px`);
        listenArt.style.setProperty('--tree-shift-y', `${(-y * 3.5).toFixed(1)}px`);
        listenArt.style.setProperty('--bird-shift-x', `${(x * 9).toFixed(1)}px`);
        listenArt.style.setProperty('--bird-shift-y', `${(y * 6).toFixed(1)}px`);
        listenArt.style.setProperty('--paint-shift-x', `${(-x * 7).toFixed(1)}px`);
        listenArt.style.setProperty('--paint-shift-y', `${(-y * 4).toFixed(1)}px`);
        listenArt.style.setProperty('--paint-tilt', `${(x * 2.2).toFixed(2)}deg`);
      });
    }, { passive: true });

    listenSection.addEventListener('pointerleave', resetArtworkPointer, { passive: true });

    listenSection.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch') return;
      const bounds = listenArt.getBoundingClientRect();
      const insideArtwork = event.clientX >= bounds.left && event.clientX <= bounds.right
        && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      if (!insideArtwork) return;
      listenArt.classList.remove('art-awake');
      void listenArt.offsetWidth;
      listenArt.classList.add('art-awake');
      window.clearTimeout(touchResetTimer);
      touchResetTimer = window.setTimeout(() => listenArt.classList.remove('art-awake'), 1250);
    }, { passive: true });
  }

  // Load YouTube only after a visitor chooses to play. Leave the poster/search link
  // active until the confirmed video ID is added to the card in index.html.
  videoCards.forEach((card) => {
    const videoId = (card.dataset.youtubeId || '').trim();
    const trigger = card.querySelector('[data-video-play]');
    const frame = card.querySelector('.video-frame');
    if (!videoId || !trigger || !frame) return;

    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      if (card.classList.contains('is-playing')) return;

      const title = card.dataset.videoTitle || 'SUNKNGARDNS video';
      const player = document.createElement('iframe');
      player.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
      player.title = `${title} — SUNKNGARDNS on YouTube`;
      player.loading = 'lazy';
      player.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allowFullscreen = true;
      frame.replaceChildren(player);
      card.classList.add('is-playing');
    });
  });

  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    if (!BOOKING_EMAIL) {
      formNote.textContent = 'Your inquiry has not been sent because the booking email is not connected yet. Add the confirmed address to BOOKING_EMAIL in script.js before launch.';
      formNote.classList.add('form-note-warning');
      return;
    }
    const data = new FormData(bookingForm);
    const subject = `Booking inquiry — ${String(data.get('event') || 'SUNKNGARDNS')}`;
    const body = [
      `Name: ${data.get('name')}`, `Email: ${data.get('email')}`,
      `Event / Venue: ${data.get('event') || 'Not specified'}`,
      `Location: ${data.get('location') || 'Not specified'}`, '', 'Message:', data.get('message')
    ].join('\n');
    window.location.href = `mailto:${encodeURIComponent(BOOKING_EMAIL)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
  window.addEventListener('resize', () => {
    if (!window.matchMedia('(max-width: 620px)').matches) {
      nav.classList.remove('is-open');
      scrim.classList.remove('is-visible');
      document.body.classList.remove('drawer-open');
      menuOpen?.setAttribute('aria-expanded', 'false');
    }
  }, { passive: true });
})();
