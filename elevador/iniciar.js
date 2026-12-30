/* O WB da barra de tarefas abre um menu com todos os projetos, e os balõezinhos de dica explicam o que está debaixo do mouse. Só no computador. */
const Iniciar = (() => {
  const wb = $('#wb'),
    el = $('#menu'),
    dc = $('#dica');
  let aberto = false,
    tira = 0;
  const bt = () => HT.find((h) => h.id == 'tini')?.e;
  const tipo = (p) => t(p.g[0]) + ', ' + DADOS[p.id].ano;

  /* ---------- menu ---------- */
  function escreve() {
    wb.setAttribute('aria-label', t(E.v1));
    const cartao = (p, i) =>
      `<button type=button class=cartao data-i=${i}><span class=im><img src="../capas/${p.id}-640.webp" alt="" draggable=false>${p.vd ? `<video muted loop playsinline preload=none src="../capas/${p.id}.mp4"></video>` : ''}</span><b>${t(p.n)}</b><small>${tipo(p)}</small></button>`;
    el.setAttribute('aria-label', t(E.todos));
    el.innerHTML = `<h2>${t(E.todos)}</h2><div class=grade>${P.map(cartao).join('')}<div class=atalhos><button type=button data-v=sobre>${t(E.sobre)}</button><button type=button data-v=cont>${t(E.cont)}</button><a href="${CV()}" target=_blank rel=noopener>${L ? 'Résumé' : 'Currículo'}</a></div></div>`;
    for (const c of $$('.cartao', el)) {
      const v = $('video', c),
        on = () => v && !CALMO && (c.classList.add('vivo'), v.play().catch(() => {})),
        off = () => v && (c.classList.remove('vivo'), v.pause());
      c.addEventListener('pointerenter', on);
      c.addEventListener('pointerleave', off);
      c.addEventListener('focus', () => c.matches(':focus-visible') && on());
      c.addEventListener('blur', off);
      c.onclick = () => {
        const p = P[+c.dataset.i];
        fecha();
        vai(p.a, () => abre(+c.dataset.i));
      };
    }
    $('[data-v=sobre]', el).onclick = () => (fecha(), sobre());
    $('[data-v=cont]', el).onclick = () => (fecha(), vai(FIM, null, 1));
  }
  function abreM() {
    if (aberto || cel) return;
    aberto = true;
    clearTimeout(tira);
    some();
    el.style.setProperty('--z', Math.min(M.z, 1.25));
    const b = bt().getBoundingClientRect();
    el.style.left = b.left - 4 + 'px';
    el.style.bottom = M.VH - b.top + 5 + 'px';
    el.style.maxHeight = M.A * M.z - 14 + 'px';
    el.style.width = Math.min(860 * Math.min(M.z, 1.25), M.Wr - 60) + 'px';
    el.hidden = false;
    el.getBoundingClientRect();
    el.classList.add('on');
    bt().setAttribute('aria-expanded', 'true');
    gira();
    $('.cartao', el).focus({ preventScroll: true });
  }
  function fecha(foco) {
    if (!aberto) return;
    aberto = false;
    el.classList.remove('on');
    bt().setAttribute('aria-expanded', 'false');
    gira();
    $$('video', el).forEach((v) => v.pause());
    if (foco) bt().focus({ preventScroll: true });
    tira = setTimeout(() => (el.hidden = true), 240);
  }
  addEventListener('pointerdown', (e) => aberto && !e.target.closest('#menu') && !bt()?.contains(e.target) && fecha(), true);
  addEventListener('wheel', (e) => aberto && !e.target.closest('#menu') && fecha(), { capture: true, passive: true });
  addEventListener('resize', () => fecha());
  addEventListener(
    'keydown',
    (e) => {
      if (!aberto) return;
      const f = $$('.cartao,.atalhos>*', el),
        i = f.indexOf(document.activeElement);
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.key];
      if (e.key == 'Escape') fecha(1);
      else if (d) {
        const n = i + (i > 6 && Math.abs(d) == 4 ? d / 4 : d);
        f[lim(n, 0, f.length - 1)].focus();
      } else if (e.key == 'Tab' && ((e.shiftKey && i <= 0) || (!e.shiftKey && i == f.length - 1))) fecha(1);
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );

  /* ---------- dicas: parou o mouse, ele explica ---------- */
  const linha = (a, b) => `<i>${a}</i> ${b}`;
  const doProjeto = (p) => [
    `<b>${t(p.n)}</b>`,
    t(p.c),
    linha(L ? 'Type:' : 'Tipo:', t(p.g[0])),
    linha(L ? 'Year:' : 'Ano:', DADOS[p.id].ano) + ' &nbsp; ' + linha(L ? 'Contents:' : 'Conteúdo:', DADOS[p.id].img + ' ' + t(E.img)),
    linha(L ? 'Reading time:' : 'Leitura:', DADOS[p.id].min + ' min'),
  ];
  function texto(id) {
    const n = +id.slice(-1),
      k = id.replace(/\d$/, '');
    if (k == 'i' && n < N) return doProjeto(P[n]);
    if (k == 'm') return doProjeto(P[n]);
    if (id == 'i' + N) return [`<b>${t(E.ler)}</b>`, L ? 'Current work, city and availability.' : 'Ocupação atual, cidade e disponibilidade.', linha(L ? 'Type:' : 'Tipo:', L ? 'Text document' : 'Documento de texto')];
    if (id == 'i' + (N + 1)) return [`<b>${t(E.cv)}</b>`, L ? 'Résumé, in English. Opens in a new tab.' : 'Currículo, em português. Abre em outra aba.', linha(L ? 'Type:' : 'Tipo:', L ? 'PDF document' : 'Documento PDF')];
    const f = k == 'n' + id[1] ? id[1] : /^w[abc]$/.test(k) ? k[1] : null;
    if (f) return [t(f == 'a' ? E.min : f == 'b' ? (id == 'nb' && nota.gr ? ['Restaurar', 'Restore'] : E.max) : E.fex)];
    if (id == 'su') return [t(E.subir)];
    if (id == 'de') return [t(E.descer)];
    if (id == 'cab') return [`<b>${L ? 'Elevator' : 'Elevador'}</b>`, S < 0.5 ? t(E.mesa) : S > FIM - 0.5 ? t(E.terreo) : Math.round(S) == NA ? t(E.expl) : t(P[Math.round(S) - 1].n)];
    if (id == 'tproj') return [L ? '7 projects, one per floor' : '7 projetos, do 5º ao 1º andar'];
    if (id == 'tsobre') return [L ? 'The letter: background, skills and tastes' : 'A carta: de onde veio, o que faz e do que gosta'];
    if (id == 'tcont') return [L ? 'Email, LinkedIn and résumé' : 'E-mail, LinkedIn e currículo'];
    if (id == 'lg') return [t(E.idioma)];
    if (id == 'hr') return [new Date().toLocaleDateString(L ? 'en-US' : 'pt-BR', { dateStyle: 'full' })];
    if (id == 'tini') return [t(E.todos)];
    if (id == 'WB') return [t(E.v1)];
    return null;
  }
  // a bandeja: passar o mouse abre a conversa até aqui, por cima do que estiver na tela
  const conversa = () => `<div class=quem><b>wyll</b><i>${L ? 'on the ground floor' : 'no térreo'}</i></div>${Recado.historia().map((m) => `<p>${t(E.m[m])}</p>`).join('')}`;
  /* a notificação: cada recado novo entra pelo canto de baixo, à direita, sem cobrir o elevador, e sai sozinho */
  const av = $('#aviso');
  let sai = 0;
  const zoom = () => lim(M.z, 1, 1.3);
  const cala = () => {
    clearTimeout(sai);
    av.classList.remove('on');
  };
  function avisa(m) {
    cala();
    if (cel) return noCelular(m);
    av.innerHTML = `<div class=nt><button type=button class=ir><b>wyll</b><i>${L ? 'on the ground floor' : 'no térreo'}</i><span>${t(E.m[m])}</span></button><button type=button class=fx aria-label="${t(E.fex)}"></button></div>`;
    const b = $('#tela').getBoundingClientRect(),
      e = HT.find((q) => q.id == 'su').e.getBoundingClientRect();
    av.firstChild.style.zoom = zoom();
    av.style.right = innerWidth - Math.min(b.right, e.left) + 'px';
    av.style.bottom = innerHeight - b.bottom + M.TB * M.z + 'px';
    av.getBoundingClientRect(); // começa fora da tela
    av.classList.add('on');
    const conta = (s) => (clearTimeout(sai), (sai = setTimeout(cala, s)));
    conta(6000);
    const n = av.firstChild;
    n.onpointerenter = () => clearTimeout(sai); // com o mouse em cima ela espera
    n.onpointerleave = () => conta(1600);
    $('.ir', n).onclick = () => (cala(), vai(FIM, null, 1));
    $('.fx', n).onclick = cala;
  }
  // no celular ela desce do alto da tela, como a de um aplicativo de mensagens: tocar leva até ele, empurrar para cima dispensa
  function noCelular(m) {
    av.removeAttribute('style');
    av.innerHTML = `<button type=button class="nt fone"><span class=rs></span><span class=tx><b>wyll<i>${L ? 'now' : 'agora'}</i></b><span>${t(E.m[m])}</span></span></button>`;
    const n = av.firstChild;
    av.getBoundingClientRect();
    av.classList.add('on');
    const conta = (s) => (clearTimeout(sai), (sai = setTimeout(cala, s)));
    conta(5400);
    let y0 = null,
      d = 0;
    n.onpointerdown = (e) => {
      e.stopPropagation();
      y0 = e.clientY;
      d = 0;
      clearTimeout(sai);
      n.setPointerCapture(e.pointerId);
      n.style.transition = 'none';
    };
    n.onpointermove = (e) => {
      if (y0 == null) return;
      e.stopPropagation();
      d = e.clientY - y0;
      n.style.transform = `translateY(${d < 0 ? d : d * 0.18}px)`; // para baixo ela só cede um pouco
    };
    n.onpointerup = n.onpointercancel = (e) => {
      if (y0 == null) return;
      y0 = null;
      n.style.transition = n.style.transform = '';
      if (d < -16) cala();
      else if (Math.abs(d) < 8 && e.type == 'pointerup') (cala(), vai(FIM, null, 1));
      else conta(2600);
    };
    n.onclick = (e) => e.detail || (cala(), vai(FIM, null, 1)); // teclado e leitor de tela
  }
  addEventListener('resize', () => cel || cala());
  let id = null,
    visto = -1e9, // quando a última dica saiu: de uma para a outra não se espera de novo
    es = 0,
    fim = 0,
    px = 0,
    py = 0;
  function some() {
    clearTimeout(es);
    clearTimeout(fim);
    if (dc.classList.contains('on')) visto = performance.now();
    dc.classList.remove('on');
  }
  function mostra() {
    const cv = id == 'rec',
      x = id && !aberto && !cel && !arr && (cv ? [] : texto(id));
    if (!x || proj.hidden === false || Carta.aberta) return;
    if (cv) cala();
    dc.innerHTML = cv ? conversa() : x.map((l) => `<p>${l}</p>`).join('');
    dc.classList.toggle('conversa', cv);
    dc.classList.toggle('uma', x.length == 1);
    const z = cv ? zoom() : 1;
    dc.style.zoom = z;
    const { width: w, height: h } = dc.getBoundingClientRect(),
      b = $('#tela').getBoundingClientRect();
    let a = px + 12,
      c = py + 22;
    if (a + w > b.right - 10) a = Math.max(b.left + 10, px - w - 6);
    if (c + h > innerHeight - 8) c = py - h - 12;
    // nas pastas, a dica cola na pasta apontada, mesmo que cubra a vizinha por um instante
    if (/^i\d/.test(id) || cv) {
      const m = HT.find((q) => q.id == id).e.getBoundingClientRect();
      a = cv ? m.right - w : m.right + 4;
      c = cv ? m.top - h - 9 : lim(m.top + 6, b.top + 10, b.bottom - M.TB * M.z - h - 8);
    }
    dc.style.left = a / z + 'px';
    dc.style.top = c / z + 'px';
    dc.classList.add('on');
    if (!cv) fim = setTimeout(some, 7000);
  }
  function troca(novo) {
    if (novo == id) return;
    id = novo;
    some();
    // só quando o mouse descansa em cima: quem está de passagem não vê nada
    if (id) es = setTimeout(mostra, id == 'rec' ? 160 : performance.now() - visto < 350 ? 240 : 600);
  }
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType != 'mouse') return;
      px = e.clientX;
      py = e.clientY;
      const h = e.target.closest?.('#wb') ? 'WB' : e.target.closest?.('#bts>*') ? HT.find((q) => q.e == e.target.closest('#bts>*'))?.id : null;
      troca(h ?? null);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => troca(null));
  for (const ev of ['pointerdown', 'wheel', 'keydown', 'blur']) addEventListener(ev, () => (some(), (id = ev == 'pointerdown' || ev == 'wheel' ? id : null)), { capture: true, passive: true });
  return {
    get aberto() {
      return aberto;
    },
    escreve,
    abre: abreM,
    fecha,
    avisa,
    cala,
  };
})();
