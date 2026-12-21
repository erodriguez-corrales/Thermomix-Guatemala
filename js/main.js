(() => {
  'use strict';
  const WHATSAPP = '50242167945';   // número de los botones y del formulario
  const ESPERA = 2000;              // cuánto se queda quieta cada foto, en milésimas

  const d = document, html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[sitio]', e); } };
  const M = { ease: 'power3.out', easeIO: 'power3.inOut', dur: 0.95, stagger: 0.08, dist: 44, lerp: 0.1 };

  if (!hasGSAP) html.classList.remove('js');
  else {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  let lenis = null;
  if (hasGSAP && !RM && window.Lenis) {
    lenis = new Lenis({ lerp: M.lerp, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Menú y enlaces internos
  safe(() => {
    const menu = $('[data-menu]'), nav = $('[data-nav]');
    d.addEventListener('click', (e) => {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const el = d.getElementById(a.getAttribute('href').slice(1));
      if (!el) return;
      e.preventDefault(); menu.open = false;
      if (lenis) lenis.scrollTo(el.id === 'inicio' ? 0 : Math.round(el.getBoundingClientRect().top + window.scrollY - 64), { duration: 1.4 });
      else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
      history.replaceState(null, '', a.getAttribute('href'));
    });
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false; });
    const pinta = () => nav.classList.toggle('solida', scrollY > 60);
    addEventListener('scroll', pinta, { passive: true }); pinta();
  });

  // WhatsApp: cada botón con su mensaje
  const wa = (t) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
  $$('[data-wa]').forEach((a) => { a.href = wa(a.dataset.wa); });

  // Formulario
  safe(() => {
    const f = $('[data-form]'), msj = $('[data-msj]');
    const hoy = new Date(); f.fecha.min = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
    // Menús de Ubicación y Hora: muestran la opción elegida completa, en dos renglones si hace falta
    $$('.elige', f).forEach((caja) => {
      const sel = $('select', caja), ver = $('[data-elige]', caja);
      const pinta = () => { ver.textContent = sel.selectedOptions[0].textContent; ver.classList.toggle('vacio', !sel.value); };
      sel.addEventListener('change', pinta); f.addEventListener('reset', () => setTimeout(pinta)); pinta();
    });
    f.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (n) => f[n].value.trim();
      const bien = (c) => c.name === 'celular' ? c.value.replace(/\D/g, '').length >= 8 : !!c.value.trim() && c.checkValidity();
      const campos = $$('input, select', f), mal = campos.filter((c) => !bien(c));
      campos.forEach((c) => c.setAttribute('aria-invalid', mal.includes(c)));
      msj.classList.remove('ok');
      if (mal.length) { msj.textContent = mal.length > 1 ? 'Revisa los campos marcados para agendar tu demo.' : 'Revisa el campo marcado para agendar tu demo.'; mal[0].focus(); return; }
      const fecha = new Date(`${v('fecha')}T12:00`).toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const url = wa(`Hola, quiero agendar mi demo gratis de la Thermomix TM7.\n\nNombre: ${v('nombre')} ${v('apellido')}\nCorreo: ${v('correo')}\nCelular: ${v('celular')}\nUbicación: ${v('ubicacion')}\nFecha: ${fecha}\nHorario: ${v('hora')}`);
      window.open(url, '_blank', 'noopener');
      msj.classList.add('ok');
      msj.textContent = 'Envía el mensaje en WhatsApp para completar tu solicitud. ';
      const a = d.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrir WhatsApp'; msj.append(a);
    });
    $('[type=submit]', f).disabled = false;   // apagado hasta aquí: así los datos nunca viajan en la dirección
  });

  // Fotos y video: sin menú de guardar ni arrastre (dificulta la descarga, no la impide)
  ['contextmenu', 'dragstart'].forEach((t) => d.addEventListener(t, (e) => { if (e.target.closest && e.target.closest('img, video')) e.preventDefault(); }));

  // Video de portada: corre solo mientras se ve
  safe(() => {
    const video = $('[data-video]');
    if (RM || !video) return;
    new IntersectionObserver(([x]) => { if (x.isIntersecting) video.play().catch(() => {}); else video.pause(); }).observe(video);
  });

  // Base común de los carruseles: espera 2 s, pausa, dedo, teclado y solo en pantalla
  const ICO = {
    ant: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3 7 12l8.5 9"/></svg>',
    sig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3 17 12l-8.5 9"/></svg>',
    pausa: '<svg class="a" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg><svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
  };
  function motor({ root, zona, pausa, mover }) {
    let timer = 0, visible = false, encima = false, detenido = RM;
    const parar = () => { clearTimeout(timer); root.classList.remove('corre'); };
    const esperar = () => {
      parar();
      if (detenido || encima || !visible || d.hidden) return;
      void root.offsetWidth; root.classList.add('corre');
      timer = setTimeout(() => mover(1), ESPERA);
    };
    const pinta = () => { pausa.setAttribute('aria-pressed', detenido); pausa.setAttribute('aria-label', detenido ? 'Reproducir carrusel' : 'Pausar carrusel'); };
    pausa.onclick = () => { detenido = !detenido; pinta(); esperar(); };
    root.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') mover(1); if (e.key === 'ArrowLeft') mover(-1); });
    let x0 = null, arrastre = false;
    if ($('a', zona)) {   // con enlaces: espera mientras el mouse o el teclado están encima, y arrastrar no abre el enlace
      const pon = (v) => () => { encima = v; esperar(); };
      zona.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pon(true)(); });
      zona.addEventListener('pointerleave', pon(false));
      zona.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) pon(true)(); });
      zona.addEventListener('focusout', pon(false));
      zona.addEventListener('click', (e) => { if (arrastre) { e.preventDefault(); e.stopPropagation(); } }, true);
    }
    zona.addEventListener('pointerdown', (e) => { x0 = e.clientX; arrastre = false; });
    addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; arrastre = Math.abs(dx) > 10; if (Math.abs(dx) > 40) mover(dx < 0 ? 1 : -1); });
    addEventListener('pointercancel', () => { x0 = null; });
    zona.addEventListener('dragstart', (e) => e.preventDefault());
    d.addEventListener('visibilitychange', esperar);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; esperar(); }, { threshold: 0.35 }).observe(zona);
    pinta();
    return { parar, esperar };
  }

  // Carrusel de portada: una foto a la vez, se abre en círculo
  safe(() => {
    const root = $('[data-carr]'), marco = $('[data-marco]', root), fotos = $$('.carr__foto', root), puntos = $('[data-puntos]', root);
    let i = 0, z = 1, anim = null;
    $$('img', marco).forEach((m) => { m.loading = 'eager'; });
    fotos.forEach((f, n) => {
      const b = d.createElement('button');
      b.className = 'punto'; b.setAttribute('aria-label', `Ver foto ${n + 1} de ${fotos.length}`);
      b.innerHTML = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle class="n" cx="13" cy="13" r="5.5"/><circle class="p" cx="13" cy="13" r="10.5" pathLength="1"/></svg>';
      b.onclick = () => ir(n, n >= i ? 1 : -1);
      puntos.append(b);
    });
    const marca = () => $$('.punto', puntos).forEach((b, n) => b.setAttribute('aria-current', n === i));
    const m = motor({ root, zona: marco, pausa: $('[data-pausa]', root), mover: (dir) => ir(i + dir, dir) });
    function ir(n, dir) {
      n = (n + fotos.length) % fotos.length;
      if (n === i) return m.esperar();
      m.parar();
      if (anim) { anim.progress(1); m.parar(); }
      const sale = fotos[i], entra = fotos[n];
      i = n; marca();
      entra.classList.add('on'); entra.style.zIndex = ++z;
      const fin = () => { anim = null; sale.classList.remove('on'); m.esperar(); };
      if (!hasGSAP || RM) return fin();
      const x = dir > 0 ? 100 : 0;
      anim = gsap.timeline({ onComplete: fin })
        .fromTo(entra, { clipPath: `circle(0% at ${x}% 50%)` }, { clipPath: `circle(150% at ${x}% 50%)`, duration: 0.85, ease: M.easeIO }, 0)
        .fromTo($('img', entra), { scale: 1.18 }, { scale: 1, duration: 0.85, ease: M.ease }, 0);
    }
    $('[data-ant]', root).onclick = () => ir(i - 1, -1);
    $('[data-sig]', root).onclick = () => ir(i + 1, 1);
    marca();
  });

  // Tiras: accesorios, recetas y equipo. Avanzan de una en una, sin fin
  $$('[data-tira]').forEach((root) => safe(() => {
    if (!hasGSAP) return;   // sin librerías se recorren con el dedo
    const ver = $('.tira__ver', root), pista = $('.tira__pista', root);
    const originales = [...pista.children];
    if (originales.length < 5) originales.forEach((o) => { const c = o.cloneNode(true); c.setAttribute('aria-hidden', 'true'); pista.append(c); });
    const boton = (cls, html_, et) => { const b = d.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html_; b.setAttribute('aria-label', et); root.append(b); return b; };
    const nombre = root.dataset.tira;
    const ant = boton('ico ico--f ico--ant', ICO.ant, `Anterior: ${nombre}`);
    const pausa = boton('ico pausa', ICO.pausa, 'Pausar carrusel');
    const sig = boton('ico ico--f ico--sig', ICO.sig, `Siguiente: ${nombre}`);
    let tw = null;
    const centro = () => (innerWidth > 760 ? 1 : 0);
    const marca = (k) => [...pista.children].forEach((li, n) => li.classList.toggle('on', n === k));
    const paso = () => pista.children[1].offsetLeft - pista.children[0].offsetLeft;
    const m = motor({ root, zona: ver, pausa, mover });
    function mover(dir) {
      m.parar();
      if (tw) { tw.progress(1); m.parar(); }
      const dur = RM ? 0.001 : 0.7;
      if (dir > 0) {
        marca(centro() + 1);
        tw = gsap.to(pista, { x: -paso(), duration: dur, ease: M.easeIO, onComplete: () => { pista.append(pista.firstElementChild); gsap.set(pista, { x: 0 }); tw = null; m.esperar(); } });
      } else {
        pista.prepend(pista.lastElementChild); marca(centro());
        tw = gsap.fromTo(pista, { x: -paso() }, { x: 0, duration: dur, ease: M.easeIO, onComplete: () => { tw = null; m.esperar(); } });
      }
    }
    $$('img', pista).forEach((im) => { im.loading = 'eager'; });
    ant.onclick = () => mover(-1); sig.onclick = () => mover(1);
    marca(centro());
  }));

  // Tabla de cuotas: en celular se elige el plazo y aparecen los bancos que lo ofrecen
  safe(() => {
    const root = $('[data-cuotas]'), tabla = $('[data-tabla]', root), botones = $$('[data-plazo]', root).filter((b) => b !== tabla);
    const ver = (plazo, mover) => {
      botones.forEach((b) => b.setAttribute('aria-pressed', b.dataset.plazo === plazo));
      $$('tbody tr', tabla).forEach((tr) => {
        let hay = false;
        $$('td', tr).forEach((td) => { const si = td.dataset.c === plazo; td.classList.toggle('ve', si); hay = hay || si; });
        tr.classList.toggle('ve', hay);
      });
      if (!mover || !hasGSAP) return;
      ScrollTrigger.refresh();
      if (!RM) gsap.fromTo($$('tr.ve td.ve', tabla), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: M.ease, overwrite: true, clearProps: 'all' });
    };
    botones.forEach((b) => { b.onclick = () => ver(b.dataset.plazo, true); });
    ver('48');
  });

  if (!hasGSAP || RM) return;

  // FIRMA: el aro se llena como un temporizador, se abre y la TM7 se enciende
  const enVista = (el) => el.getBoundingClientRect().top < innerHeight * 0.96;
  function firmaPortada() {
    const velo = $('.velo'), maq = $('[data-maq]'), prog = '[data-aro] .prog';
    const abrir = () => Math.hypot(innerWidth, innerHeight) * 1.05;
    const centrar = () => {
      const a = maq.getBoundingClientRect(), b = velo.getBoundingClientRect();
      velo.style.setProperty('--cx', `${a.left + a.width / 2 - b.left}px`);
      velo.style.setProperty('--cy', `${a.top + a.height / 2 - b.top}px`);
    };
    centrar();
    gsap.set('[data-pieza]', { animation: 'none' });
    const tl = gsap.timeline({ defaults: { ease: M.ease } });
    tl.set(velo, { autoAlpha: 1, '--rad': '0px' }, 0)
      .fromTo('[data-aro]', { scale: 0.72, rotate: -140 }, { scale: 1, rotate: 0, duration: 1.35, ease: 'power3.inOut' }, 0)
      .fromTo(prog, { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1.15, ease: 'power2.inOut' }, 0.05)
      .fromTo(velo, { '--rad': '0px' }, { '--rad': () => `${abrir()}px`, duration: 1.05, ease: 'power3.inOut' }, 1.05)
      .set(velo, { autoAlpha: 0 }, 2.12)
      .fromTo('[data-tm7]', { autoAlpha: 0, y: 90, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.15 }, 1.15)
      .to(prog, { strokeDashoffset: -1000, duration: 1, ease: 'power2.inOut' }, 1.4)
      .fromTo('[data-luz]', { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.7 }, 1.75)
      .fromTo('[data-nav]', { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.7, clearProps: 'transform' }, 1.75);

    // Título, textos y botón: en celular cierran la entrada; si quedan más abajo, entran al llegar
    const texto = (el, de, a, cuando) => {
      if (enVista(el)) tl.fromTo(el, de, a, cuando);
      else gsap.fromTo(el, de, { ...a, scrollTrigger: { trigger: el.closest('.linea') || el, start: 'top 94%', once: true } });
    };
    texto($('[data-linea]'), { autoAlpha: 1, yPercent: 130 }, { autoAlpha: 1, yPercent: 0, duration: M.dur, ease: M.ease }, 1.55);
    $$('[data-sube]').forEach((el, n) => texto(el, { autoAlpha: 0, y: M.dist }, { autoAlpha: 1, y: 0, duration: M.dur, ease: M.ease }, 1.75 + n * M.stagger));
    texto($('[data-cta]'), { autoAlpha: 0, clipPath: 'inset(-12px 50% -12px 50% round 99px)' }, { autoAlpha: 1, clipPath: 'inset(-12px -12px -12px -12px round 99px)', duration: 0.75, ease: M.easeIO, onComplete: () => gsap.fromTo('[data-cta]', { clipPath: 'none', boxShadow: '0 0 0 0px rgba(0,172,70,.75)' }, { boxShadow: '0 0 0 26px rgba(0,172,70,0)', duration: 1, clearProps: 'boxShadow' }) }, 2.0);
    return tl;
  }

  // El aro se enciende poco a poco mientras la portada está en pantalla
  const ARO = 6;   // segundos que tarda en dar la vuelta completa
  function aroVivo() {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4, paused: true });
    tl.fromTo('[data-aro] .prog', { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: ARO, ease: 'none' })
      .to('[data-aro] .luz', { stroke: '#2BFF85', strokeWidth: 20, duration: 0.35, ease: 'power2.out', yoyo: true, repeat: 1 })
      .fromTo('[data-tm7]', { filter: 'brightness(1)' }, { filter: 'brightness(1.18)', duration: 0.35, yoyo: true, repeat: 1 }, '<')
      .to('[data-aro] .prog', { strokeDashoffset: -1000, duration: 1.1, ease: 'power2.inOut' }, '+=0.3');
    new IntersectionObserver(([e]) => { if (e.isIntersecting) tl.restart(); else tl.pause(); }, { threshold: 0.2 }).observe($('[data-maq]'));
  }

  // Cookidoo: las formas se dibujan detrás del celular
  const cookidoo = () => safe(() => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-cook]', start: 'top 72%', once: true } });
    tl.from('.cel', { y: 90, rotate: 10, opacity: 0, duration: 1.1, ease: M.ease }, 0);
    $$('.cap').forEach((l, n) => { const L = l.getTotalLength(); tl.fromTo(l, { strokeDasharray: `${L} ${L * 2}`, strokeDashoffset: -L, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 0.8, ease: M.easeIO }, 0.35 + n * 0.14); });
    tl.from('.bola', { scale: 0, transformOrigin: '50% 50%', duration: 0.7, stagger: 0.14, ease: 'back.out(1.9)' }, 0.95);
    gsap.to('.cel', { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '#cookidoo', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Tabla de cuotas: las líneas verdes bajan y las cifras aparecen plazo por plazo
  const cuotas = () => safe(() => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.cuotas__caja', start: 'top 78%', once: true } });
    if (innerWidth > 760) {
      tl.fromTo('[data-cuotas]', { '--dib': 0 }, { '--dib': 1, duration: 1.1, ease: M.easeIO }, 0)
        .from('.cuotas__t thead span', { scale: 0.6, opacity: 0, duration: 0.6, stagger: M.stagger, ease: 'back.out(1.7)' }, 0.1);
      ['12', '18', '24', '36', '48'].forEach((c, n) => tl.from(`.cuotas__t tbody td[data-c="${c}"]`, { opacity: 0, y: 18, duration: 0.5, stagger: 0.05, ease: M.ease, clearProps: 'transform' }, 0.3 + n * 0.12));
      tl.from('.cuotas__tm7', { x: 80, opacity: 0, duration: 1.1, ease: M.ease }, 0.7);
    } else tl.from('.cuotas__t tr.ve', { opacity: 0, y: 24, duration: 0.6, stagger: M.stagger, ease: M.ease, clearProps: 'transform,opacity' }, 0);
  });

  // Plan Gánatela: cada venta llena un poco más la TM7
  const ganatela = () => safe(() => {
    gsap.from('.gana__banda', { clipPath: 'inset(0 50% 0 50%)', duration: 1, ease: M.easeIO, clearProps: 'clipPath', scrollTrigger: { trigger: '.gana__banda', start: 'top 88%', once: true } });
    $$('[data-esc] li').forEach((li, n) => {
      const num = $('[data-cuenta]', li), fin = +num.dataset.cuenta, o = { v: 0 };
      const pinta = () => { num.textContent = `${Math.round(o.v * fin)}%`; li.style.setProperty('--sube', o.v); };
      pinta();
      const col = innerWidth > 960 ? n : innerWidth > 760 ? n % 3 : n % 2;
      gsap.to(o, { v: 1, duration: 1.3, delay: col * 0.16, ease: M.easeIO, onUpdate: pinta, scrollTrigger: { trigger: li, start: 'top 92%', once: true } });
    });
  });

  function alBajar() {
    const st = { trigger: '.primera', start: 'top top', end: 'bottom top', scrub: true };
    gsap.fromTo('.banda video', { scale: 1 }, { scale: 1.2, yPercent: 8, ease: 'none', scrollTrigger: st });
    gsap.fromTo('[data-aro] .luz, [data-aro] .est', { rotate: 0, svgOrigin: '200 200' }, { rotate: 70, svgOrigin: '200 200', ease: 'none', scrollTrigger: st });
    gsap.fromTo('[data-marco]', { clipPath: 'inset(12% 14% 12% 14% round 200px)' }, { clipPath: 'inset(0% 0% 0% 0% round 6px)', ease: 'none', scrollTrigger: { trigger: '[data-marco]', start: 'top 98%', end: 'top 50%', scrub: true } });
    gsap.from('[data-entra-lado] img', { xPercent: -30, rotate: -5, opacity: 0, duration: 1.3, ease: M.ease, scrollTrigger: { trigger: '[data-entra-lado]', start: 'top 80%', once: true } });
    gsap.fromTo('[data-abre]', { clipPath: 'inset(22% 22% 22% 22% round 200px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', ease: 'none', scrollTrigger: { trigger: '[data-abre]', start: 'top 95%', end: 'top 35%', scrub: true } });
    $$('.conoce__txt > p:not([data-lee]), .cuotas__pie, .gana__entrega, .acc .centro, .sub, .sub ~ p, .sub ~ .btn, [data-sube-scroll], .tira').forEach((el) => gsap.from(el, { y: M.dist, opacity: 0, duration: M.dur, ease: M.ease, clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    gsap.from('.franja h2 > span, .franja h2', { yPercent: 40, opacity: 0, duration: M.dur, stagger: 0.12, ease: M.ease, scrollTrigger: { trigger: '.franja', start: 'top 82%', once: true } });
    cookidoo(); cuotas(); ganatela();
    if (!window.SplitText) return;
    $$('[data-split]').forEach((el) => SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'renglon', autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 130, duration: M.dur, stagger: M.stagger, ease: M.ease, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) }));
    SplitText.create('[data-lee]', { type: 'words', autoSplit: true, onSplit: (s) => gsap.fromTo(s.words, { opacity: 0.22 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '[data-lee]', start: 'top 84%', end: 'bottom 58%', scrub: true } }) });
  }

  Promise.race([d.fonts ? d.fonts.ready : 0, new Promise((r) => setTimeout(r, 1200))]).then(() => {
    const ancla = location.hash.length > 1 && d.getElementById(location.hash.slice(1));
    let tl = null;
    safe(() => { tl = firmaPortada(); tl.eventCallback('onComplete', () => safe(aroVivo)); });
    if (tl) {
      let visto = false; try { visto = sessionStorage.getItem('tm7'); sessionStorage.setItem('tm7', 1); } catch (e) { /* sin memoria */ }
      if (visto) tl.timeScale(1.8);
      if (ancla || scrollY > innerHeight / 2) tl.progress(1);
      const saltar = () => { if (tl.time() < 2) tl.timeScale(4); };
      addEventListener('pointerdown', saltar); addEventListener('wheel', saltar, { passive: true });
    }
    safe(alBajar);
    ScrollTrigger.refresh();
    if (ancla && lenis) lenis.scrollTo(ancla, { offset: -64, immediate: true });
  });

  // La TM7 sigue levemente al mouse
  safe(() => {
    if (!FINE) return;
    gsap.set('[data-maq]', { perspective: 900 });
    const ry = gsap.quickTo('[data-flota]', 'rotationY', { duration: 0.8, ease: 'power2.out' });
    const rx = gsap.quickTo('[data-flota]', 'rotationX', { duration: 0.8, ease: 'power2.out' });
    $('.primera').addEventListener('pointermove', (e) => { ry((e.clientX / innerWidth - 0.5) * 12); rx((0.5 - e.clientY / innerHeight) * 5); });
  });
})();
