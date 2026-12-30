// Imagens em tela cheia, em todos os projetos. O que tem data-amplia abre ao clicar, tocar ou apertar Enter: um botão com a imagem
// dentro, a própria imagem ou um quadro com vídeo. O valor é o grupo, que se passa de lado; sem valor, o grupo é a seção.
// data-src é a versão grande, quando existe, e data-mini, a miniatura.
(() => {
  'use strict';
  const $$ = (s, e = document) => [...e.querySelectorAll(s)],
    raiz = document.documentElement,
    calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const desliza = () => (calmo.matches ? 'instant' : 'smooth'),
    en = () => raiz.lang === 'en',
    T = (pt, eng) => (en() ? eng : pt);

  const foto = (b) => (b.matches('img') ? b : b.querySelector('img')),
    filme = (b) => (b.dataset.src ? null : b.querySelector('video')),
    limpa = (t) => (t || '').replace(/^(Ampliar imagem|Enlarge image): /, '');
  const descricao = (b) =>
    limpa(filme(b)?.getAttribute('aria-label') || (!filme(b) && foto(b)?.alt) || b.closest('[aria-label]')?.getAttribute('aria-label'));
  const doGrupo = (b) =>
    b.dataset.amplia
      ? $$(`[data-amplia="${b.dataset.amplia}"]`)
      : $$('[data-amplia=""]', b.closest('section')).filter((x) => x === b || x.getClientRects().length);
  function rotula() {
    for (const b of $$('[data-amplia]')) {
      const botao = b.matches('button');
      if (!botao || !b.textContent.trim()) b.setAttribute('aria-label', T('Ampliar imagem: ', 'Enlarge image: ') + descricao(b));
      if (!botao) {
        b.setAttribute('role', 'button');
        b.tabIndex = 0;
      }
    }
  }
  document.addEventListener('idioma', rotula);

  const ico = (d) =>
    '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    d +
    '</svg>';
  const seta = (c) => '<svg class="ico ' + c + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#seta"/></svg>';
  const MAIS = ico('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>'),
    MENOS = ico('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/>');
  const tela = Object.assign(document.createElement('dialog'), { className: 'lb' });
  tela.setAttribute('aria-labelledby', 'lb-title');
  tela.innerHTML =
    '<div class="lb-top"><div class="lb-meta"><p id="lb-title" class="lb-title"></p><p class="lb-count" aria-live="polite"></p></div>' +
    '<div class="lb-actions"><button type="button" class="lb-btn lb-zoom"></button><button type="button" class="lb-btn lb-close">' +
    ico('<path d="M18 6 6 18M6 6l12 12"/>') +
    '</button></div></div>' +
    '<div class="lb-stage" tabindex="-1"><img class="lb-img" alt="" decoding="async"><video class="lb-img" controls loop muted playsinline hidden></video><div class="lb-loading" aria-hidden="true"></div><div class="lb-error" hidden><p role="alert"></p><button type="button" class="lb-retry"></button></div></div>' +
    '<div class="lb-scroll-hint" aria-hidden="true"><span class="lb-scroll-hint-dot">' +
    seta('baixo') +
    '</span><span class="lb-scroll-hint-label"></span></div>' +
    '<button type="button" class="lb-nav lb-prev">' +
    seta('') +
    '</button><button type="button" class="lb-nav lb-next">' +
    seta('dir') +
    '</button><div class="lb-thumbs" role="group"></div>';
  document.body.append(tela);
  const q = (s) => tela.querySelector(s);
  const palco = q('.lb-stage'),
    img = q('img.lb-img'),
    video = q('video'),
    zoom = q('.lb-zoom'),
    fechar = q('.lb-close'),
    ant = q('.lb-prev'),
    prox = q('.lb-next'),
    faixa = q('.lb-thumbs'),
    erro = q('.lb-error'),
    dica = q('.lb-scroll-hint');
  let grupo = [],
    i = 0,
    ampliado = false,
    origem = null,
    pedido = 0;
  const alta = () => img.naturalWidth && img.naturalHeight / img.naturalWidth > 1.8;
  const mostraDica = () =>
    dica.classList.toggle('is-visible', !!alta() && palco.scrollHeight > palco.clientHeight + 4 && palco.scrollTop <= 2);

  // Ajustado: a imagem inteira cabe na tela. Ampliado: maior, com rolagem, a partir do ponto tocado.
  function aplicarZoom(x, y) {
    tela.classList.toggle('is-zoomed', ampliado);
    if (!ampliado) {
      // uma imagem pequena cresce até onde ainda fica nítida
      const s = getComputedStyle(palco),
        cabeEm = Math.min(
          (palco.clientWidth - parseFloat(s.paddingLeft) * 2) / img.naturalWidth,
          (palco.clientHeight - parseFloat(s.paddingTop) * 2) / img.naturalHeight,
          1.6,
        );
      img.style.width = cabeEm > 1 ? Math.round(img.naturalWidth * cabeEm) + 'px' : '';
      palco.scrollTo(0, 0);
    } else if (img.naturalWidth) {
      const l = palco.clientWidth,
        r = img.getBoundingClientRect();
      const fx = x == null || !r.width ? 0.5 : (x - r.left) / r.width,
        fy = y == null || !r.height ? 0 : (y - r.top) / r.height;
      img.style.width =
        Math.round(
          alta()
            ? Math.min(l, Math.max(img.naturalWidth, l * 0.6))
            : Math.max(Math.min(l, img.naturalWidth * 2.6), Math.min(img.naturalWidth, l * 2)),
        ) + 'px';
      palco.scrollLeft = Math.max(0, img.offsetWidth * fx - palco.clientWidth / 2);
      palco.scrollTop = Math.max(0, img.offsetHeight * fy - palco.clientHeight / 2);
    }
    zoom.innerHTML = ampliado ? MENOS : MAIS;
    zoom.title = ampliado ? T('Ajustar à tela (Z)', 'Fit to screen (Z)') : T('Ampliar (Z)', 'Zoom in (Z)');
    zoom.setAttribute('aria-label', zoom.title);
    zoom.setAttribute('aria-pressed', ampliado);
    mostraDica();
  }
  function marcaMini() {
    [...faixa.children].forEach((m, k) => {
      m.classList.toggle('is-active', k === i);
      m.setAttribute('aria-current', k === i);
      if (k === i) faixa.scrollTo({ left: m.offsetLeft - (faixa.clientWidth - m.offsetWidth) / 2, behavior: desliza() });
    });
  }
  function mostrar() {
    const b = grupo[i],
      meu = ++pedido;
    q('.lb-title').textContent = (!filme(b) && b.closest('figure')?.querySelector('figcaption')?.textContent.trim()) || descricao(b);
    q('.lb-count').textContent = grupo.length > 1 ? `${i + 1} / ${grupo.length}` : '';
    erro.hidden = true;
    dica.classList.remove('is-visible');
    tela.classList.add('is-loading');
    const f = filme(b);
    img.hidden = zoom.hidden = !!f;
    video.hidden = !f;
    marcaMini();
    if (f) {
      ampliado = false;
      tela.classList.remove('is-zoomed');
      img.removeAttribute('src');
      video.setAttribute('aria-label', descricao(b));
      video.poster = f.poster;
      video.onloadeddata = () => tela.classList.remove('is-loading');
      video.onerror = () => {
        if (meu !== pedido) return;
        tela.classList.remove('is-loading');
        video.hidden = true;
        erro.hidden = false;
      };
      video.src = f.currentSrc || f.src || f.dataset.src;
      video.play().catch(() => {});
      return;
    }
    video.pause();
    video.removeAttribute('src');
    img.alt = descricao(b);
    tela.dispatchEvent(new CustomEvent('imagem', { detail: b })); // a página pode juntar algo à imagem (cafeteria: numeros.js)
    img.onload = () => {
      if (meu !== pedido) return;
      tela.classList.remove('is-loading');
      ampliado = b.matches('button') && !!alta(); // pranchas e telas compridas já abrem legíveis; fotos abrem inteiras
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
    if (grupo.length > 1)
      [i + 1, i - 1].forEach((k) => {
        const g = grupo[(k + grupo.length) % grupo.length];
        if (!filme(g)) new Image().src = fonte(g);
      });
  }
  const fonte = (b) => b.dataset.src || foto(b).getAttribute('src'),
    miniatura = (b) => b.dataset.mini || filme(b)?.getAttribute('poster') || foto(b).getAttribute('src');
  const ir = (k) => {
    if (grupo.length > 1) {
      i = (k + grupo.length) % grupo.length;
      mostrar();
    }
  };
  function abrir(b) {
    grupo = doGrupo(b);
    i = grupo.indexOf(b);
    origem = b;
    ant.hidden = prox.hidden = faixa.hidden = grupo.length < 2;
    faixa.replaceChildren(
      ...grupo.map((g, k) => {
        const m = Object.assign(document.createElement('button'), { type: 'button', className: 'lb-thumb', onclick: () => ir(k) });
        m.setAttribute('aria-label', descricao(g));
        m.append(Object.assign(new Image(), { src: miniatura(g), alt: '' }));
        return m;
      }),
    );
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
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-amplia]');
    if (b) abrir(b);
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat || !e.target.matches?.('[data-amplia]:not(button)')) return;
    e.preventDefault();
    abrir(e.target);
  });
  tela.addEventListener('close', () => {
    raiz.style.overflow = '';
    img.removeAttribute('src');
    video.pause();
    video.removeAttribute('src');
    video.load();
    pedido++;
    // Quem passou as imagens volta à última que viu, não à primeira que abriu. Numa cena presa à tela, a página não se mexe.
    const volta = grupo[i]?.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ? grupo[i] : origem;
    volta?.focus({ preventScroll: volta === origem || !!volta.closest('.deck') });
  });
  fechar.onclick = () => tela.close();
  zoom.onclick = () => {
    ampliado = !ampliado;
    aplicarZoom();
  };
  ant.onclick = () => ir(i - 1);
  prox.onclick = () => ir(i + 1);
  erro.lastChild.onclick = mostrar;
  tela.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: grupo.length - 1 }[e.key];
    if (k != null) {
      e.preventDefault();
      ir(k);
    } else if (/^[zZ+=-]$/.test(e.key)) {
      e.preventDefault();
      ampliado = e.key === '-' ? false : /[+=]/.test(e.key) ? true : !ampliado;
      aplicarZoom();
    } else if (
      ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key) &&
      document.activeElement !== palco &&
      !e.target.closest('.lb-thumbs')
    )
      palco.focus({ preventScroll: true });
  });
  // Dedo: arrastar para o lado ou tocar perto da borda passa as imagens; tocar no meio amplia.
  let x0 = null,
    y0 = 0,
    dedo = null,
    arrastou = 0;
  const cabe = () => palco.scrollWidth <= palco.clientWidth + 2;
  palco.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse') return;
      if (dedo !== null && e.pointerId !== dedo) {
        x0 = null;
        return;
      } // dois dedos: é zoom do navegador
      x0 = e.clientX;
      y0 = e.clientY;
      dedo = e.pointerId;
    },
    { passive: true },
  );
  palco.addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerId === dedo) dedo = null;
      if (x0 === null || e.pointerType === 'mouse') return;
      const dx = e.clientX - x0,
        dy = e.clientY - y0,
        onde = x0 / innerWidth;
      x0 = null;
      if (grupo.length < 2 || !cabe()) return;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        arrastou = performance.now();
        ir(i + (dx < 0 ? 1 : -1));
      } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && (onde <= 0.25 || onde >= 0.75)) {
        arrastou = performance.now();
        ir(i + (onde <= 0.25 ? -1 : 1));
      }
    },
    { passive: true },
  );
  palco.addEventListener(
    'pointercancel',
    () => {
      x0 = dedo = null;
    },
    { passive: true },
  );
  palco.addEventListener('click', (e) => {
    if (performance.now() - arrastou < 350) return;
    if (e.target === img) {
      ampliado = !ampliado;
      aplicarZoom(e.clientX, e.clientY);
    } else if (e.target === palco && !ampliado) tela.close();
  });
  palco.addEventListener('scroll', mostraDica, { passive: true });
  addEventListener(
    'resize',
    () => {
      if (tela.open && img.naturalWidth) aplicarZoom();
    },
    { passive: true },
  );

  rotula();
})();
