// Páginas de projeto: tudo vem de projetos.json (Pages CMS).
// Sem páginas fixas, listas de mídia ou textos específicos de projeto neste arquivo.
// Também contém a galeria e o visualizador em tela cheia usados por todas as páginas.
(function () {
  'use strict';
  let projetos = [];
  let atual = null;
  let voltou = false;
  let carregado = false;
  let falhou = false;
  let imagens = [];      // todas as imagens da página atual, na ordem em que aparecem

  const H2 = 'text-3xl md:text-4xl font-bold font-display text-balance';
  const MOLDURA = 'bleed overflow-hidden rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/30';
  // Mesma moldura, sem o "bleed": nos slides cada item já tem a própria
  // largura controlada (86vw no mobile, auto no desktop), e o bleed (que força
  // largura de respiro total) brigava com isso e distorcia o tamanho real.
  const MOLDURA_SLIDE = 'overflow-hidden rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/30';

  const T = k => (translations[currentLang] || translations.pt)[k] || translations.pt[k] || '';
  const t = c => typeof c === 'string' ? c : (c ? (c[currentLang] || c.pt || '') : '');
  const mensagens = {
    pt: { ausente: 'Projeto não encontrado.', erro: 'Não foi possível carregar este projeto.', repetir: 'Tentar novamente', bloco: 'Não foi possível exibir este bloco.', youtube: 'Ver no YouTube', novaAba: ' (abre em nova aba)', de: ' de ', capitulos: 'Capítulos' },
    en: { ausente: 'Project not found.', erro: 'This project could not be loaded.', repetir: 'Try again', bloco: 'This block could not be displayed.', youtube: 'Watch on YouTube', novaAba: ' (opens in a new tab)', de: ' of ', capitulos: 'Chapters' }
  };
  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };
  function fitHeadingOneLine(heading, baseSize, minSize) {
    // Evita o título da página quebrar em duas linhas desalinhadas no mobile:
    // reduz a fonte até caber numa linha só. Se nem no tamanho mínimo couber,
    // volta a deixar o navegador quebrar normalmente em vez de ficar minúsculo.
    heading.style.whiteSpace = 'nowrap';
    heading.style.fontSize = '';
    if (window.matchMedia('(min-width: 768px)').matches) { heading.style.whiteSpace = ''; return; }
    const available = heading.clientWidth;
    if (!available) { heading.style.whiteSpace = ''; return; }
    let size = baseSize;
    heading.style.fontSize = size + 'px';
    while (heading.scrollWidth > available && size > minSize) {
      size -= 1;
      heading.style.fontSize = size + 'px';
    }
    if (heading.scrollWidth > available) { heading.style.whiteSpace = ''; heading.style.fontSize = ''; }
  }
  const icone = d => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const ICONES = {
    fechar: icone('<path d="M18 6 6 18M6 6l12 12"/>'),
    ampliar: icone('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'),
    zoomMais: icone('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>'),
    zoomMenos: icone('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/>')
  };
  // Imgur oferece versões menores pelo sufixo do arquivo: m = 320 px, l = 640 px, h = 1024 px.
  const imgur = (url, tamanho) => typeof url === 'string'
    ? url.replace(/^(https:\/\/i\.imgur\.com\/[A-Za-z0-9]{7})(\.(?:jpe?g|png|webp))$/i, '$1' + tamanho + '$2')
    : url;
  const movimento = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  const view = el('div', 'hidden min-h-screen py-24 px-6 md:px-12 max-w-5xl mx-auto');
  view.id = 'view-dinamica';
  document.querySelector('main').appendChild(view);

  function secao(b) {
    const s = el('section', 'mb-20 space-y-6');
    if (t(b.titulo)) s.appendChild(el('h2', H2, t(b.titulo)));
    return s;
  }

  // Registra uma imagem no visualizador e devolve sua posição.
  // pos/total contam dentro da seção, para o visualizador mostrar o mesmo número da galeria.
  function registrar(src, alt, titulo, pos = 1, total = 1) {
    imagens.push({ src, alt, titulo, pos, total });
    return imagens.length - 1;
  }

  function blocoImagem(b) {
    if (typeof b.imagem !== 'string' || !b.imagem) return null;
    const s = secao(b);
    const alt = t(b.alt) || t(b.titulo) || t(atual.titulo);
    const indice = registrar(b.imagem, alt, t(b.titulo) || t(atual.titulo));
    const botao = el('button', MOLDURA + ' block w-full p-0 zoomable');
    botao.type = 'button';
    botao.dataset.indice = indice;
    botao.setAttribute('aria-label', T('viewer-enlarge') + ': ' + alt);
    const img = el('img', 'w-full h-auto block');
    img.src = b.imagem;
    img.alt = alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    botao.appendChild(img);
    botao.addEventListener('click', () => visualizador.abrir(indice, botao));
    s.appendChild(botao);
    return s;
  }

  // Sequência de imagens grandes, empilhadas com pouco espaço entre si,
  // para rolagem contínua (ao estilo Behance) em vez de um carrossel com next/prev.
  // Cada item é uma URL de imagem, ou { video: "caminho.mp4" } para um clipe inline
  // (sem áudio, em loop) — não entra na contagem do visualizador, que é só de fotos.
  function blocoSequencia(b) {
    const itens = Array.isArray(b.imagens)
      ? b.imagens.filter(it => typeof it === 'string' ? !!it : (it && typeof it === 'object' && typeof it.video === 'string' && it.video))
      : [];
    if (!itens.length) return null;
    const titulo = t(b.titulo) || t(atual.titulo);
    const total = itens.filter(it => typeof it === 'string').length;
    const s = secao(b);
    // fundo: "escuro" emoldura a sequência num painel escuro de palco, sinalizando
    // que o conteúdo principal da página está ali dentro (usado no case da cafeteria).
    const escuro = b.fundo === 'escuro';
    const classeMoldura = escuro
      ? 'overflow-hidden rounded-xl border border-white/10 shadow-xl shadow-black/30'
      : MOLDURA;
    const pilha = el('div', escuro ? 'max-w-4xl mx-auto space-y-6 md:space-y-10' : 'space-y-3');
    let pos = 0;
    itens.forEach(item => {
      if (typeof item === 'string') {
        const url = item;
        pos += 1;
        const alt = titulo + ' - ' + T('slide-label') + ' ' + pos;
        const indice = registrar(url, alt, titulo, pos, total);
        const botao = el('button', classeMoldura + ' block w-full p-0 zoomable');
        botao.type = 'button';
        botao.dataset.indice = indice;
        botao.setAttribute('aria-label', T('viewer-enlarge') + ': ' + alt);
        const img = el('img', 'w-full h-auto block');
        img.src = url;
        img.alt = alt;
        img.loading = 'lazy';
        img.decoding = 'async';
        botao.appendChild(img);
        botao.addEventListener('click', () => visualizador.abrir(indice, botao));
        pilha.appendChild(botao);
      } else {
        const moldura = el('div', classeMoldura + ' relative block w-full md:flex-1');
        const video = el('video', 'w-full h-auto block');
        video.src = item.video;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.setAttribute('aria-label', titulo + ' - ' + T('demo-label'));
        moldura.appendChild(video);

        // Legenda e botões ficam ao lado do vídeo como HTML de verdade (não
        // desenhados dentro do próprio clipe): assim traduzem com o resto do
        // site e continuam clicáveis/legíveis em qualquer idioma ou tamanho.
        const legenda = item.legenda;
        const botoesDados = Array.isArray(item.botoes)
          ? item.botoes.filter(bt => bt && typeof bt.link === 'string' && bt.link && t(bt.titulo))
          : [];
        // Visual sóbrio e monocromático, igual ao das próprias telas/mockups
        // da sequência (sans bold, preto e branco) — não o verde/serifado do
        // portfólio, que destoaria bem no meio do "clipe" e surpreenderia.
        const corTexto = escuro ? 'text-neutral-300' : 'text-neutral-600 dark:text-neutral-400';
        const corTitulo = escuro ? 'text-white' : 'text-neutral-900 dark:text-white';
        const btnPrimario = escuro
          ? 'bg-white text-neutral-900 hover:bg-neutral-200'
          : 'bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200';
        const btnSecundario = escuro
          ? 'border border-white/40 text-white hover:border-white hover:bg-white/10'
          : 'border border-neutral-900/30 text-neutral-900 hover:border-neutral-900 dark:border-white/30 dark:text-white dark:hover:border-white';
        let painel = null;
        if ((legenda && (t(legenda.titulo) || t(legenda.texto))) || botoesDados.length) {
          painel = el('div', 'mt-6 md:mt-0 md:flex-1 md:max-w-sm');
          if (legenda && t(legenda.titulo)) {
            painel.appendChild(el('h3', 'font-sans text-xl md:text-2xl font-extrabold mb-3 ' + corTitulo, t(legenda.titulo)));
          }
          if (legenda && t(legenda.texto)) {
            painel.appendChild(el('p', corTexto + ' text-sm leading-relaxed mb-6', t(legenda.texto)));
          }
          if (botoesDados.length) {
            const acoes = el('div', 'flex flex-wrap items-center gap-3');
            botoesDados.forEach((bt, i) => {
              const a = el('a', 'inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold transition-colors ' + (i === 0 ? btnPrimario : btnSecundario), t(bt.titulo).replace(/[↗→]/gu, '').trim());
              a.insertAdjacentHTML('beforeend', seta('fora'));
              a.href = bt.link;
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
              acoes.appendChild(a);
            });
            painel.appendChild(acoes);
          }
        }

        if (painel) {
          const bloco = el('div', 'md:flex md:items-center md:gap-10');
          bloco.append(moldura, painel);
          pilha.appendChild(bloco);
        } else {
          pilha.appendChild(moldura);
        }
      }
    });
    if (escuro) {
      const painel = el('div', 'bleed bg-neutral-900 py-16 md:py-20 px-6 md:px-10');
      painel.appendChild(pilha);
      s.appendChild(painel);
    } else {
      s.appendChild(pilha);
    }
    return s;
  }

  // Sequência de imagens lado a lado, com rolagem horizontal (em vez de
  // empilhadas verticalmente): usado quando as fotos já são bem largas e
  // ganham mais em ficar uma ao lado da outra, como um filminho — caso do
  // SKAMBAL, onde as fotos de skate são todas no formato widescreen.
  function blocoSlides(b) {
    const itens = Array.isArray(b.imagens)
      ? b.imagens.filter(it => typeof it === 'string' ? !!it : (it && typeof it === 'object' && typeof it.video === 'string' && it.video))
      : [];
    if (!itens.length) return null;
    const titulo = t(b.titulo) || t(atual.titulo);
    const total = itens.filter(it => typeof it === 'string').length;
    const s = secao(b);
    const palco = el('div', 'slides-rail');
    const trilho = el('div', 'slides-track');
    const previa = el('div', 'slides-preview');
    const miniaturas = [];
    let pos = 0;
    itens.forEach(item => {
      if (typeof item === 'string') {
        const url = item;
        pos += 1;
        const alt = titulo + ' - ' + T('slide-label') + ' ' + pos;
        const indice = registrar(url, alt, titulo, pos, total);
        const botao = el('button', MOLDURA_SLIDE + ' block p-0 zoomable');
        botao.type = 'button';
        botao.dataset.indice = indice;
        botao.setAttribute('aria-label', T('viewer-enlarge') + ': ' + alt);
        const img = el('img');
        img.src = url;
        img.alt = alt;
        img.loading = 'lazy';
        img.decoding = 'async';
        botao.appendChild(img);
        botao.addEventListener('click', () => visualizador.abrir(indice, botao));
        trilho.appendChild(botao);

        const mini = el('button', 'slides-preview-thumb');
        mini.type = 'button';
        mini.setAttribute('aria-label', alt);
        const miniImg = el('img');
        miniImg.src = url;
        miniImg.alt = '';
        miniImg.loading = 'lazy';
        miniImg.decoding = 'async';
        mini.appendChild(miniImg);
        mini.addEventListener('click', () => botao.scrollIntoView({ behavior: movimento(), inline: 'center', block: 'nearest' }));
        previa.appendChild(mini);
        miniaturas.push(mini);
      } else {
        const moldura = el('div', MOLDURA_SLIDE + ' relative block');
        const video = el('video');
        video.src = item.video;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.setAttribute('aria-label', titulo + ' - ' + T('demo-label'));
        moldura.appendChild(video);
        trilho.appendChild(moldura);
        miniaturas.push(null);
      }
    });
    palco.appendChild(trilho);

    // Setas de navegação: só pra quem usa mouse — no toque o próprio gesto
    // de arrastar já rola a trilha.
    const deslocar = dir => trilho.scrollBy({ left: dir * trilho.clientWidth * .85, behavior: movimento() });
    const anterior = el('button', 'slides-nav slides-nav-prev paper-btn');
    anterior.type = 'button';
    anterior.innerHTML = seta('esq');
    anterior.setAttribute('aria-label', T('viewer-prev'));
    anterior.addEventListener('click', () => deslocar(-1));
    const proxima = el('button', 'slides-nav slides-nav-next paper-btn');
    proxima.type = 'button';
    proxima.innerHTML = seta('dir');
    proxima.setAttribute('aria-label', T('viewer-next'));
    proxima.addEventListener('click', () => deslocar(1));
    palco.append(anterior, proxima);

    // Realça na prévia o slide que está mais visível na trilha.
    if ('IntersectionObserver' in window) {
      const observador = new IntersectionObserver(entradas => {
        entradas.forEach(entrada => {
          const indice = Array.prototype.indexOf.call(trilho.children, entrada.target);
          if (indice === -1 || !miniaturas[indice]) return;
          miniaturas[indice].classList.toggle('is-active', entrada.intersectionRatio > .6);
        });
      }, { root: trilho, threshold: [0, .6, 1] });
      Array.from(trilho.children).forEach(filho => observador.observe(filho));
    }

    s.append(palco, previa);
    s.deslocar = deslocar;
    return s;
  }

  // Leitor: os slides de um documento, um por vez, com atalhos para cada capítulo (como o e-book da Elaine).
  function blocoLivro(b) {
    const caps = (Array.isArray(b.capitulos) ? b.capitulos : [])
      .map(c => ({ nome: t(c && c.nome), imagens: [].concat((c && c.imagens) || []).filter(u => typeof u === 'string' && u) }))
      .filter(c => c.nome && c.imagens.length);
    if (!caps.length) return null;
    const titulo = t(b.titulo) || t(atual.titulo);
    const s = el('section', 'livro mb-20');
    s.setAttribute('aria-label', titulo);
    const paginas = caps.flatMap((c, k) => c.imagens.map((url, j) => ({ url, k, nome: c.nome + (c.imagens.length > 1 ? ' ' + (j + 1) : '') })));
    const total = paginas.length;

    const cabeca = el('div', 'livro-cabeca');
    const conta = el('span', 'livro-conta');
    conta.setAttribute('aria-live', 'polite');
    const lupa = el('button', 'paper-btn livro-lupa text-accent');
    lupa.type = 'button';
    lupa.innerHTML = ICONES.zoomMais;
    lupa.setAttribute('aria-label', T('viewer-enlarge'));
    const lado = el('div', 'livro-lado');
    lado.append(conta, lupa);
    cabeca.append(el('h2', H2, titulo), lado);

    const faixa = el('div', 'livro-caps');
    faixa.setAttribute('role', 'group');
    faixa.setAttribute('aria-label', mensagens[currentLang].capitulos);
    const primeira = caps.map((c, k) => paginas.findIndex(x => x.k === k));
    faixa.append(...caps.map((c, k) => {
      const chip = el('button', 'livro-cap', c.nome);
      chip.type = 'button';
      chip.addEventListener('click', () => ir(primeira[k], 'auto'));
      return chip;
    }));

    const quadro = el('div', 'slides-rail livro-quadro');
    const fita = el('div', 'livro-fita');
    fita.tabIndex = 0;
    fita.setAttribute('role', 'group');
    fita.setAttribute('aria-label', titulo);
    const indices = [];
    paginas.forEach((x, n) => {
      const alt = titulo + ': ' + x.nome;
      indices.push(registrar(x.url, alt, titulo + ' · ' + caps[x.k].nome, n + 1, total));
      imagens[indices[n]].segue = () => ir(n, 'auto');
      const folha = el('div', 'zoomable');
      const img = el('img');
      img.src = x.url;
      img.alt = alt;
      img.width = 1390;
      img.height = 782;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('click', () => visualizador.abrir(indices[n], lupa));
      folha.appendChild(img);
      fita.appendChild(folha);
    });

    const onde = () => Math.max(0, Math.min(total - 1, Math.round(fita.scrollLeft / (fita.clientWidth || 1))));
    const ir = (n, modo = movimento()) => fita.scrollTo({ left: Math.max(0, Math.min(total - 1, n)) * fita.clientWidth, behavior: modo === 'auto' ? 'instant' : modo });
    const botao = (lado, dir, rotulo) => {
      const x = el('button', 'livro-seta livro-seta-' + lado + ' paper-btn text-accent');
      x.type = 'button';
      x.innerHTML = seta(lado);
      x.setAttribute('aria-label', T(rotulo));
      x.addEventListener('click', () => ir(onde() + dir));
      return x;
    };
    const ant = botao('esq', -1, 'viewer-prev'), prox = botao('dir', 1, 'viewer-next');
    let n = -1;
    const marcar = () => {
      if (!fita.clientWidth || onde() === n) return;
      n = onde();
      conta.textContent = (n + 1) + mensagens[currentLang].de + total;
      ant.disabled = n === 0;
      prox.disabled = n === total - 1;
      [...faixa.children].forEach((c, k) => {
        const ativo = k === paginas[n].k;
        if (ativo && !c.classList.contains('is-active')) faixa.scrollTo({ left: c.offsetLeft - (faixa.clientWidth - c.offsetWidth) / 2, behavior: movimento() });
        c.classList.toggle('is-active', ativo);
        c.setAttribute('aria-pressed', String(ativo));
      });
    };
    fita.addEventListener('scroll', marcar, { passive: true });
    // Girar o celular muda a largura de cada slide: o leitor continua no mesmo.
    let largura = 0;
    new ResizeObserver(() => {
      if (fita.clientWidth === largura) return;
      const mesmo = Math.max(0, n);
      largura = fita.clientWidth;
      ir(mesmo, 'auto');
      n = -1;
      marcar();
    }).observe(fita);
    lupa.addEventListener('click', () => visualizador.abrir(indices[Math.max(0, n)], lupa));

    quadro.append(fita, ant, prox);
    s.append(cabeca);
    if (t(b.texto)) s.append(el('p', 'livro-linha text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed', semPartir(t(b.texto))));
    s.append(faixa, quadro);
    s.deslocar = dir => ir(onde() + dir);
    return s;
  }

  const codigoYoutube = v => (String(v || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})|^([\w-]{11})$/) || []).slice(1).find(Boolean);

  function blocoVideo(b) {
    const codigo = codigoYoutube(b.youtube);
    if (!codigo) return null;
    const s = secao(b);
    const cx = el('div', 'overflow-hidden rounded-2xl bg-neutral-200 dark:bg-neutral-900 aspect-video border border-neutral-200/80 dark:border-neutral-800/80 relative');
    const f = el('iframe', 'w-full h-full absolute inset-0 border-0');
    f.src = 'https://www.youtube-nocookie.com/embed/' + codigo;
    f.title = t(b.titulo) || t(atual.titulo);
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    f.loading = 'lazy';
    cx.appendChild(f);
    s.appendChild(cx);
    return s;
  }

  // Tela contínua: um projeto inteiro numa imagem só, montada por uma pasta própria do site
  // (tela.js e tela.css). Os arquivos só são baixados quando a página é aberta.
  const VERSAO_TELA = '2';
  const telas = {};
  function blocoTela(b) {
    const pasta = String(b.pasta || '');
    if (!/^[\w-]+\/$/.test(pasta)) return null;
    const s = el('section', 'av');
    const idioma = currentLang;
    telas[pasta] ||= new Promise((pronto, falha) => {
      const folha = el('link');
      folha.rel = 'stylesheet';
      folha.href = pasta + 'tela.css?v=' + VERSAO_TELA;
      const estilo = new Promise(r => { folha.onload = folha.onerror = r; });
      const script = el('script');
      script.src = pasta + 'tela.js?v=' + VERSAO_TELA;
      script.onload = () => estilo.then(pronto);
      script.onerror = falha;
      document.head.append(folha, script);
    });
    telas[pasta].then(() => { if (s.isConnected) window.telaAvanca(s, idioma); }).catch(() => {
      delete telas[pasta];
      const aviso = el('p', 'project-status', mensagens[idioma].bloco);
      aviso.setAttribute('role', 'alert');
      s.replaceWith(aviso);
    });
    const codigo = codigoYoutube(b.youtube);
    if (!codigo) return s;
    const junto = document.createDocumentFragment();
    const linha = el('p', 'ver-video');
    const link = el('a', '', mensagens[idioma].youtube);
    link.href = 'https://www.youtube.com/watch?v=' + codigo;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.insertAdjacentHTML('beforeend', seta('fora') + '<span class="visually-hidden">' + mensagens[idioma].novaAba + '</span>');
    linha.appendChild(link);
    junto.append(s, linha);
    return junto;
  }

  function blocoTexto(b) {
    const paragrafos = semPartir(t(b.texto)).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    if (!paragrafos.length && !t(b.titulo)) return null;
    const s = secao(b);
    paragrafos.forEach(par => {
      s.appendChild(el('p', b.rodape ? 'nota-rodape' : 'text-lg md:text-xl text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal max-w-3xl', par));
    });
    return s;
  }

  // Gesto horizontal: chama mover(-1 | 1) e evita que o toque vire clique.
  // Em telas de toque, um toque (sem arrastar) perto da borda esquerda/direita também navega,
  // como em visualizadores de stories, mas só quando o alvo tem mais de uma imagem
  // (alvo.dataset.multiplo = '1'); em imagem única, o toque não navega, só o scroll normal.
  function deslizar(alvo, mover, podeDeslizar) {
    let x0 = null, y0 = 0, id = null;
    alvo.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || (podeDeslizar && !podeDeslizar())) return;
      x0 = e.clientX; y0 = e.clientY; id = e.pointerId;
    }, { passive: true });
    alvo.addEventListener('pointerup', e => {
      if (x0 === null || e.pointerId !== id) return;
      const dx = e.clientX - x0, dy = e.clientY - y0, toqueX = x0;
      x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        alvo.dataset.arrastou = '1';
        setTimeout(() => delete alvo.dataset.arrastou, 350);
        mover(dx < 0 ? 1 : -1);
        return;
      }
      if (e.pointerType === 'touch' && alvo.dataset.multiplo === '1' && Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        const r = alvo.getBoundingClientRect();
        const fracao = (toqueX - r.left) / r.width;
        if (fracao <= .25 || fracao >= .75) {
          alvo.dataset.arrastou = '1';
          setTimeout(() => delete alvo.dataset.arrastou, 350);
          mover(fracao <= .25 ? -1 : 1);
        }
      }
    }, { passive: true });
    alvo.addEventListener('pointercancel', () => { x0 = null; }, { passive: true });
  }

  // A prévia do convite: vídeo mudo em duas proporções, baixado só quando o cartão se aproxima da tela.
  // Fora da tela ele para, e quem pede menos movimento vê a imagem parada.
  function cenaConvite(x) {
    const estreita = matchMedia('(max-width: 1279px)');
    const calma = matchMedia('(prefers-reduced-motion: reduce)');
    const video = el('video', 'convite-cena');
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none', tabIndex: -1, disablePictureInPicture: true });
    video.setAttribute('aria-hidden', 'true');
    let perto = false;
    const vestir = () => {
      const base = x.endereco + x.cena + (estreita.matches ? '-cel' : '-pc');
      video.poster = base + '.webp';
      if (!perto || calma.matches) { video.pause(); return; }
      if (video.getAttribute('src') !== base + '.mp4') video.src = base + '.mp4';
      video.play().catch(() => {});
    };
    estreita.addEventListener('change', vestir);
    calma.addEventListener('change', vestir);
    vestir();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { perto = e.isIntersecting; vestir(); }, { rootMargin: '120px' }).observe(video);
    } else { perto = true; vestir(); }
    return video;
  }

  // Convite para a versão interativa do projeto, numa pasta própria do site. O cartão inteiro
  // abre a versão; a frase menor leva aos slides, que seguem logo abaixo.
  function blocoConvite(x) {
    if (!x || !/^[\w-]+\/$/.test(x.endereco || '')) return null;
    const cartao = el('section', 'convite bleed');
    if ('IntersectionObserver' in window) {
      cartao.classList.add('espera');
      const chegada = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        cartao.classList.replace('espera', 'chegou');
        chegada.disconnect();
      }, { threshold: .25 });
      chegada.observe(cartao);
    }
    if (/^#[0-9a-f]{6}$/i.test(x.cor || '')) cartao.style.setProperty('--cor', x.cor);
    const texto = el('div', 'convite-texto');
    const link = el('a', 'convite-botao', t(x.botao));
    link.href = x.endereco;
    link.insertAdjacentHTML('beforeend', seta('dir'));
    link.addEventListener('click', () => { try { sessionStorage.setItem('wyll-convite', Math.round(scrollY)); } catch {} });
    texto.append(el('h2', 'font-display', t(x.titulo)), el('p', '', semPartir(t(x.texto))), link);
    if (t(x.nota)) {
      const nota = el('button', 'convite-nota', t(x.nota));
      nota.type = 'button';
      nota.addEventListener('click', () => {
        const topo = cartao.nextElementSibling.getBoundingClientRect().top + scrollY - 100;
        window.scrollTo({ top: topo, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      });
      texto.appendChild(nota);
    }
    cartao.appendChild(texto);
    if (/^[\w-]+$/.test(x.cena || '')) cartao.prepend(cenaConvite(x));
    return cartao;
  }

  function desenhar() {
    const p = atual;
    imagens = [];
    view.replaceChildren();

    const cab = el('header', 'mb-16 border-b border-neutral-200/80 dark:border-neutral-800/80 pb-12');
    const etiquetas = (Array.isArray(p.tag) ? p.tag : [p.tag]).map(t).filter(Boolean);
    if (etiquetas.length) {
      const linha = el('div', 'tags-row flex flex-nowrap gap-2 mt-8 overflow-x-auto');
      etiquetas.forEach(x => linha.appendChild(el('span', 'tag-pill px-5 py-2 rounded-full border border-accent/30 text-accent text-xs font-semibold whitespace-nowrap', x)));
      cab.appendChild(linha);
    }
    const h1 = el('h1', 'text-5xl md:text-7xl font-bold font-display mt-6 mb-6 text-balance', t(p.titulo));
    cab.appendChild(h1);
    if (t(p.descricao)) cab.appendChild(el('p', 'text-lg md:text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl leading-relaxed font-normal', semPartir(t(p.descricao))));
    view.appendChild(cab);
    fitHeadingOneLine(h1, 48, 18);

    const infos = [['label-role', p.info?.papel], ['label-year', p.info?.ano], ['label-scope', p.info?.escopo]].filter(([, value]) => t(value));
    if (infos.length) {
      const caixa = el('section', 'paper mb-16 grid grid-cols-1 md:grid-cols-3 gap-8 p-8 rounded-2xl');
      infos.forEach(([k, v]) => {
        const d = el('div');
        d.append(
          el('h2', 'font-sans text-xs tracking-widest font-bold text-accent mb-2', T(k)),
          el('p', 'text-sm md:text-base font-semibold', t(v))
        );
        caixa.appendChild(d);
      });
      view.appendChild(caixa);
    }

    const convite = blocoConvite(p.experiencia);
    if (convite) view.appendChild(convite);

    (Array.isArray(p.blocos) ? p.blocos : []).forEach((b, i) => {
      if (!b || typeof b !== 'object') return;
      const fabrica = { imagem: blocoImagem, sequencia: blocoSequencia, slides: blocoSlides, livro: blocoLivro, video: blocoVideo, tela: blocoTela, texto: blocoTexto }[b.bloco];
      try {
        const secaoPronta = fabrica && fabrica(b, i);
        if (secaoPronta) view.appendChild(secaoPronta);
      } catch (error) {
        const feedback = el('p', 'project-status', mensagens[currentLang].bloco);
        feedback.setAttribute('role', 'alert');
        view.appendChild(feedback);
        console.warn('Bloco do CMS não pôde ser exibido:', error);
      }
    });

    // Fim da página: o mesmo botão da página da Elaine.
    const rodape = el('div', 'mt-16 pt-10 border-t border-neutral-200/80 dark:border-neutral-800/80 text-center');
    const topo = el('button', 'paper-btn inline-flex min-h-[44px] items-center gap-2.5 rounded-xl pl-4 pr-5 text-xs font-bold tracking-widest text-accent');
    topo.type = 'button';
    topo.innerHTML = seta('cima');
    topo.append(el('span', '', T('back-to-top')));
    topo.addEventListener('click', () => window.scrollTo({ top: 0, behavior: movimento() }));
    rodape.appendChild(topo);
    view.appendChild(rodape);

    atualizarBotaoTopo();
  }

  // Atalho para quem usa o teclado: as setas laterais passam os slides que estão à vista.
  document.addEventListener('keydown', e => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!dir || !atual || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]') || e.target.closest?.('input, select, textarea')) return;
    const meio = innerHeight / 2;
    const alvo = Array.from(view.children).filter(s => s.deslocar).find(s => {
      const r = s.querySelector('.slides-rail').getBoundingClientRect();
      return r.top < meio + 120 && r.bottom > meio - 120;
    });
    if (!alvo) return;
    e.preventDefault();
    alvo.deslocar(dir);
  });

  function atualizarBotaoTopo() {
    const botao = document.getElementById('project-open-viewer');
    if (botao) botao.hidden = !(atual && imagens.length);
  }

  function mostrarVista() {
    document.querySelectorAll('main > [id^="view-"]').forEach(n => n.classList.add('hidden'));
    document.getElementById('main-header').classList.add('hidden');
    document.getElementById('project-header').classList.remove('hidden');
    view.classList.remove('hidden');
  }

  function mostrar(p) {
    const outro = atual !== p;
    atual = p;
    mostrarVista();
    desenhar();
    if (!outro) return;
    // Quem volta da versão interativa reaparece na altura em que estava.
    let altura = 0;
    if (CHEGADA === 'projeto' && !voltou) try { altura = +sessionStorage.getItem('wyll-convite') || 0; } catch {}
    voltou = true;
    window.scrollTo({ top: altura, behavior: 'instant' });
  }

  function resolver() {
    const m = location.hash.match(/^#\/(.+)$/);
    let slug = '';
    try { slug = m ? decodeURIComponent(m[1]) : ''; } catch { slug = '�'; }
    if (!slug || slug === 'portfolio') return;
    const p = projetos.find(x => (x.tipo === 'pagina' || x.tipo === 'interno') && (x.slug === slug || x.pagina === slug));
    // Página própria numa pasta do site: os endereços antigos (#/...) levam até ela.
    if (p && /^[\w-]+\/$/.test(p.endereco || '')) { location.replace(p.endereco); return; }
    if (p) mostrar(p);
    else {
      atual = null;
      imagens = [];
      atualizarBotaoTopo();
      mostrarVista();
      view.replaceChildren();
      // Enquanto carrega, a página fica em silêncio; nunca mostra conteúdo fixo.
      if (!carregado && !falhou) return;
      const message = el('p', 'project-status', mensagens[currentLang][falhou ? 'erro' : 'ausente']);
      message.setAttribute('role', 'alert');
      view.appendChild(message);
      const acao = el('button', 'project-retry');
      if (!falhou) acao.innerHTML = seta('esq');
      acao.append(el('span', '', falhou ? mensagens[currentLang].repetir : T('all-projects')));
      acao.type = 'button';
      acao.onclick = () => {
        if (!falhou) { switchView('portfolio'); return; }
        falhou = false;
        resolver();
        document.getElementById('project-retry')?.click();
      };
      view.appendChild(acao);
    }
  }

  // ---------- Visualizador em tela cheia ----------
  const visualizador = (() => {
    const dialog = el('dialog', 'lb');
    dialog.id = 'project-image-viewer'; // a malha animada pausa enquanto este id estiver aberto
    dialog.setAttribute('aria-labelledby', 'lb-title');
    dialog.innerHTML =
      '<div class="lb-top">' +
        '<div class="lb-meta"><p id="lb-title" class="lb-title"></p><p class="lb-count" aria-live="polite"></p></div>' +
        '<div class="lb-actions">' +
          '<button type="button" class="lb-btn lb-zoom"></button>' +
          '<button type="button" class="lb-btn lb-close">' + ICONES.fechar + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="lb-stage" tabindex="-1">' +
        '<img class="lb-img" alt="" decoding="async">' +
        '<div class="lb-loading" aria-hidden="true"></div>' +
        '<div class="lb-error" hidden><p role="alert"></p><button type="button" class="lb-retry"></button></div>' +
      '</div>' +
      '<div class="lb-scroll-hint" aria-hidden="true">' +
        '<span class="lb-scroll-hint-dot">' + seta('baixo') + '</span>' +
        '<span class="lb-scroll-hint-label"></span>' +
      '</div>' +
      '<button type="button" class="lb-nav lb-prev">' + seta('esq') + '</button>' +
      '<button type="button" class="lb-nav lb-next">' + seta('dir') + '</button>' +
      '<div class="lb-thumbs" role="group"></div>';
    document.body.appendChild(dialog);

    const $ = s => dialog.querySelector(s);
    const palco = $('.lb-stage'), img = $('.lb-img'), titulo = $('.lb-title'), contador = $('.lb-count');
    const zoom = $('.lb-zoom'), fechar = $('.lb-close'), ant = $('.lb-prev'), prox = $('.lb-next');
    const faixa = $('.lb-thumbs'), erro = $('.lb-error'), dica = $('.lb-scroll-hint');
    let lista = [], i = 0, ampliado = false, origem = null, overflowAnterior = '', pedido = 0;

    function textos() {
      dica.querySelector('.lb-scroll-hint-label').textContent = T('viewer-scroll-hint');
      zoom.innerHTML = ampliado ? ICONES.zoomMenos : ICONES.zoomMais;
      zoom.setAttribute('aria-label', T(ampliado ? 'viewer-zoom-out' : 'viewer-zoom-in'));
      zoom.title = zoom.getAttribute('aria-label');
      zoom.setAttribute('aria-pressed', String(ampliado));
      fechar.setAttribute('aria-label', T('viewer-close'));
      fechar.title = T('viewer-close');
      ant.setAttribute('aria-label', T('viewer-prev'));
      prox.setAttribute('aria-label', T('viewer-next'));
      faixa.setAttribute('aria-label', T('preview-pages'));
      erro.querySelector('p').textContent = T('viewer-image-error');
      erro.querySelector('button').textContent = T('viewer-retry');
      [...faixa.children].forEach((b, k) => b.setAttribute('aria-label', T('thumbnail-label') + ' ' + (k + 1)));
    }

    const alta = () => img.naturalWidth && img.naturalHeight / img.naturalWidth > 1.8;
    // O aviso de "arraste" só aparece em pranchas compridas (alta), com rolagem de fato, e no topo.
    const dicaVisivel = () => alta() && palco.scrollHeight > palco.clientHeight + 4 && palco.scrollTop <= 2;
    const atualizarDica = () => dica.classList.toggle('is-visible', dicaVisivel());

    // Ajustado: a imagem inteira cabe na tela. Ampliado: maior, com rolagem.
    function aplicarZoom(pontoX, pontoY) {
      dialog.classList.toggle('is-zoomed', ampliado);
      if (!ampliado) {
        img.style.width = '';
        palco.scrollTo(0, 0);
      } else if (img.naturalWidth) {
        const largura = palco.clientWidth;
        const alvo = alta()
          ? Math.min(largura, Math.max(img.naturalWidth, largura * .6))
          : Math.max(largura, Math.min(img.naturalWidth, largura * 2));
        const antes = img.getBoundingClientRect();
        const fx = pontoX == null || !antes.width ? .5 : (pontoX - antes.left) / antes.width;
        const fy = pontoY == null || !antes.height ? 0 : (pontoY - antes.top) / antes.height;
        img.style.width = Math.round(alvo) + 'px';
        palco.scrollLeft = Math.max(0, img.offsetWidth * fx - palco.clientWidth / 2);
        palco.scrollTop = Math.max(0, img.offsetHeight * fy - palco.clientHeight / 2);
      }
      textos();
      atualizarDica();
    }

    function mostrarImagem() {
      const item = lista[i];
      const meu = ++pedido;
      titulo.textContent = item.titulo || '';
      contador.textContent = item.total > 1 ? item.pos + ' / ' + item.total : '';
      erro.hidden = true;
      img.hidden = false;
      dica.classList.remove('is-visible');
      dialog.classList.add('is-loading');
      img.alt = item.alt || '';
      img.onload = () => {
        if (meu !== pedido) return;
        dialog.classList.remove('is-loading');
        // Imagens muito altas (pranchas, brandbooks) abrem já na largura da tela para serem legíveis.
        ampliado = !!alta();
        aplicarZoom();
      };
      img.onerror = () => {
        if (meu !== pedido) return;
        dialog.classList.remove('is-loading');
        img.hidden = true;
        erro.hidden = false;
      };
      img.removeAttribute('src');
      img.style.width = '';
      img.src = item.src;
      if (img.complete && img.naturalWidth) img.onload();
      [...faixa.children].forEach((b, k) => {
        const ativo = k === i;
        b.classList.toggle('is-active', ativo);
        b.setAttribute('aria-current', ativo ? 'true' : 'false');
        if (ativo) faixa.scrollTo({ left: b.offsetLeft - (faixa.clientWidth - b.offsetWidth) / 2, behavior: movimento() });
      });
      ant.hidden = prox.hidden = faixa.hidden = lista.length < 2;
      if (lista.length > 1) [i + 1, i - 1].forEach(k => { new Image().src = lista[(k + lista.length) % lista.length].src; });
    }

    function ir(k) {
      if (lista.length < 2) return;
      i = (k + lista.length) % lista.length;
      mostrarImagem();
    }

    function abrir(indice, gatilho) {
      if (!imagens.length) return;
      if (dialog.open) { i = indice; mostrarImagem(); return; }
      lista = imagens.slice();
      palco.dataset.multiplo = lista.length > 1 ? '1' : '0';
      i = Math.max(0, Math.min(indice, lista.length - 1));
      origem = gatilho || document.activeElement;
      faixa.replaceChildren(...lista.map((item, k) => {
        const b = el('button', 'lb-thumb');
        b.type = 'button';
        const m = el('img');
        m.src = imgur(item.src, 'm');
        m.alt = '';
        m.loading = 'lazy';
        b.appendChild(m);
        b.addEventListener('click', () => ir(k));
        return b;
      }));
      textos();
      overflowAnterior = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      dialog.showModal();
      fechar.focus({ preventScroll: true });
      mostrarImagem();
    }

    dialog.addEventListener('close', () => {
      document.documentElement.style.overflow = overflowAnterior;
      dica.classList.remove('is-visible');
      img.removeAttribute('src');
      pedido++;
      lista[i]?.segue?.();
      origem?.focus?.({ preventScroll: true });
      origem = null;
    });
    fechar.addEventListener('click', () => dialog.close());
    zoom.addEventListener('click', () => { ampliado = !ampliado; aplicarZoom(); });
    ant.addEventListener('click', () => ir(i - 1));
    prox.addEventListener('click', () => ir(i + 1));
    erro.querySelector('button').addEventListener('click', mostrarImagem);
    img.addEventListener('click', e => {
      if (palco.dataset.arrastou) return;
      ampliado = !ampliado;
      aplicarZoom(e.clientX, e.clientY);
    });
    // Clique no fundo escuro fecha, como em qualquer visualizador.
    palco.addEventListener('click', e => { if (e.target === palco && !ampliado && !palco.dataset.arrastou) dialog.close(); });
    dialog.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1); }
      else if (e.key === 'Home') { e.preventDefault(); ir(0); }
      else if (e.key === 'End') { e.preventDefault(); ir(lista.length - 1); }
      else if (e.key === '+' || e.key === '=' || e.key === '-' || e.key.toLowerCase() === 'z') {
        e.preventDefault();
        ampliado = e.key === '-' ? false : (e.key === '+' || e.key === '=') ? true : !ampliado;
        aplicarZoom();
      } else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)
        && document.activeElement !== palco && !e.target.closest('.lb-thumbs')) {
        palco.focus({ preventScroll: true }); // a rolagem por teclado passa a atuar na imagem
      }
    });
    // Deslizar troca de imagem quando não há rolagem horizontal em andamento.
    deslizar(palco, dir => ir(i + dir), () => palco.scrollWidth <= palco.clientWidth + 2);
    // Some ao rolar (web e touch) e volta quando a pessoa retorna ao topo da imagem.
    palco.addEventListener('scroll', atualizarDica, { passive: true });
    window.addEventListener('hashchange', () => { if (dialog.open) dialog.close(); });
    window.addEventListener('resize', () => { if (dialog.open && ampliado) aplicarZoom(); }, { passive: true });

    return { abrir, textos: () => { if (dialog.open) textos(); } };
  })();

  // Botão "Tela cheia" do cabeçalho: abre na imagem mais próxima do centro da tela.
  document.getElementById('project-open-viewer')?.addEventListener('click', e => {
    if (!imagens.length) return;
    const centro = innerHeight / 2;
    let melhor = 0, distancia = Infinity;
    view.querySelectorAll('.zoomable, .gallery-stage').forEach(alvo => {
      const r = alvo.getBoundingClientRect();
      const d = centro < r.top ? r.top - centro : centro > r.bottom ? centro - r.bottom : 0;
      if (d >= distancia) return;
      distancia = d;
      melhor = +(alvo.dataset.atual ?? alvo.dataset.indice ?? 0);
    });
    visualizador.abrir(melhor, e.currentTarget);
  });

  // A página inicial e os endereços antigos compartilham um único roteador.
  const trocarVista = switchView;
  switchView = function (vista) {
    if (vista !== 'portfolio') {
      const route = '#/' + encodeURIComponent(vista);
      if (location.hash === route) resolver();
      else location.hash = route;
      return;
    }
    view.classList.add('hidden');
    atual = null;
    imagens = [];
    atualizarBotaoTopo();
    trocarVista(vista);
    if (location.hash.indexOf('#/') === 0) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  };

  const trocarIdioma = changeLang;
  changeLang = function (lang) {
    trocarIdioma(lang);
    if (atual) { const y = scrollY; desenhar(); scrollTo(0, y); visualizador.textos(); }
    else resolver();
  };

  document.addEventListener('projetos:prontos', () => {
    projetos = window.PROJETOS || [];
    carregado = true;
    falhou = false;
    resolver();
  });
  document.addEventListener('projetos:erro', () => {
    projetos = [];
    carregado = false;
    falhou = true;
    resolver();
  });
  window.addEventListener('hashchange', resolver);
  // O título é medido de novo quando a tela muda e quando a fonte termina de carregar.
  const remedirTitulo = () => {
    const h1 = view.querySelector('header h1');
    if (h1) fitHeadingOneLine(h1, 48, 18);
  };
  let resizeTimerTitulo;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimerTitulo);
    resizeTimerTitulo = setTimeout(remedirTitulo, 150);
  });
  document.fonts?.addEventListener('loadingdone', remedirTitulo);
  resolver();
})();
