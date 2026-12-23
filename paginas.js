// O que as páginas da cafeteria, do TudoGostoso, do Solace e do Avança têm em comum: idioma, tema, volta ao portfólio,
// menu das partes, galerias que correm para o lado e imagens em tela cheia. O texto de cada projeto está no index.html da pasta dele.
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const raiz = document.documentElement, corpo = document.body;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const desliza = () => (calmo.matches ? 'instant' : 'smooth');
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const ler = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const en = () => raiz.lang === 'en';
  const T = (pt, eng) => (en() ? eng : pt);

  /* ---------- idioma e tema ---------- */
  const textos = $$('[data-en]').map(e => [e, e.innerHTML]);
  const rotulos = $$('[data-en-label]').map(e => [e, e.getAttribute('aria-label')]);
  const descricoes = $$('img[data-en-alt]').map(e => [e, e.alt]);
  function idioma(l) {
    raiz.lang = l === 'en' ? 'en' : 'pt-BR';
    $('#idioma').value = l;
    for (const [e, t] of textos) e.innerHTML = en() ? e.dataset.en : t;
    for (const [e, t] of rotulos) e.setAttribute('aria-label', en() ? e.dataset.enLabel : t);
    for (const [e, t] of descricoes) e.alt = en() ? e.dataset.enAlt : t;
    for (const b of $$('[data-amplia]')) b.setAttribute('aria-label', T('Ampliar imagem: ', 'Enlarge image: ') + descricao(b));
    document.dispatchEvent(new CustomEvent('idioma', { detail: l }));
  }
  $('#idioma').onchange = e => {
    // O texto muda de tamanho com o idioma: o trecho que estava na tela continua nela.
    const marco = $$('main section, main li, main figure').findLast(x => x.getBoundingClientRect().top <= innerHeight * .3);
    const antes = marco?.getBoundingClientRect().top;
    idioma(e.target.value);
    guardar('wyll-lang', e.target.value);
    if (marco && scrollY > 0) scrollBy({ top: marco.getBoundingClientRect().top - antes, behavior: 'instant' });
  };
  $('#tema').onclick = () => {
    const d = !raiz.classList.contains('dark');
    raiz.classList.toggle('dark', d);
    guardar('wyll-theme', d ? 'dark' : 'light');
  };

  /* ---------- a seta volta para onde a pessoa estava; o WB, para o início ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-volta]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    try { sessionStorage.setItem('wyll-chegada', a.dataset.volta); } catch {}
    a.classList.toggle('gira', a.dataset.volta === 'inicio');
  });

  /* ---------- menu das partes ---------- */
  // Entra no lugar do cabeçalho quando a leitura começa. Rolar para cima com vontade traz o cabeçalho de volta.
  const elos = $$('#partes a:not(.sai)'), partes = elos.map(a => $(a.hash));
  let antesY = 0, soma = 0, sobe = false, quieto = 0, pediu = 0, atual = -1;
  function vai(y) {
    quieto = performance.now() + (calmo.matches ? 150 : 3000);
    scrollTo({ top: Math.max(0, y), behavior: desliza() });
  }
  addEventListener('scrollend', () => { quieto = Math.min(quieto, performance.now() + 60); });
  function onde() {
    pediu = 0;
    if (!elos.length) return;
    const k = partes.filter(p => p.getBoundingClientRect().top < innerHeight * .4).length - 1;
    const dentro = k >= 0 && $('#rodape').getBoundingClientRect().top > innerHeight * .72;
    const y = scrollY, d = y - antesY;
    antesY = y;
    if (!dentro) { soma = 0; sobe = false; }
    else if (performance.now() < quieto) soma = 0;
    else if (d) {
      soma = Math.sign(d) === Math.sign(soma) ? soma + d : d;
      if (soma < -80) sobe = true; else if (soma > 8) sobe = false;
    }
    corpo.classList.toggle('dentro', dentro);
    corpo.classList.toggle('mostra-topo', sobe);
    if (k === atual) return;
    atual = k;
    elos.forEach((a, i) => {
      a.classList.toggle('aqui', i === k);
      if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    // No celular o menu é mais largo que a tela: a parte atual vem para o meio.
    const fita = elos[0].parentNode, a = elos[Math.max(0, k)];
    fita.scrollTo({ left: a.offsetLeft - (fita.clientWidth - a.offsetWidth) / 2, behavior: desliza() });
  }
  const pede = () => { pediu ||= requestAnimationFrame(onde); };
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', pede, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const alvo = a.hash.length > 1 && $(a.hash);
    if (!alvo) return;
    e.preventDefault();
    vai(scrollY + alvo.getBoundingClientRect().top - parseFloat(getComputedStyle(alvo).scrollMarginTop || 0));
    alvo.tabIndex = -1;
    alvo.focus({ preventScroll: true });
    history.replaceState(null, '', a.hash);
  });
  $('#volta').onclick = () => { vai(0); $('.wb').focus({ preventScroll: true }); };

  /* ---------- galerias que correm para o lado ---------- */
  $$('.galeria').forEach(g => {
    const fita = g.querySelector('.corre'), [a, b] = g.querySelectorAll('.passa'), itens = [...fita.children];
    const minis = [...g.querySelectorAll('.minis button')];
    const meio = () => fita.scrollLeft + fita.clientWidth / 2;
    const em = () => itens.reduce((m, x, i) => Math.abs(x.offsetLeft + x.offsetWidth / 2 - meio()) < Math.abs(itens[m].offsetLeft + itens[m].offsetWidth / 2 - meio()) ? i : m, 0);
    const ate = i => fita.scrollTo({ left: itens[i].offsetLeft + itens[i].offsetWidth / 2 - fita.clientWidth / 2, behavior: desliza() });
    const passo = d => fita.scrollBy({ left: d * fita.clientWidth * .85, behavior: desliza() });
    const estado = () => {
      a.disabled = fita.scrollLeft < 4;
      b.disabled = fita.scrollLeft > fita.scrollWidth - fita.clientWidth - 4;
      const i = a.disabled ? 0 : b.disabled ? itens.length - 1 : em();
      minis.forEach((m, j) => {
        m.classList.toggle('aqui', j === i);
        if (j === i) m.parentNode.scrollTo({ left: m.offsetLeft - (m.parentNode.clientWidth - m.offsetWidth) / 2, behavior: desliza() });
      });
    };
    a.onclick = () => passo(-1);
    b.onclick = () => passo(1);
    minis.forEach((m, j) => { m.onclick = () => ate(j); });
    let vez = 0;
    fita.addEventListener('scroll', () => { vez ||= requestAnimationFrame(() => { vez = 0; estado(); }); }, { passive: true });
    addEventListener('resize', estado, { passive: true });
    fita.addEventListener('load', estado, true);
    estado();
    g.passo = passo;
  });
  // As setas do teclado passam a galeria que está à vista.
  document.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || $('dialog[open]') || e.target.closest?.('input, select, textarea, .mp')) return;
    const g = $$('.galeria').find(x => { const r = x.getBoundingClientRect(); return r.top < innerHeight / 2 && r.bottom > innerHeight / 2; });
    if (g) { e.preventDefault(); g.passo(d); }
  });

  /* ---------- vídeos: só tocam perto da tela ---------- */
  const cinema = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: perto }) => {
    if (perto && !calmo.matches) v.play().catch(() => {}); else v.pause();
  }), { rootMargin: '120px' });
  $$('video[data-toca]').forEach(v => { if (calmo.matches) v.controls = true; else cinema.observe(v); });

  /* ---------- imagens em tela cheia ---------- */
  // Cada botão com data-amplia="grupo" abre a própria imagem (ou a de data-src) junto das outras do mesmo grupo.
  const descricao = b => b.querySelector('img').alt;
  const ico = d => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const seta = c => '<svg class="ico ' + c + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#seta"/></svg>';
  const MAIS = ico('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>'), MENOS = ico('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/>');
  const tela = Object.assign(document.createElement('dialog'), { className: 'lb' });
  tela.setAttribute('aria-labelledby', 'lb-title');
  tela.innerHTML = '<div class="lb-top"><div class="lb-meta"><p id="lb-title" class="lb-title"></p><p class="lb-count" aria-live="polite"></p></div>'
    + '<div class="lb-actions"><button type="button" class="lb-btn lb-zoom"></button><button type="button" class="lb-btn lb-close">' + ico('<path d="M18 6 6 18M6 6l12 12"/>') + '</button></div></div>'
    + '<div class="lb-stage" tabindex="-1"><img class="lb-img" alt="" decoding="async"><div class="lb-loading" aria-hidden="true"></div><div class="lb-error" hidden><p role="alert"></p><button type="button" class="lb-retry"></button></div></div>'
    + '<div class="lb-scroll-hint" aria-hidden="true"><span class="lb-scroll-hint-dot">' + seta('baixo') + '</span><span class="lb-scroll-hint-label"></span></div>'
    + '<button type="button" class="lb-nav lb-prev">' + seta('') + '</button><button type="button" class="lb-nav lb-next">' + seta('dir') + '</button><div class="lb-thumbs" role="group"></div>';
  corpo.append(tela);
  const q = s => tela.querySelector(s);
  const palco = q('.lb-stage'), img = q('.lb-img'), zoom = q('.lb-zoom'), fechar = q('.lb-close'), ant = q('.lb-prev'), prox = q('.lb-next'), faixa = q('.lb-thumbs'), erro = q('.lb-error'), dica = q('.lb-scroll-hint');
  let grupo = [], i = 0, ampliado = false, origem = null, pedido = 0;
  const alta = () => img.naturalWidth && img.naturalHeight / img.naturalWidth > 1.8;
  const mostraDica = () => dica.classList.toggle('is-visible', !!alta() && palco.scrollHeight > palco.clientHeight + 4 && palco.scrollTop <= 2);

  // Ajustado: a imagem inteira cabe na tela. Ampliado: maior, com rolagem, a partir do ponto tocado.
  function aplicarZoom(x, y) {
    tela.classList.toggle('is-zoomed', ampliado);
    if (!ampliado) { img.style.width = ''; palco.scrollTo(0, 0); }
    else if (img.naturalWidth) {
      const l = palco.clientWidth, r = img.getBoundingClientRect();
      const fx = x == null || !r.width ? .5 : (x - r.left) / r.width, fy = y == null || !r.height ? 0 : (y - r.top) / r.height;
      img.style.width = Math.round(alta() ? Math.min(l, Math.max(img.naturalWidth, l * .6)) : Math.max(l, Math.min(img.naturalWidth, l * 2))) + 'px';
      palco.scrollLeft = Math.max(0, img.offsetWidth * fx - palco.clientWidth / 2);
      palco.scrollTop = Math.max(0, img.offsetHeight * fy - palco.clientHeight / 2);
    }
    zoom.innerHTML = ampliado ? MENOS : MAIS;
    zoom.title = ampliado ? T('Ajustar à tela (Z)', 'Fit to screen (Z)') : T('Ampliar (Z)', 'Zoom in (Z)');
    zoom.setAttribute('aria-label', zoom.title);
    zoom.setAttribute('aria-pressed', ampliado);
    mostraDica();
  }
  function mostrar() {
    const b = grupo[i], meu = ++pedido;
    q('.lb-title').textContent = b.closest('figure')?.querySelector('figcaption')?.textContent.trim() || descricao(b);
    q('.lb-count').textContent = grupo.length > 1 ? `${i + 1} / ${grupo.length}` : '';
    erro.hidden = true;
    img.hidden = false;
    dica.classList.remove('is-visible');
    tela.classList.add('is-loading');
    img.alt = descricao(b);
    img.onload = () => {
      if (meu !== pedido) return;
      tela.classList.remove('is-loading');
      ampliado = !!alta(); // pranchas compridas já abrem na largura da tela, legíveis
      aplicarZoom();
    };
    img.onerror = () => {
      if (meu !== pedido) return;
      tela.classList.remove('is-loading');
      img.hidden = true;
      erro.hidden = false;
    };
    img.removeAttribute('src');
    img.style.width = '';
    img.src = fonte(b);
    if (img.complete && img.naturalWidth) img.onload();
    [...faixa.children].forEach((m, k) => {
      m.classList.toggle('is-active', k === i);
      m.setAttribute('aria-current', k === i);
      if (k === i) faixa.scrollTo({ left: m.offsetLeft - (faixa.clientWidth - m.offsetWidth) / 2, behavior: desliza() });
    });
    if (grupo.length > 1) [i + 1, i - 1].forEach(k => { new Image().src = fonte(grupo[(k + grupo.length) % grupo.length]); });
  }
  const fonte = b => b.dataset.src || b.querySelector('img').getAttribute('src');
  const ir = k => { if (grupo.length > 1) { i = (k + grupo.length) % grupo.length; mostrar(); } };
  function abrir(b) {
    grupo = $$(`[data-amplia="${b.dataset.amplia}"]`);
    i = grupo.indexOf(b);
    origem = b;
    ant.hidden = prox.hidden = faixa.hidden = grupo.length < 2;
    faixa.replaceChildren(...grupo.map((g, k) => {
      const m = Object.assign(document.createElement('button'), { type: 'button', className: 'lb-thumb', onclick: () => ir(k) });
      m.setAttribute('aria-label', descricao(g));
      m.append(Object.assign(new Image(), { src: g.dataset.mini || g.querySelector('img').getAttribute('src'), alt: '' }));
      return m;
    }));
    fechar.title = T('Fechar (Esc)', 'Close (Esc)');
    fechar.setAttribute('aria-label', fechar.title);
    ant.setAttribute('aria-label', T('Imagem anterior', 'Previous image'));
    prox.setAttribute('aria-label', T('Próxima imagem', 'Next image'));
    faixa.setAttribute('aria-label', T('Todas as imagens', 'All images'));
    erro.firstChild.textContent = T('Não foi possível carregar esta imagem.', 'This image could not be loaded.');
    erro.lastChild.textContent = T('Tentar novamente', 'Try again');
    q('.lb-scroll-hint-label').textContent = T('Arraste para visualizar', 'Drag to view');
    raiz.style.overflow = 'hidden';
    tela.showModal();
    fechar.focus({ preventScroll: true });
    mostrar();
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-amplia]'); if (b) abrir(b); });
  tela.addEventListener('close', () => {
    raiz.style.overflow = '';
    img.removeAttribute('src');
    pedido++;
    // Quem passou as imagens volta à última que viu, não à primeira que abriu.
    (grupo[i] || origem)?.focus({ preventScroll: grupo[i] === origem });
  });
  fechar.onclick = () => tela.close();
  zoom.onclick = () => { ampliado = !ampliado; aplicarZoom(); };
  ant.onclick = () => ir(i - 1);
  prox.onclick = () => ir(i + 1);
  erro.lastChild.onclick = mostrar;
  tela.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: grupo.length - 1 }[e.key];
    if (k != null) { e.preventDefault(); ir(k); }
    else if (/^[zZ+=-]$/.test(e.key)) { e.preventDefault(); ampliado = e.key === '-' ? false : /[+=]/.test(e.key) ? true : !ampliado; aplicarZoom(); }
    else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key) && document.activeElement !== palco && !e.target.closest('.lb-thumbs')) palco.focus({ preventScroll: true });
  });
  // Dedo: arrastar para o lado ou tocar perto da borda passa as imagens; tocar no meio amplia.
  let x0 = null, y0 = 0, dedo = null, arrastou = 0;
  const cabe = () => palco.scrollWidth <= palco.clientWidth + 2;
  palco.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    if (dedo !== null && e.pointerId !== dedo) { x0 = null; return; } // dois dedos: é zoom do navegador
    x0 = e.clientX; y0 = e.clientY; dedo = e.pointerId;
  }, { passive: true });
  palco.addEventListener('pointerup', e => {
    if (e.pointerId === dedo) dedo = null;
    if (x0 === null || e.pointerType === 'mouse') return;
    const dx = e.clientX - x0, dy = e.clientY - y0, onde = x0 / innerWidth;
    x0 = null;
    if (grupo.length < 2 || !cabe()) return;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { arrastou = performance.now(); ir(i + (dx < 0 ? 1 : -1)); }
    else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && (onde <= .25 || onde >= .75)) { arrastou = performance.now(); ir(i + (onde <= .25 ? -1 : 1)); }
  }, { passive: true });
  palco.addEventListener('pointercancel', () => { x0 = dedo = null; }, { passive: true });
  palco.addEventListener('click', e => {
    if (performance.now() - arrastou < 350) return;
    if (e.target === img) { ampliado = !ampliado; aplicarZoom(e.clientX, e.clientY); }
    else if (e.target === palco && !ampliado) tela.close();
  });
  palco.addEventListener('scroll', mostraDica, { passive: true });
  addEventListener('resize', () => { if (tela.open && ampliado) aplicarZoom(); }, { passive: true });

  idioma(ler('wyll-lang') === 'en' ? 'en' : 'pt');
  onde();
})();
