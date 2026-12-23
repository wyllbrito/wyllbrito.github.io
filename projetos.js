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
            card.className = 'reveal' + (secao(p) === 'principal' ? ' space-y-6' : '');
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
        image.style.objectFit = p.capa_ajuste === 'preencher' ? 'cover' : '';
        return { p, card, destaque, heading: card.querySelector('h3, h4') };
    }
    // Só mexe no que mudou: o card que já estava certo no HTML não pisca.
    const escrever = (node, texto) => { if (node && node.textContent !== texto) node.textContent = texto; };
    function vestir({ p, card, destaque, heading }) {
        const T = messages[currentLang] || messages.pt, bonus = t(p.bonus);
        escrever(card.querySelector('.project-title'), t(p.titulo));
        escrever(card.querySelector('p:not(.chamada-bonus)'), semPartir(t(p.descricao)));
        const tags = [destaque && T.destaque, bonus && T.bonus].filter(Boolean).map(x => [x, PILULA + 'tag-pill-destaque font-extrabold'])
            .concat([].concat(p.tag || []).map(t).filter(Boolean).map(x => [x, PILULA + 'border-accent/30 font-semibold']));
        const linha = card.querySelector('.tags-row');
        if ([...linha.children].map(x => x.textContent).join('|') !== tags.map(x => x[0]).join('|'))
            linha.replaceChildren(...tags.map(([texto, classe]) => Object.assign(document.createElement('span'), { className: classe, textContent: texto })));
        // Projeto bônus: ganha uma chamada própria, para não ser lido como os demais.
        let chamada = card.querySelector('.chamada-bonus');
        if (bonus && !chamada) heading.before(chamada = Object.assign(document.createElement('p'), { className: 'chamada-bonus font-display text-accent' }));
        if (bonus) escrever(chamada, bonus); else chamada?.remove();
        escrever(card.querySelector('.project-cta span'), t(p.botao) || translations[currentLang]?.['proj-btn-view'] || T.open);
        if (secao(p) === 'principal') fitTitleOneLine(heading);
    }
    function applyLanguage() {
        const T = messages[currentLang] || messages.pt;
        if (status) status.textContent = T[state] || '';
        if (retry) { retry.textContent = T.retry; retry.hidden = state !== 'error'; }
        if (feedback) feedback.hidden = !T[state];
        cards.forEach(vestir);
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

    // Setas da fileira de explorações. No celular ela corre com o dedo.
    const [antes, depois] = document.querySelectorAll('#exploracoes .passa-lado');
    const passo = d => explora.scrollBy({ left: d * ((explora.children[0]?.offsetWidth || 300) + 28), behavior: motionBehavior() });
    const estado = () => {
        antes.disabled = explora.scrollLeft < 4;
        depois.disabled = explora.scrollLeft > explora.scrollWidth - explora.clientWidth - 4;
    };
    antes.onclick = () => passo(-1);
    depois.onclick = () => passo(1);
    explora.addEventListener('scroll', estado, { passive: true });
    window.addEventListener('resize', estado, { passive: true });
    document.addEventListener('projetos:prontos', estado);

    load();
})();
