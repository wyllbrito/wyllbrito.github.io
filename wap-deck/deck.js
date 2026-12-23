// WAP Deck: liga as animações quando cada tela chega e, no computador, faz um gesto passar uma tela.
(() => {
  'use strict';
  const deck = document.getElementById('deck'), raiz = document.documentElement;
  const telas = [...deck.querySelectorAll('.tela')], calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- animações ---------- */
  // Uma palavra letra por letra, para encaixar na grade
  function letras() {
    for (const e of deck.querySelectorAll('[data-letras]')) {
      const t = e.textContent;
      e.replaceChildren(...[...t].map((c, n) => {
        const s = Object.assign(document.createElement('span'), { textContent: c });
        s.style.cssText = `--n:${n};--gx:${[0, 2, 0, -2][n % 4]};--gy:${[-2, 0, 2, 0][n % 4]}`;
        return s;
      }));
    }
  }
  function conta(cena) {
    cena.querySelectorAll('[data-conta]').forEach((e, i) => {
      const fim = +e.dataset.conta, espera = cena.classList.contains('tela') ? 250 + i * 350 : 100, dura = 500 + fim * 22, t0 = performance.now() + espera;
      e.textContent = 0;
      const anda = t => { const k = lim((t - t0) / dura); e.textContent = Math.round(fim * (1 - (1 - k) ** 2.4)); if (k < 1) requestAnimationFrame(anda); };
      requestAnimationFrame(anda);
    });
  }
  if (!calmo && window.IntersectionObserver) {
    document.addEventListener('idioma', letras);
    deck.classList.add('anima');
    const pc = matchMedia('(min-width:900px)');
    let vigias = [];
    // Entra uma vez só. As demonstrações do produto recomeçam sempre que a tela volta.
    const entra = e => { if (e.classList.contains('vai')) return; e.classList.add('vai'); conta(e); };
    function vigia(alvos, opcoes, ao) {
      const v = new IntersectionObserver(es => es.forEach(x => ao(x.target, x.isIntersecting)), opcoes);
      alvos.forEach(a => v.observe(a));
      vigias.push(v);
    }
    function arma() {
      vigias.forEach(v => v.disconnect());
      vigias = [];
      const espera = new Map();
      // Só conta como chegada quem ficou um instante na tela: passar direto pelo menu não gasta a animação.
      const chega = (e, sim) => { clearTimeout(espera.get(e)); if (sim) espera.set(e, setTimeout(() => entra(e), 130)); };
      const partes = pc.matches ? telas : telas.flatMap(t => {
        const c = [...t.querySelectorAll('.cada')];
        return c.length ? [...c, ...[...t.querySelectorAll('[data-e]')].filter(e => !e.closest('.cada')), ...t.querySelectorAll('.palco')] : [t];
      });
      vigia(partes, pc.matches ? { threshold: .5 } : { rootMargin: '-8% 0px -22% 0px', threshold: .12 }, chega);
      vigia(telas, { rootMargin: '-30% 0px -30% 0px' }, (e, sim) => e.classList.toggle('ativa', sim));
    }
    arma();
    pc.addEventListener('change', arma);
  }
  // Depois de ver um quadrinho, o foco volta ao botão que está à vista
  document.addEventListener('close', () => { if (document.activeElement === document.body) ultimo?.focus({ preventScroll: true }); }, true);
  let ultimo = null;
  deck.addEventListener('click', e => { ultimo = e.target.closest('.ler') || ultimo; });

  /* ---------- no computador, um gesto passa uma tela ---------- */
  const fino = matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)');
  let L = [], voo = 0, mira = null;
  function passos() {
    const vh = innerHeight, y0 = scrollY;
    L = [];
    for (const t of telas) {
      const r = t.getBoundingClientRect(), y = r.top + y0;
      L.push(y);
      if (r.height > vh + 8) L.push(y + r.height - vh);
    }
    L.push(Math.min(document.getElementById('equipe').getBoundingClientRect().bottom + y0 - vh, raiz.scrollHeight - vh));
    L = L.map(Math.round);
  }
  function leva(y) {
    cancelAnimationFrame(voo);
    mira = y;
    const a = scrollY, d = y - a, t0 = performance.now(), dura = lim(420 + Math.abs(d) * .42, 480, 1050);
    const anda = t => { const k = lim((t - t0) / dura); scrollTo({ top: a + d * (1 - (1 - k) ** 3.4), behavior: 'instant' }); if (k < 1) voo = requestAnimationFrame(anda); else mira = null; };
    voo = requestAnimationFrame(anda);
  }
  // A primeira volta da roda (ou do trackpad) decide; o resto do mesmo impulso é absorvido. Fora das telas, a rolagem é a normal.
  const vale = e => !calmo && fino.matches && L.length > 1 && !e.ctrlKey && !e.defaultPrevented && !e.target.closest?.('dialog,[popover]') && (window.visualViewport?.scale || 1) < 1.02;
  const seguinte = (y, s) => s > 0 ? L.find(p => p > y + 4) : L.findLast(p => p < y - 4), fora = y => y < L[0] - 2 || y > L.at(-1) + 2;
  let tRoda = -1e4, tPasso = -1e4, rumo = 0, forte = 0, soma = 0, pico = 0, fundo = 0, andou = false, veio = false, yAntes = scrollY;
  const chega = (y, t) => { veio = false; andou = true; tPasso = t; leva(y); };
  addEventListener('wheel', e => {
    if (!vale(e) || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const d = e.deltaY * [1, 40, innerHeight][e.deltaMode], a = Math.abs(d), s = Math.sign(d), t = e.timeStamp, desde = t - tPasso;
    if (t - tRoda > 400) veio = false;
    if (s !== rumo || t - tRoda > 160 && desde > 250 || desde > 760 && (fundo < pico * .6 && a > fundo * 1.5 + 6 || a >= 80 && a === forte)) { andou = false; soma = pico = 0; }
    if (a >= pico) pico = fundo = a; else fundo = Math.min(fundo, a);
    tRoda = t; rumo = s; forte = a;
    const y = mira ?? scrollY;
    if (fora(y)) { veio = true; return; }
    if (veio) { e.preventDefault(); return chega(s > 0 ? L[0] : L.at(-1), t); }
    const p = seguinte(y, s);
    if (p == null) { if (andou) e.preventDefault(); return; }
    e.preventDefault();
    if (!andou && Math.abs(soma += d) >= 24) chega(p, t);
  }, { passive: false });
  // Quem entra embalado, vindo de fora, para na primeira tela que encontra
  addEventListener('scroll', () => {
    const y = scrollY, a = yAntes, t = performance.now();
    yAntes = y;
    if (mira != null || t - tRoda > 300 || !vale({ target: raiz })) return;
    if (rumo > 0 && a < L[0] - 2 && y >= L[0]) chega(L[0], t);
    else if (rumo < 0 && a > L.at(-1) + 2 && y <= L.at(-1)) chega(L.at(-1), t);
  }, { passive: true });
  addEventListener('keydown', e => {
    const s = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (!s || !vale(e) || e.altKey || e.metaKey || e.target.closest?.('input,select,textarea' + (e.key === ' ' ? ',button,a' : ''))) return;
    const y = mira ?? scrollY, p = seguinte(y, s);
    if (fora(y) || p == null) return;
    e.preventDefault();
    if (e.timeStamp - tPasso < (e.repeat ? 760 : 120)) return;
    tPasso = e.timeStamp;
    leva(p);
  });
  passos();
  new ResizeObserver(passos).observe(document.body);
  addEventListener('resize', passos);
})();
