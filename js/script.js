(() => {
  'use strict';
  document.documentElement.classList.remove('no-js');
  document.body.classList.add('loading');

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  // Loader exits as soon as the document is ready; no artificial waiting timer.
  const finishLoading = () => {
    const loader = $('.loader');
    if (loader) {
      loader.classList.add('done');
      window.setTimeout(() => loader.remove(), 1000);
    }
    document.body.classList.remove('loading');
  };
  if (document.readyState === 'complete') finishLoading();
  else window.addEventListener('load', finishLoading, { once: true });

  $('#year').textContent = new Date().getFullYear();

  // Responsive navigation: one click handler, keyboard accessible, closes on selection.
  const menuButton = $('.menu-toggle');
  const menu = $('.nav-menu');
  const closeMenu = () => {
    menu?.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
  };
  menuButton?.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
    menu?.classList.toggle('open', !expanded);
  });
  $$('.nav-menu a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

  // Sticky header, back-to-top and active section indicator.
  const header = $('.site-header');
  const backTop = $('.back-top');
  const navLinks = $$('.nav-menu a');
  const sections = $$('main section[id]');
  const updateScrollUI = () => {
    const y = window.scrollY;
    header?.classList.toggle('scrolled', y > 30);
    backTop?.classList.toggle('visible', y > 500);
    let active = 'home';
    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= 150) active = section.id;
    });
    navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${active}`));
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // Small custom type cycle, independent of third-party typing libraries.
  const typed = $('.typing');
  const roles = ['Web Development', 'Digital Creativity', 'Computer Science', 'Technical Education'];
  if (typed && !reducedMotion) {
    let roleIndex = 0, charIndex = 0, deleting = false;
    const typeStep = () => {
      const word = roles[roleIndex];
      typed.textContent = word.slice(0, charIndex);
      if (!deleting && charIndex < word.length) charIndex++;
      else if (deleting && charIndex > 0) charIndex--;
      else if (!deleting) { deleting = true; window.setTimeout(typeStep, 1050); return; }
      else { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
      window.setTimeout(typeStep, deleting ? 38 : 72);
    };
    typeStep();
  } else if (typed) typed.textContent = roles[0];

  // Scroll-linked motion with GSAP when available; content remains visible without it.
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (!reducedMotion) {
      gsap.from('.hero-copy > *', { y: 24, opacity: 0, duration: .8, stagger: .09, ease: 'power3.out', delay: .12 });
      gsap.from('.hero-visual', { y: 35, opacity: 0, rotateY: -8, duration: 1.15, ease: 'power3.out', delay: .25 });
      $$('.reveal').forEach(element => {
        gsap.to(element, {
          y: 0, opacity: 1, duration: .85, ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true }
        });
      });
      gsap.to('.hero-glow', { scale: 1.25, opacity: .55, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    } else {
      $$('.reveal').forEach(element => { element.style.opacity = '1'; element.style.transform = 'none'; });
    }
  } else {
    $$('.reveal').forEach(element => { element.style.opacity = '1'; element.style.transform = 'none'; });
  }

  // Lenis smooth scrolling, synchronized with GSAP ticker.
  if (window.Lenis && !reducedMotion) {
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.1 });
    if (window.gsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  // Desktop-only custom cursor; native pointer behaviour is preserved.
  if (!touchDevice && !reducedMotion) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    if (dot && ring) {
      dot.style.opacity = ring.style.opacity = '1';
      let mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;
      window.addEventListener('mousemove', event => { mouseX = event.clientX; mouseY = event.clientY; }, { passive: true });
      const cursorFrame = () => {
        dot.style.left = `${mouseX}px`; dot.style.top = `${mouseY}px`;
        ringX += (mouseX - ringX) * .16; ringY += (mouseY - ringY) * .16;
        ring.style.left = `${ringX}px`; ring.style.top = `${ringY}px`;
        requestAnimationFrame(cursorFrame);
      };
      cursorFrame();
      $$('a,button,.category-card,.service-row').forEach(item => {
        item.addEventListener('mouseenter', () => ring.classList.add('hover'));
        item.addEventListener('mouseleave', () => ring.classList.remove('hover'));
      });
    }
  }

  // Subtle magnetic response for primary CTAs on pointer devices.
  if (!touchDevice && !reducedMotion) {
    $$('.magnetic').forEach(button => {
      button.addEventListener('mousemove', event => {
        const rect = button.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) * .08;
        const dy = (event.clientY - rect.top - rect.height / 2) * .12;
        button.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      button.addEventListener('mouseleave', () => { button.style.transform = ''; });
    });
  }

  // Three.js hero scene: a restrained gold particle field and rotating wireframe forms.
  const canvas = $('#hero-canvas');
  const hero = $('.hero');
  if (canvas && hero && window.THREE && !reducedMotion) {
    hero.insertBefore(canvas, hero.firstChild);
    let renderer, scene, camera, particleGeometry, particleMaterial, animationFrame;
    let isVisible = true;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !touchDevice, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, touchDevice ? 1.25 : 1.7));
      renderer.setSize(hero.clientWidth, hero.clientHeight, false);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(48, hero.clientWidth / hero.clientHeight, .1, 100);
      camera.position.z = 15;

      const particleCount = touchDevice ? 420 : 900;
      particleGeometry = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - .5) * 24;
        positions[i * 3 + 1] = (Math.random() - .5) * 13;
        positions[i * 3 + 2] = (Math.random() - .5) * 12;
        const gold = .45 + Math.random() * .5;
        colors[i * 3] = gold; colors[i * 3 + 1] = gold * .78; colors[i * 3 + 2] = gold * .35;
      }
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      particleMaterial = new THREE.PointsMaterial({ size: touchDevice ? .025 : .035, vertexColors: true, transparent: true, opacity: .72, depthWrite: false });
      const particles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particles);

      const goldMaterial = new THREE.MeshBasicMaterial({ color: 0xd4af37, wireframe: true, transparent: true, opacity: .24 });
      const formA = new THREE.Mesh(new THREE.IcosahedronGeometry(2.15, 1), goldMaterial);
      formA.position.set(4.5, .1, -2.5);
      scene.add(formA);
      const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xf0cf72, wireframe: true, transparent: true, opacity: .22 });
      const formB = new THREE.Mesh(new THREE.TorusKnotGeometry(1.1, .018, 110, 8, 2, 3), ringMaterial);
      formB.position.set(-5.4, -1.8, -1);
      formB.scale.setScalar(.9);
      scene.add(formB);

      let pointerX = 0, pointerY = 0;
      window.addEventListener('pointermove', event => {
        pointerX = (event.clientX / window.innerWidth - .5) * 2;
        pointerY = (event.clientY / window.innerHeight - .5) * 2;
      }, { passive: true });

      const render = () => {
        if (!isVisible) return;
        const time = performance.now() * .00025;
        particles.rotation.y = time * .18;
        particles.rotation.x = Math.sin(time) * .035;
        formA.rotation.x = time * .7; formA.rotation.y = time * .55;
        formB.rotation.x = time * .45; formB.rotation.z = -time * .35;
        camera.position.x += (pointerX * .32 - camera.position.x) * .018;
        camera.position.y += (-pointerY * .2 - camera.position.y) * .018;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
        animationFrame = requestAnimationFrame(render);
      };
      render();

      const resize = () => {
        if (!renderer) return;
        const width = hero.clientWidth, height = hero.clientHeight;
        camera.aspect = width / height; camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      window.addEventListener('resize', resize, { passive: true });
      document.addEventListener('visibilitychange', () => {
        isVisible = !document.hidden;
        if (isVisible && !animationFrame) render();
        if (!isVisible && animationFrame) { cancelAnimationFrame(animationFrame); animationFrame = null; }
      });
      window.addEventListener('pagehide', () => {
        if (animationFrame) cancelAnimationFrame(animationFrame);
        particleGeometry.dispose(); particleMaterial.dispose(); goldMaterial.dispose(); ringMaterial.dispose();
        formA.geometry.dispose(); formB.geometry.dispose(); renderer.dispose();
      }, { once: true });
    } catch (error) {
      // WebGL may be unavailable; the CSS hero remains a complete fallback.
      canvas.remove();
      if (renderer) renderer.dispose();
    }
  } else if (canvas) {
    canvas.remove();
  }

  // Lightweight pointer tilt for service cards (desktop only; no touch interference).
  if (!touchDevice && !reducedMotion) {
    $$('.category-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(850px) rotateY(${x * 7}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // Fade-and-lift the official SAFA TECH Hub mark as its showcase enters view.
  const safaLogo = $('.safa-logo-image');
  if (safaLogo && window.IntersectionObserver && !reducedMotion) {
    const logoObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          safaLogo.classList.add('logo-in-view');
          logoObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .25 });
    logoObserver.observe(safaLogo);
  }

})();
