// Pages CMS: reads { projetos: [...] } from projetos.json.
// Keep before textos.js and paginas.js, without async or type="module".
(() => {
    'use strict';
    const messages = {
        pt: { loading: '', empty: 'Nenhum projeto cadastrado.', error: 'Não foi possível carregar os projetos.', retry: 'Tentar novamente', open: 'Ver projeto completo', destaque: 'Destaque', bonus: 'Bônus' },
        en: { loading: '', empty: 'No projects added yet.', error: 'Could not load projects.', retry: 'Try again', open: 'View full project', destaque: 'Featured', bonus: 'Bonus' }
    };
    const t = value => typeof value === 'string' ? value : (value?.[currentLang] || value?.pt || '');
    const el = (tag, classes, text) => {
        const node = document.createElement(tag);
        if (classes) node.className = classes;
        if (text != null) node.textContent = text;
        return node;
    };
    let refs = [], state = 'loading', pending = false;
    const list = document.getElementById('project-list');
    const status = document.getElementById('project-status');
    const retry = document.getElementById('project-retry');
    const feedback = document.getElementById('project-feedback');
    if (!list) return;

    function applyLanguage() {
        const T = messages[currentLang] || messages.pt;
        if (status) status.textContent = T[state] || '';
        if (retry) { retry.textContent = T.retry; retry.hidden = state !== 'error'; }
        if (feedback) feedback.hidden = state === 'ready' || state === 'loading';
        refs.forEach(({ p, image, title, description, tags, label, link, heading, destaque, chamada }) => {
            image.alt = t(p.titulo);
            image.style.objectFit = p.capa_ajuste === 'preencher' ? 'cover' : 'contain';
            title.textContent = t(p.titulo);
            fitTitleOneLine(heading);
            description.textContent = semPartir(t(p.descricao));
            tags.replaceChildren();
            if (destaque) tags.append(el('span', 'tag-pill tag-pill-destaque px-5 py-2 rounded-full border text-accent text-xs font-extrabold whitespace-nowrap', T.destaque));
            if (chamada) {
                chamada.textContent = t(p.bonus);
                tags.append(el('span', 'tag-pill tag-pill-destaque px-5 py-2 rounded-full border text-accent text-xs font-extrabold whitespace-nowrap', T.bonus));
            }
            const values = Array.isArray(p.tag) ? p.tag : [p.tag];
            values.forEach(value => {
                const text = t(value);
                if (text) tags.append(el('span', 'tag-pill px-5 py-2 rounded-full border border-accent/30 text-accent text-xs font-semibold whitespace-nowrap', text));
            });
            // CMS labels may already contain arrows: the only arrow is drawn separately.
            label.textContent = (t(p.botao) || translations[currentLang]?.['proj-btn-view'] || T.open)
                .replace(/[↗→➜➝⟶➡➔]/gu, '').trim();
            link.setAttribute('aria-label', label.textContent + ' - ' + t(p.titulo));
        });
    }
    function setState(next) {
        state = next;
        list.setAttribute('aria-busy', String(next === 'loading'));
        applyLanguage();
    }
    function destination(p) {
        if (p.tipo === 'pagina' || p.tipo === 'interno') {
            // Preserve the exact slug stored by Pages CMS, including capitals.
            const slug = p.slug || p.pagina;
            if (typeof slug !== 'string' || !slug.trim()) throw new Error('Missing project slug');
            // Projetos com página própria (uma pasta do site) abrem direto nela.
            if (/^[\w-]+\/$/.test(p.endereco || '')) return p.endereco;
            return '#/' + encodeURIComponent(slug);
        }
        if (typeof p.link !== 'string' || !p.link.trim()) throw new Error('Missing project link');
        const url = new URL(p.link, document.baseURI);
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid project link');
        return url.href;
    }
    function configureLink(anchor, p, href) {
        anchor.href = href;
        // Internal pages use the same hash router and the same CMS data as every other page.
        if (p.tipo !== 'pagina' && p.tipo !== 'interno') {
            anchor.target = '_blank'; anchor.rel = 'noopener noreferrer';
        }
    }
    function createCard(p, index) {
        if (!p || typeof p !== 'object' || !t(p.titulo)) throw new Error('Invalid project');
        const href = destination(p);
        const destaque = index === 0;
        const article = el('article', 'space-y-6 reveal');
        // As tags ficam sempre acima da imagem, alinhadas à esquerda, em todo projeto.
        const tags = el('div', 'tags-row flex flex-nowrap gap-2 overflow-x-auto');
        // Mesmo formato dos demais cards (grid de duas colunas, imagem 4:3):
        // o destaque fica só um pouco maior, no título e no respiro, sem mudar a estrutura.
        const corpo = el('div', 'grid grid-cols-1 md:grid-cols-2 gap-8 ' + (destaque ? 'md:gap-16' : 'md:gap-12') + ' items-center');
        const frame = el('a', 'project-cover block overflow-hidden rounded-3xl');
        configureLink(frame, p, href);
        // Capa, título e botão levam ao mesmo lugar: no teclado e no leitor de tela
        // basta uma parada por projeto, no título. O clique continua valendo nos três.
        frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true');
        const image = el('img', 'w-full object-cover aspect-[4/3]');
        // Capas do Imgur usam a versão de 1024 px por padrão. A recompressão do Imgur
        // borra capas com texto/telas de UI; capa_qualidade: alta mantém o arquivo original.
        if (p.capa) image.src = p.capa_qualidade === 'alta'
            ? String(p.capa)
            : String(p.capa).replace(/^(https:\/\/i\.imgur\.com\/[A-Za-z0-9]{7})(\.(?:jpe?g|png|webp))$/i, '$1h$2');
        image.loading = 'lazy'; image.decoding = 'async';
        frame.append(image);
        const content = el('div', 'space-y-6');
        const heading = el('h3', 'text-3xl font-display font-bold text-balance ' + (destaque ? 'md:text-6xl' : 'md:text-5xl'));
        const title = el('a', 'project-title font-display block');
        configureLink(title, p, href);
        heading.append(title);
        const description = el('p', 'text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed');
        const link = el('a', 'project-cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-neutral-300 dark:border-neutral-700 px-6 py-3 font-sans text-xs font-bold tracking-widest');
        configureLink(link, p, href);
        link.tabIndex = -1;
        const label = el('span');
        link.append(label);
        // The arrow marks links that open outside the portfolio, wherever they sit in the list.
        if (p.tipo !== 'pagina' && p.tipo !== 'interno') {
            link.insertAdjacentHTML('beforeend', seta('fora'));
        }
        content.append(heading, description, link);
        corpo.append(frame, content);
        // Projeto bônus: ganha uma chamada própria acima das tags, para não ser lido como os demais.
        const chamada = t(p.bonus) ? el('p', 'chamada-bonus font-display text-3xl md:text-4xl text-accent') : null;
        if (chamada) article.append(chamada);
        article.append(tags, corpo);
        refs.push({ p, image, title, description, tags, label, link, heading, destaque, chamada });
        return article;
    }
    function fitTitleOneLine(heading) {
        // Em telas estreitas, evita o título do projeto quebrar em duas linhas
        // desalinhadas: reduz a fonte até caber numa linha só, nunca menor que
        // o equivalente a text-base, que ainda fica confortável de ler.
        heading.style.whiteSpace = 'nowrap';
        heading.style.fontSize = '';
        if (window.matchMedia('(min-width: 768px)').matches) { heading.style.whiteSpace = ''; return; }
        const available = heading.clientWidth;
        if (!available) { heading.style.whiteSpace = ''; return; }
        let size = 30; // tailwind text-3xl em px: tamanho base do título no mobile
        const minSize = 16; // tailwind text-base em px
        heading.style.fontSize = size + 'px';
        while (heading.scrollWidth > available && size > minSize) {
            size -= 1;
            heading.style.fontSize = size + 'px';
        }
    }
    function reveal(cards) {
        if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
            cards.forEach(card => card.classList.add('active')); return;
        }
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('active'); observer.unobserve(entry.target); } });
        }, { threshold: 0.1 });
        cards.forEach(card => observer.observe(card));
    }
    async function load() {
        if (pending) return;
        pending = true; setState('loading');
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        try {
            const response = await fetch('projetos.json', { cache: 'no-cache', signal: controller.signal });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const data = await response.json();
            if (!data || !Array.isArray(data.projetos)) throw new Error('Expected projetos array');
            refs = [];
            // A malformed entry must not prevent the other cards from appearing.
            const cards = [];
            const validProjects = [];
            data.projetos.forEach((p, index) => {
                try {
                    const card = createCard(p, cards.length);
                    cards.push(card);
                    validProjects.push(p);
                } catch (error) {
                    console.warn('Projeto ignorado na posição ' + (index + 1) + ':', error);
                }
            });
            if (data.projetos.length && !cards.length) throw new Error('No renderable projects');
            window.PROJETOS = validProjects;
            list.replaceChildren(...cards);
            setState(cards.length ? 'ready' : 'empty');
            try { reveal(cards); }
            catch (error) {
                cards.forEach(card => card.classList.add('active'));
                console.warn('Animação indisponível; projetos exibidos sem movimento:', error);
            }
            document.dispatchEvent(new Event('projetos:prontos'));
        } catch (error) {
            refs = []; window.PROJETOS = [];
            list.replaceChildren(); setState('error');
            console.error('Não foi possível carregar projetos.json:', error);
            document.dispatchEvent(new Event('projetos:erro'));
        } finally { clearTimeout(timeout); pending = false; }
    }
    const previousChangeLang = changeLang;
    changeLang = function(lang) { previousChangeLang(lang); applyLanguage(); };
    // Os títulos são medidos de novo quando a tela muda e quando a fonte termina de carregar.
    const remedirTitulos = () => refs.forEach(({ heading }) => fitTitleOneLine(heading));
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(remedirTitulos, 150);
    });
    document.fonts?.addEventListener('loadingdone', remedirTitulos);
    retry?.addEventListener('click', () => {
        // Keep keyboard focus stable while the retry button becomes hidden.
        if (status) { status.tabIndex = -1; status.focus({ preventScroll: true }); }
        load();
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load, { once: true });
    else load();
})();
