/* ============================================================
   CANTINHO DA ROÇA — script.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. NAVBAR SCROLL ── */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  /* ── 2. MENU MOBILE ── */
  const menuToggle = document.getElementById('menuToggle');
  const navLinks   = document.getElementById('navLinks');

  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    menuToggle.classList.toggle('active');
  });

  // Fecha o menu ao clicar em um link
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.classList.remove('active');
    });
  });

  // Fecha o menu ao clicar fora
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      menuToggle.classList.remove('active');
    }
  });

  /* ── 3. TABS CARDÁPIO ── */
  const tabBtns = document.querySelectorAll('.tab-btn');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      tabBtns.forEach(b => b.classList.remove('active'));

      const target = document.getElementById(btn.dataset.tab);
      if (target) target.classList.add('active');
      btn.classList.add('active');
    });
  });

  /* ── 4. CARROSSEL AMBIENTE ── */
  const track        = document.getElementById('ambienteTrack');
  const wrap         = track ? track.parentElement : null;
  const prevBtn      = document.getElementById('ambientePrev');
  const nextBtn      = document.getElementById('ambienteNext');
  const dotsContainer = document.getElementById('ambienteDots');

  if (track && wrap) {
    let current      = 0;
    let slideWidth   = 0;
    let visibleCount = 3;
    const totalSlides = track.children.length;
    let autoInterval;

    function getVisibleCount() {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 768)  return 2;
      return 1;
    }

    function init() {
      slideWidth   = wrap.offsetWidth;
      visibleCount = getVisibleCount();

      // Ajusta largura de cada slide
      Array.from(track.children).forEach(slide => {
        slide.style.flex = `0 0 ${slideWidth / visibleCount}px`;
      });

      const maxIndex = Math.max(0, totalSlides - visibleCount);
      if (current > maxIndex) current = maxIndex;
      goTo(current, false);
      buildDots();
    }

    function goTo(idx, animate = true) {
      const maxIndex = Math.max(0, totalSlides - visibleCount);
      current = Math.max(0, Math.min(idx, maxIndex));

      track.style.transition = animate ? 'transform 0.5s cubic-bezier(.4,0,.2,1)' : 'none';
      track.style.transform  = `translateX(-${current * (slideWidth / visibleCount)}px)`;
      updateDots();
    }

    function buildDots() {
      if (!dotsContainer) return;
      const maxIndex = Math.max(0, totalSlides - visibleCount);
      dotsContainer.innerHTML = '';

      for (let i = 0; i <= maxIndex; i++) {
        const dot = document.createElement('button');
        dot.className   = 'carousel-dot' + (i === current ? ' active' : '');
        dot.setAttribute('aria-label', `Slide ${i + 1}`);
        dot.addEventListener('click', () => { goTo(i); resetAuto(); });
        dotsContainer.appendChild(dot);
      }
    }

    function updateDots() {
      if (!dotsContainer) return;
      dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    function startAuto() {
      autoInterval = setInterval(() => {
        const maxIndex = Math.max(0, totalSlides - visibleCount);
        goTo(current >= maxIndex ? 0 : current + 1);
      }, 4500);
    }

    function resetAuto() {
      clearInterval(autoInterval);
      startAuto();
    }

    prevBtn?.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
    nextBtn?.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

    // Touch / swipe
    let touchStartX = 0;
    wrap.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    wrap.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        goTo(current + (diff > 0 ? 1 : -1));
        resetAuto();
      }
    }, { passive: true });

    // iOS Safari fix — usa ResizeObserver para garantir que wrap.offsetWidth > 0
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => {
        if (wrap.offsetWidth > 0) {
          ro.disconnect();
          init();
          startAuto();
        }
      });
      ro.observe(wrap);
    } else {
      init();
      startAuto();
    }

    window.addEventListener('resize', () => {
      clearTimeout(window._carouselResizeTimer);
      window._carouselResizeTimer = setTimeout(init, 150);
    }, { passive: true });
  }

  /* ── 5. SCROLL REVEAL ── */
  const reveals = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach(el => observer.observe(el));
  } else {
    // Fallback para browsers sem suporte
    reveals.forEach(el => el.classList.add('visible'));
  }

});
