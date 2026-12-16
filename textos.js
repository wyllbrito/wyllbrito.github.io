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

  // Negrito seletivo nos parágrafos do "Sobre mim": uma frase-âncora por
  // parágrafo (nunca o parágrafo inteiro), pra dar pontos de leitura rápida
  // sem pesar o texto todo. O p5 (hobbies) fica sem negrito de propósito —
  // é uma lista solta, destacar um item pareceria arbitrário.
  const negritoParagrafos = {
    pt: [
      'Fazer design é cuidar do outro.',
      'bom design é tão ordinário quanto uma boa maçaneta',
      'troquei o balcão pela tela',
      'intersecção das necessidades do negócio e do usuário',
      null
    ],
    en: [
      'Designing is caring for others.',
      'good design is as ordinary as a good doorknob',
      'traded the counter for the screen',
      'the intersection of business and user needs',
      null
    ]
  };
  const destaqueFrase = (texto, trecho) => {
    if (!trecho) return esc(texto);
    const i = texto.indexOf(trecho);
    if (i === -1) return esc(texto);
    return esc(texto.slice(0, i)) +
      '<strong class="font-semibold text-neutral-900 dark:text-white">' + esc(trecho) + '</strong>' +
      esc(texto.slice(i + trecho.length));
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
      for (let i = 1; i <= 5; i++) {
        const texto = g(s['paragrafo' + i]);
        const trecho = (negritoParagrafos[l] || [])[i - 1];
        por('about-p' + i, destaqueFrase(texto, trecho), true);
      }

      por('info-name-val', g(f.nome));
      por('info-age-val', g(f.idade));
      por('info-base-val', g(f.local));
      por('info-lang-val', g(f.idiomas));
      por('info-nat-val', g(f.nacionalidade));
      if (g(fo.curso)) {
        const linha = (texto, margem, classe) => texto
          ? '<span class="text-[10px] ' + (classe || 'text-neutral-500 dark:text-neutral-400 font-normal') + ' block' + margem + '">' + esc(texto) + '</span>'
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
