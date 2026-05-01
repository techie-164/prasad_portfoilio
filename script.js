/* ===================================================
   PRASAD PATIL — PORTFOLIO INTERACTIONS
   =================================================== */

// ===== PAGE LOADER =====
(function initLoader() {
  const loader = document.createElement('div');
  loader.className = 'page-loader';
  loader.innerHTML = '<div class="loader-content"><div class="loader-logo">PP</div></div>';
  document.body.prepend(loader);

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      setTimeout(() => loader.remove(), 700);
      triggerHeroReveal();
    }, 600);
  });
})();

// ===== HERO REVEAL =====
function triggerHeroReveal() {
  document.querySelectorAll('.hero .reveal-up').forEach(el => {
    el.classList.add('visible');
  });
}

// ===== CUSTOM CURSOR =====
(function initCursor() {
  const cursor    = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');
  if (!cursor || !cursorDot) return;

  let mouseX = 0, mouseY = 0;
  let dotX = 0,   dotY = 0;
  let curX = 0,   curY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    // Dot follows instantly
    dotX += (mouseX - dotX) * 0.85;
    dotY += (mouseY - dotY) * 0.85;
    cursorDot.style.left = dotX + 'px';
    cursorDot.style.top  = dotY + 'px';

    // Ring follows lazily
    curX += (mouseX - curX) * 0.12;
    curY += (mouseY - curY) * 0.12;
    cursor.style.left = curX + 'px';
    cursor.style.top  = curY + 'px';

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Expand cursor on interactable elements
  const interactables = 'a, button, .video-card, .metric-card, .skill-tag, .skill-card';
  document.querySelectorAll(interactables).forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('expanded'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('expanded'));
  });
})();

// ===== NAVIGATION SCROLL =====
(function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
})();

// ===== INTERSECTION OBSERVER — REVEAL =====
(function initReveal() {
  const opts = {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  };

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        // Animate skill bars if inside a skill card
        const bar = entry.target.querySelector('.skill-bar');
        if (bar) {
          const w = bar.dataset.width;
          setTimeout(() => { bar.style.width = w + '%'; }, 200);
        }

        // Animate stat counters if in hero stats
        const nums = entry.target.querySelectorAll('.stat-num');
        nums.forEach(num => animateCounter(num));

        observer.unobserve(entry.target);
      }
    });
  }, opts);

  document.querySelectorAll('.reveal-up, .reveal-section').forEach(el => {
    observer.observe(el);
  });

  // Animate skill bars when cards are already observed
  const skillObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target.querySelector('.skill-bar');
        if (bar) {
          const w = bar.dataset.width;
          setTimeout(() => { bar.style.width = w + '%'; }, 300);
        }
        skillObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  document.querySelectorAll('.skill-card').forEach(el => skillObs.observe(el));
})();

// ===== COUNTER ANIMATION =====
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  if (!target) return;

  const duration = 1800;
  const start    = performance.now();

  function update(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ===== VIDEO HOVER PLAY / PAUSE + CLICK LIGHTBOX =====
(function initVideos() {

  // --- Build lightbox DOM ---
  const lightbox = document.createElement('div');
  lightbox.id = 'videoLightbox';
  lightbox.innerHTML = `
    <div class="lb-backdrop"></div>
    <div class="lb-container">
      <button class="lb-close" aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
      <div class="lb-video-wrap">
        <video id="lbVideo" controls playsinline></video>
      </div>
      <div class="lb-label" id="lbLabel"></div>
    </div>
  `;
  document.body.appendChild(lightbox);

  const lbVideo   = document.getElementById('lbVideo');
  const lbLabel   = document.getElementById('lbLabel');
  const lbClose   = lightbox.querySelector('.lb-close');
  const lbBackdrop = lightbox.querySelector('.lb-backdrop');

  function openLightbox(src, label) {
    lbVideo.src = src;
    lbLabel.textContent = label;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    lbVideo.play();
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    lbVideo.pause();
    lbVideo.src = '';
  }

  lbClose.addEventListener('click', closeLightbox);
  lbBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
  });

  // --- Card hover + click ---
  document.querySelectorAll('.video-card').forEach(card => {
    const video   = card.querySelector('video');
    const overlay = card.querySelector('.video-overlay');
    const src     = video ? video.getAttribute('src') : null;
    const label   = card.querySelector('.video-label') ? card.querySelector('.video-label').textContent : '';
    if (!video || !src) return;

    let hoverPromise = null;

    card.addEventListener('mouseenter', () => {
      hoverPromise = video.play();
      if (overlay) overlay.style.opacity = '0';
    });

    card.addEventListener('mouseleave', () => {
      if (hoverPromise !== null) {
        hoverPromise.then(() => {
          video.pause();
          video.currentTime = 0;
          if (overlay) overlay.style.opacity = '1';
        }).catch(() => {});
        hoverPromise = null;
      } else {
        video.pause();
        video.currentTime = 0;
        if (overlay) overlay.style.opacity = '1';
      }
    });

    card.addEventListener('click', () => {
      openLightbox(src, label);
    });
  });
})();

// ===== SMOOTH ANCHOR SCROLL =====
(function initAnchorScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

// ===== PARALLAX ORB =====
(function initParallax() {
  const orbs = document.querySelectorAll('.orb');
  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    orbs.forEach((orb, i) => {
      const depth = (i + 1) * 12;
      orb.style.transform = `translate(${dx * depth}px, ${dy * depth}px)`;
    });
  }, { passive: true });
})();

// ===== SKILL TAG STAGGER =====
(function initTagStagger() {
  const tags = document.querySelectorAll('.skill-tag');
  tags.forEach((tag, i) => {
    tag.style.opacity = '0';
    tag.style.transform = 'translateY(20px)';
    tag.style.transition = `opacity 0.5s ease ${i * 60}ms, transform 0.5s ease ${i * 60}ms`;
  });

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        tags.forEach(tag => {
          tag.style.opacity = '1';
          tag.style.transform = 'translateY(0)';
        });
        obs.disconnect();
      }
    });
  }, { threshold: 0.3 });

  const section = document.querySelector('.tags-section');
  if (section) obs.observe(section);
})();
