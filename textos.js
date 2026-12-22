// Aplica os textos gerais do site (apresentação, sobre mim, contato) a partir de textos.json.
// Esses campos começam vazios no index.html: se textos.json falhar, eles ficam em branco.
(function () {
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // No trecho em destaque, a conjunção ("e"/"and") isolada e o ponto final
  // ficam de fora do efeito (cor normal, sem a sombra do destaque).
  const destaqueParcial = dest => {
    let core = dest, fimPontuacao = '';
    const m = core.match(/([.!?]+)\s*$/);
    if (m) { fimPontuacao = m[1]; core = core.slice(0, core.length - m[1].length); }
    const partes = core.split(/(\s+(?:e|and)\s+)/i);
    return partes.map((parte, i) => i % 2 === 1
      ? esc(parte)
      : (parte ? '<span class="text-accent accent-highlight">' + esc(parte) + '</span>' : '')
    ).join('') + esc(fimPontuacao);
  };

  const comDestaque = (ini, dest, fim) =>
    esc(ini) + ' ' + destaqueParcial(dest) + (fim ? ' ' + esc(fim) : '');

  // Negrito/itálico seletivo nos parágrafos do "Sobre mim": os trechos que o
  // próprio texto marcou (um ou mais por parágrafo), pra dar pontos de
  // leitura rápida sem pesar o texto todo. Um item é uma string (negrito,
  // o padrão) ou { trecho, estilo: 'italico' | 'negrito-italico' }.
  const negritoParagrafos = {
    pt: [
      ['ato de cuidado', 'transcende a estética e se torna ferramenta de clareza guiada pela empatia', 'humanas'],
      [],
      ['além da teoria acadêmica', 'ser humano', 'olhar treinado para identificar fricções'],
      ['e além', 'experiência inteira'],
      [{ trecho: 'otimizar processos e criar soluções que resolvam problemas humanos', estilo: 'italico' }],
      [{ trecho: 'Design centrado em seres humanos.', estilo: 'negrito-italico' }],
      ['humano']
    ],
    en: [
      ['act of care', 'transcends aesthetics and becomes a tool for clarity guided by empathy', 'human'],
      [],
      ['beyond academic theory', 'human being', 'trained eye for spotting operational friction'],
      ['and beyond', 'whole experience'],
      [{ trecho: 'optimizing processes and creating solutions that solve human problems', estilo: 'italico' }],
      [{ trecho: 'Design centered on human beings.', estilo: 'negrito-italico' }],
      ['human']
    ]
  };
  const envolver = (trecho, estilo) => {
    const texto = esc(trecho);
    if (estilo === 'italico') return '<em class="italic">' + texto + '</em>';
    if (estilo === 'negrito-italico') return '<strong class="font-semibold italic text-neutral-900 dark:text-white">' + texto + '</strong>';
    return '<strong class="font-semibold text-neutral-900 dark:text-white">' + texto + '</strong>';
  };
  // Aplica cada trecho marcado (em ordem de aparição no texto) como
  // negrito/itálico, sem embaralhar o resto do parágrafo.
  const destaqueFrases = (texto, itens) => {
    const achados = (itens || [])
      .map(item => typeof item === 'string' ? { trecho: item, estilo: 'negrito' } : item)
      .map(item => ({ ...item, i: texto.indexOf(item.trecho) }))
      .filter(f => f.i !== -1)
      .sort((a, b) => a.i - b.i);
    if (!achados.length) return esc(texto);
    let out = '', cursor = 0;
    achados.forEach(({ trecho, estilo, i }) => {
      if (i < cursor) return; // ignora sobreposição com um trecho já aplicado
      out += esc(texto.slice(cursor, i));
      out += envolver(trecho, estilo);
      cursor = i + trecho.length;
    });
    out += esc(texto.slice(cursor));
    return out;
  };

  function aplicar(d) {
    ['pt', 'en'].forEach(l => {
      const T = translations[l];
      // Texto no idioma; se faltar a tradução, usa o português.
      const g = c => (c && (c[l] || c.pt)) || '';
      // Só substitui se houver texto; "html" indica que o valor já foi montado com segurança.
      const por = (chave, valor, html) => { if (valor) T[chave] = html ? valor : esc(valor); };

      const h = d.hero || {}, s = d.sobre || {}, f = d.ficha || {}, ct = d.contato || {};
      const fo = f.formacao || {};

      por('hero-tag', g(h.tag));
      por('hero-status-desc', g(h.atualmente));
      por('hero-base-desc', g(h.base));
      por('hero-avail-desc', g(h.disponibilidade));

      if (g(s.titulo_inicio) || g(s.titulo_destaque)) {
        por('about-title', comDestaque(g(s.titulo_inicio), g(s.titulo_destaque)), true);
      }
      for (let i = 1; i <= 7; i++) {
        const texto = g(s['paragrafo' + i]);
        const trechos = (negritoParagrafos[l] || [])[i - 1];
        por('about-p' + i, destaqueFrases(texto, trechos), true);
      }

      por('info-name-val', g(f.nome));
      por('info-age-val', g(f.idade));
      por('info-base-val', g(f.local));
      por('info-lang-val', g(f.idiomas));
      por('info-nat-val', g(f.nacionalidade));
      if (g(fo.curso)) {
        // O que está entre parênteses (o período do curso) nunca se divide em duas linhas.
        const inteiro = html => html.replace(/\([^)]*\)/g, '<span class="whitespace-nowrap">$&</span>');
        const linha = (texto, margem, classe) => texto
          ? '<span class="text-[10px] ' + (classe || 'text-neutral-500 dark:text-neutral-400 font-normal') + ' block' + margem + '">' + inteiro(esc(texto)) + '</span>'
          : '';
        por('info-edu-val',
          esc(g(fo.curso)) +
          '<br>' + linha(g(fo.detalhe), ' mt-0.5') +
          // O certificado é um curso diferente (não a faculdade): destaca em negrito.
          linha(g(fo.certificado), ' mt-1', 'text-neutral-700 dark:text-neutral-300 font-bold'), true);
      }

      if (g(ct.titulo_inicio) || g(ct.titulo_destaque)) {
        por('contact-title', comDestaque(g(ct.titulo_inicio), g(ct.titulo_destaque), g(ct.titulo_fim)), true);
      }
      por('contact-desc', g(ct.descricao));
    });
  }

  async function carregar() {
    try {
      const resp = await fetch('textos.json', { cache: 'no-cache' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      aplicar(await resp.json());
      changeLang(currentLang); // redesenha os textos já com os valores novos
    } catch (erro) {
      console.error('Não foi possível ler textos.json. Os textos fixos do HTML continuam na tela.', erro);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', carregar);
  } else {
    carregar();
  }
})();
