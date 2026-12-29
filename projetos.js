// Lista de projetos da página inicial, a partir de projetos.json (Pages CMS).
// O index.html já traz os cards escritos em português (gerados por _build/estatico.js), para a lista existir sem
// JavaScript e para os buscadores. Aqui esses mesmos cards são aproveitados: ganham a versão em inglês, acompanham a
// ordem e os textos do JSON e só são criados do zero quando o projeto ainda não está no HTML.
(() => {
    'use strict';
    const messages = {
        pt: { empty: 'Nenhum projeto cadastrado.', error: 'Não foi possível atualizar os projetos.', retry: 'Tentar novamente', open: 'Ver projeto completo', destaque: 'Destaque', bonus: 'Bônus' },
        en: { empty: 'No projects added yet.', error: 'Could not load projects.', retry: 'Try again', open: 'View full project', destaque: 'Featured', bonus: 'Bonus' }
    };
    const t = value => typeof value === 'string' ? value : (value?.[currentLang] || value?.pt || '');
    const list = document.getElementById('project-list'), explora = document.getElementById('explora-list');
    const status = document.getElementById('project-status'), retry = document.getElementById('project-retry'), feedback = document.getElementById('project-feedback');
    if (!list || !explora) return;
    let cards = [], state = 'loading', pending = false;

    const PILULA = 'tag-pill px-5 py-2 rounded-full border text-accent text-xs whitespace-nowrap ';
    // Estrutura de cada tipo de card. Os textos entram depois, em vestir().
    const MOLDES = {
        // Capa, título e botão levam ao mesmo lugar: no teclado e no leitor de tela basta uma parada, no título.
        principal: destaque => `
<div class="tags-row flex flex-nowrap gap-2 overflow-x-auto"></div>
<div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
<a class="project-cover block overflow-hidden rounded-3xl" tabindex="-1" aria-hidden="true"><img alt="" decoding="async"></a>
<div class="space-y-6"><h3 class="text-3xl font-display font-bold text-balance ${destaque ? 'md:text-6xl' : 'md:text-5xl'}"><a class="project-title font-display block"></a></h3>
<p class="text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed"></p>
<a class="project-cta inline-flex min-h-[44px] items-center justify-center gap-2" tabindex="-1" aria-hidden="true"><span></span></a></div>
</div>`,
        exploracoes: () => `
<a class="project-cover block overflow-hidden rounded-2xl" tabindex="-1" aria-hidden="true"><img alt="" decoding="async"></a>
<div class="tags-row flex flex-nowrap gap-2 overflow-x-auto"></div>
<h4 class="font-display font-bold"><a class="project-title font-display"></a></h4>
<p class="text-neutral-600 dark:text-neutral-400"></p>`
    };
    const secao = p => p.secao === 'exploracoes' ? 'exploracoes' : 'principal';
    const pasta = p => /^[\w-]+\/$/.test(p.endereco || '');
    function destino(p) {
        if (pasta(p)) return p.endereco;
        const url = new URL(p.link, document.baseURI); // sem pasta nem link, dá erro e o projeto é ignorado
        if (!p.link || !['http:', 'https:'].includes(url.protocol)) throw new Error('Projeto sem endereço');
        return url.href;
    }
    function montar(p, i) {
        if (!p || !t(p.titulo)) throw new Error('Projeto sem título');
        const href = destino(p), destaque = secao(p) === 'principal' && i === 0;
        const molde = secao(p) + (destaque ? '-destaque' : '');
        let card = document.querySelector(`[data-projeto="${CSS.escape(href)}"][data-molde="${molde}"]`);
        if (!card) {
            card = document.createElement('article');
            card.className = (destaque ? 'reveal ' : '') + (secao(p) === 'principal' ? 'space-y-6' : ''); // só o destaque tem entrada
            card.dataset.projeto = href;
            card.dataset.molde = molde;
            card.innerHTML = MOLDES[secao(p)](destaque);
            card.querySelectorAll('a').forEach(a => {
                a.setAttribute('href', href);
                if (!pasta(p)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
            });
            if (!pasta(p)) card.querySelector('.project-cta')?.insertAdjacentHTML('beforeend', seta('fora'));
        }
        const image = card.querySelector('img');
        if (p.capa && image.getAttribute('src') !== p.capa) {
            // As capas de capas/ têm uma versão de 1024 px: o navegador escolhe a que a tela pede.
            const m = /^(capas\/[\w-]+)\.\w+$/.exec(p.capa);
            if (m) {
                image.sizes = secao(p) === 'principal' ? '(min-width: 768px) 620px, 92vw' : '(min-width: 768px) 500px, 82vw';
                image.srcset = m[1] + '-1024.webp 1024w, ' + p.capa + ' 1600w';
                image.onerror = () => { image.onerror = null; image.removeAttribute('srcset'); };
            } else image.removeAttribute('srcset');
            if (!destaque) image.loading = 'lazy';
            image.src = p.capa;
        }
        image.alt = 'Capa do projeto ' + t(p.titulo); // o link da capa é oculto para leitores de tela: isto serve a quem lê o HTML
        image.style.objectFit = p.capa_ajuste === 'preencher' ? 'cover' : '';
        return { p, card, destaque, heading: card.querySelector('h3, h4') };
    }
    // Só mexe no que mudou: o card que já estava certo no HTML não pisca.
    const escrever = (node, texto) => { if (node && node.textContent !== texto) node.textContent = texto; };
    // *entre asteriscos* vira negrito, como nos textos do Sobre mim.
    function destacar(node, texto) {
        const partes = texto.split('*');
        if (!node || node.textContent === partes.join('') && node.querySelectorAll('strong').length === partes.length >> 1) return;
        node.replaceChildren(...partes.map((x, i) => i % 2 ? Object.assign(document.createElement('strong'), { className: 'font-semibold text-neutral-900 dark:text-white', textContent: x }) : x));
    }
    function vestir({ p, card, destaque, heading }) {
        const T = messages[currentLang] || messages.pt, bonus = t(p.bonus);
        escrever(card.querySelector('.project-title'), t(p.titulo));
        destacar(card.querySelector('p:not(.chamada-bonus)'), semPartir(t(p.descricao)));
        const tags = [destaque && T.destaque, bonus && T.bonus].filter(Boolean).map(x => [x, PILULA + 'tag-pill-destaque font-extrabold'])
            .concat([].concat(p.tag || []).map(t).filter(Boolean).map(x => [x, PILULA + 'border-accent/30 font-semibold']));
        const linha = card.querySelector('.tags-row');
        if ([...linha.children].map(x => x.textContent).join('|') !== tags.map(x => x[0]).join('|'))
            linha.replaceChildren(...tags.map(([texto, classe]) => Object.assign(document.createElement('span'), { className: classe, textContent: texto })));
        // Projeto bônus: ganha uma chamada própria, para não ser lido como os demais.
        let chamada = card.querySelector('.chamada-bonus');
        if (bonus && !chamada) heading.before(chamada = Object.assign(document.createElement('p'), { className: 'chamada-bonus font-display text-accent' }));
        if (bonus) escrever(chamada, bonus); else chamada?.remove();
        // Frase de quem recebeu o projeto, logo antes do botão.
        const cta = card.querySelector('.project-cta');
        let fala = card.querySelector('.fala-cliente');
        if (p.fala && cta) {
            if (!fala) cta.before(fala = Object.assign(document.createElement('blockquote'), { className: 'fala-cliente font-display', innerHTML: '<q></q><cite class="font-sans"></cite>' }));
            escrever(fala.querySelector('q'), t(p.fala));
            escrever(fala.querySelector('cite'), p.fala['autor_' + currentLang] || p.fala.autor_pt || '');
        } else fala?.remove();
        escrever(card.querySelector('.project-cta span'), t(p.botao) || translations[currentLang]?.['proj-btn-view'] || T.open);
        if (secao(p) === 'principal') fitTitleOneLine(heading);
    }
    function applyLanguage() {
        const T = messages[currentLang] || messages.pt;
        if (status) status.textContent = T[state] || '';
        if (retry) { retry.textContent = T.retry; retry.hidden = state !== 'error'; }
        if (feedback) feedback.hidden = !T[state];
        cards.forEach(vestir);
        if (state === 'ready') { fazFita(); observarCapas(); }
    }
    function fitTitleOneLine(heading) {
        // Em telas estreitas, evita o título do projeto quebrar em duas linhas desalinhadas:
        // reduz a fonte até caber numa linha só, nunca menor que 16 px.
        heading.style.whiteSpace = 'nowrap';
        heading.style.fontSize = '';
        const available = heading.clientWidth;
        if (matchMedia('(min-width: 768px)').matches || !available) { heading.style.whiteSpace = ''; return; }
        for (let size = 30; size >= 16; size--) {
            heading.style.fontSize = size + 'px';
            if (heading.scrollWidth <= available) break;
        }
    }
    async function load() {
        if (pending) return;
        pending = true;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        try {
            const response = await fetch('projetos.json', { cache: 'no-cache', signal: controller.signal });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const data = await response.json();
            if (!Array.isArray(data?.projetos)) throw new Error('Formato inesperado');
            const novos = [];
            data.projetos.forEach((p, i) => {
                // Um projeto malformado não impede os outros de aparecer.
                try { novos.push(montar(p, novos.filter(x => secao(x.p) === 'principal').length)); }
                catch (error) { console.warn('Projeto ignorado na posição ' + (i + 1) + ':', error); }
            });
            cards = novos;
            desfazFita();
            for (const [onde, nome] of [[list, 'principal'], [explora, 'exploracoes']]) {
                const certos = cards.filter(x => secao(x.p) === nome).map(x => x.card);
                if (certos.some((c, i) => c !== onde.children[i]) || onde.children.length !== certos.length) onde.replaceChildren(...certos);
            }
            document.getElementById('exploracoes').hidden = !explora.children.length;
            state = cards.length ? 'ready' : 'empty';
        } catch (error) {
            // Os cards do HTML continuam na tela, em português; o aviso só aparece se não houver nenhum.
            state = list.children.length ? 'ready' : 'error';
            console.error('Não foi possível carregar projetos.json:', error);
        } finally { clearTimeout(timeout); pending = false; }
        applyLanguage();
        document.dispatchEvent(new Event('projetos:prontos'));
    }
    const previousChangeLang = changeLang;
    changeLang = function(lang) { previousChangeLang(lang); applyLanguage(); };
    // Os títulos são medidos de novo quando a tela muda e quando a fonte termina de carregar.
    const remedirTitulos = () => cards.forEach(x => { if (secao(x.p) === 'principal') fitTitleOneLine(x.heading); });
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(remedirTitulos, 150);
    });
    document.fonts?.addEventListener('loadingdone', remedirTitulos);
    retry?.addEventListener('click', () => {
        // Mantém o foco do teclado quando o botão some.
        if (status) { status.tabIndex = -1; status.focus({ preventScroll: true }); }
        load();
    });

    // Capas animadas: um vídeo curto com o mesmo nome da imagem (capas/solace.webp e capas/solace.mp4), que começa e termina
    // igual à capa. No computador ele roda com o mouse ou o teclado no projeto; no celular, quando a capa chega ao meio da
    // tela. Um por vez, e só é baixado quando o projeto aparece para a pessoa. Para animar outra capa, some o nome aqui.
    const ANIMADAS = ['cafeteria-to-go', 'elainemarcante', 'wap-deck', 'skambo', 'solace', 'avanca'];
    const semMouse = matchMedia('(hover: none)');
    let viva = null;
    function videoDe(card) {
        const capa = card.querySelector('.project-cover'), image = capa?.querySelector('img');
        const nome = /^capas\/([\w-]+)\.\w+$/.exec(image?.getAttribute('src') || '')?.[1];
        if (!ANIMADAS.includes(nome) || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return null;
        let video = capa.querySelector('video');
        if (!video) {
            video = Object.assign(document.createElement('video'), { className: 'capa-viva', muted: true, loop: true, playsInline: true, disablePictureInPicture: true, preload: 'auto', src: `capas/${nome}.mp4?v=2` });
            video.style.objectFit = image.style.objectFit;
            capa.append(video);
        }
        return video;
    }
    function animarCapa(card) {
        if (viva?.card === card) return;
        pararCapa();
        const video = videoDe(card);
        if (!video) return;
        viva = { card, video };
        video.play().then(() => { if (viva?.video === video) video.classList.add('no-ar'); }).catch(() => {});
    }
    function pararCapa() {
        const video = viva?.video;
        viva = null;
        if (!video) return;
        video.classList.remove('no-ar');
        setTimeout(() => { if (viva?.video !== video) { video.pause(); video.currentTime = 0; } }, 300); // depois de sumir, volta ao começo
    }
    // Celular: ao aparecer, o vídeo começa a ser baixado; ao cruzar o meio da tela, roda. A fita confere sozinha (naFita).
    const chegando = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && semMouse.matches) videoDe(e.target.closest('article')); }));
    const noMeio = new IntersectionObserver(es => {
        if (!semMouse.matches) return;
        const saiu = es.find(e => !e.isIntersecting && e.target.closest('article') === viva?.card), entrou = es.find(e => e.isIntersecting);
        if (entrou) animarCapa(entrou.target.closest('article')); else if (saiu) pararCapa();
    }, { rootMargin: '-42% 0px' });
    function observarCapas() {
        chegando.disconnect();
        noMeio.disconnect();
        if (viva && !viva.card.isConnected) pararCapa();
        document.querySelectorAll('#project-list .project-cover, #explora-list .project-cover').forEach(capa => {
            chegando.observe(capa);
            if (!explora.classList.contains('passa') || !explora.contains(capa)) noMeio.observe(capa);
        });
    }
    // Na fita em movimento, vale o card mais perto do centro, enquanto as capas passam pelo meio da tela.
    function naFita() {
        const { top, bottom } = explora.querySelector('.project-cover').getBoundingClientRect();
        if (top > innerHeight * .58 || bottom < innerHeight * .42) { if (viva && explora.contains(viva.card)) pararCapa(); return; }
        const longe = card => { const r = card.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - innerWidth / 2); };
        const card = [...explora.children].reduce((a, b) => longe(b) < longe(a) ? b : a);
        if (videoDe(card)) animarCapa(card); else pararCapa();
    }
    const PROJETO = '#project-list :is(.project-cover, .project-title, .project-cta), #explora-list article';
    const capaDe = node => node.closest?.(PROJETO)?.closest('article');
    document.addEventListener('pointerover', event => {
        if (event.pointerType !== 'mouse') return;
        const card = capaDe(event.target);
        if (card) animarCapa(card); else pararCapa();
    });
    document.documentElement.addEventListener('pointerleave', pararCapa);
    document.addEventListener('focusin', event => { if (event.target.matches(':focus-visible') && capaDe(event.target)) animarCapa(capaDe(event.target)); });
    document.addEventListener('focusout', event => { if (viva && capaDe(event.target) === viva.card && !viva.card.matches(':hover')) pararCapa(); });

    // Explorações: a fita passa sozinha, acelera um pouco com a rolagem da página e freia quando a pessoa aponta,
    // toca ou chega nela pelo teclado. Também dá para puxar com o dedo ou com o mouse.
    const calmo = matchMedia('(prefers-reduced-motion: reduce)'), toque = matchMedia('(pointer: coarse)');
    let copias = [], volta = 0, x = 0, vel = 0, impulso = 0, alvo = null, dedo = null, solto = 0, naTela = false, quadro = 0, antes = 0, visto = 0, rolagem = scrollY;
    function desfazFita() {
        copias.forEach(c => c.remove());
        copias = [];
        explora.classList.remove('passa');
        explora.style.transform = '';
    }
    function fazFita() {
        desfazFita();
        if (calmo.matches || explora.children.length < 2) return;
        const originais = [...explora.children];
        explora.classList.add('passa');
        // Duas cópias da fileira emendam o fim no começo, mesmo quando uma só não enche a tela. São só imagem: teclado e leitor de tela ficam com a original.
        copias = [...originais, ...originais].map(c => {
            const copia = c.cloneNode(true);
            copia.setAttribute('aria-hidden', 'true');
            delete copia.dataset.projeto;
            copia.querySelectorAll('a').forEach(a => { a.tabIndex = -1; });
            copia.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
            copia.querySelectorAll('video').forEach(v => v.remove());
            return copia;
        });
        explora.append(...copias);
        volta = copias[0].offsetLeft - originais[0].offsetLeft;
        // Começa alinhada com o título; o fim da volta anterior aparece antes dela.
        if (!x) x = -explora.previousElementSibling.getBoundingClientRect().left;
        if (naTela) anda();
    }
    function passo(agora) {
        quadro = 0;
        if (!naTela || !volta) return;
        const dt = Math.min(50, agora - antes) / 1000;
        antes = agora;
        impulso *= Math.exp(-dt * 3.2);
        if (dedo) vel = 0;
        else if (alvo !== null) {
            // Foco pelo teclado: o card vem para a margem da tela.
            x += (alvo - x) * (1 - Math.exp(-dt * 7));
        } else {
            const parado = agora < solto || explora.matches(':focus-within') || (!toque.matches && explora.querySelector('article:hover'));
            const meta = parado ? 0 : (toque.matches ? 20 : 30) + impulso;
            vel += (meta - vel) * (1 - Math.exp(-dt * (parado ? 5 : meta > vel ? 7 : 2.6)));
            x += vel * dt;
        }
        if (alvo === null) x = ((x % volta) + volta) % volta;
        if (semMouse.matches && agora - visto > 200) { visto = agora; naFita(); }
        explora.style.transform = `translate3d(${-x}px,0,0)`;
        quadro = requestAnimationFrame(passo);
    }
    function anda() { if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); } }
    new IntersectionObserver(([e]) => { naTela = e.isIntersecting; if (naTela && copias.length) anda(); else if (viva && explora.contains(viva.card)) pararCapa(); }, { rootMargin: '120px 0px' }).observe(document.getElementById('exploracoes'));
    window.addEventListener('scroll', () => {
        impulso = Math.min(240, impulso + Math.abs(scrollY - rolagem) * .45);
        rolagem = scrollY;
    }, { passive: true });
    explora.addEventListener('pointerdown', e => {
        if (e.button || !copias.length) return;
        dedo = { id: e.pointerId, ini: e.clientX, x: e.clientX, t: e.timeStamp, v: 0 };
        alvo = null;
    });
    window.addEventListener('pointermove', e => {
        if (dedo?.id !== e.pointerId) return;
        const d = e.clientX - dedo.x, dt = Math.max(1, e.timeStamp - dedo.t);
        if (!dedo.puxa && Math.abs(e.clientX - dedo.ini) > 6) { dedo.puxa = true; explora.classList.add('pega'); }
        if (!dedo.puxa) return;
        x -= d;
        Object.assign(dedo, { x: e.clientX, t: e.timeStamp, v: dedo.v * .6 - d / dt * 1000 * .4 });
    });
    const larga = e => {
        if (dedo?.id !== e.pointerId) return;
        // Segue o embalo de quem puxou e só depois volta ao próprio ritmo.
        vel = dedo.puxa ? Math.max(-1400, Math.min(1400, dedo.v)) : 0;
        solto = performance.now() + (toque.matches ? 1600 : 0);
        dedo = null;
        setTimeout(() => explora.classList.remove('pega'));
    };
    window.addEventListener('pointerup', larga);
    window.addEventListener('pointercancel', larga);
    explora.addEventListener('dragstart', e => { if (copias.length) e.preventDefault(); });
    explora.addEventListener('wheel', e => {
        if (!copias.length || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault();
        x += e.deltaX;
    }, { passive: false });
    explora.addEventListener('focusin', e => {
        const card = e.target.closest('article');
        if (!copias.length || !card || !e.target.matches(':focus-visible')) return;
        explora.parentNode.scrollLeft = 0;
        alvo = card.offsetLeft - explora.children[0].offsetLeft - innerWidth * .06;
        while (x - alvo > volta / 2) x -= volta;
        while (alvo - x > volta / 2) x += volta;
    });
    explora.addEventListener('focusout', () => { alvo = null; });
    let larguraAntes = innerWidth;
    window.addEventListener('resize', () => {
        if (innerWidth === larguraAntes) return;
        larguraAntes = innerWidth;
        if (copias.length) volta = copias[0].offsetLeft - explora.children[0].offsetLeft;
    });
    calmo.addEventListener('change', () => { pararCapa(); fazFita(); observarCapas(); });

    load();
})();
