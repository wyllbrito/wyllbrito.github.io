// Texto para quem lê o site sem rodar script (buscadores, leitores automáticos, navegador sem JavaScript):
// - SKAMBO e Avança montam o conteúdo no navegador, então ganham uma versão em texto dentro de <noscript>;
// - a home ganha os dados estruturados (quem sou, quais projetos), e o site, um sitemap.xml.
// Rode sempre que conteudo.js, tela.js ou projetos.json mudarem: node _build/leitura.js
// Depois, para o HTML gerado voltar a ficar legível: npx prettier --write "**/index.html"
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const raiz = path.join(__dirname, '..'),
  ler = (f) => fs.readFileSync(path.join(raiz, f), 'utf8'),
  SITE = 'https://wyllbrito.github.io/';
const limpa = (h) =>
  h
    .replace(/<article class="post">[\s\S]*?<\/article>/g, '')
    .replace(/<img[^>]*alt=["']([^"']+)["'][^>]*>/g, ' $1 ')
    .replace(/<(svg|button|figure)[\s\S]*?<\/\1>/g, '')
    .replace(/<\/(p|li|dt|dd|h\d|tr)>/g, '\n')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ([.,;:!?])/g, '$1');
const ps = (h) =>
  limpa(h)
    .split('\n')
    .map((x) => x.trim())
    .filter((x) => x.length > 1)
    .map((x) => `<p>${x}</p>`)
    .join('');
const maiuscula = (x) => x.charAt(0).toUpperCase() + x.slice(1);
function grava(arquivo, nome, html) {
  const h = ler(arquivo),
    re = new RegExp(`<!--${nome}-->[\\s\\S]*?<!--/${nome}-->`);
  if (!re.test(h)) throw new Error(`${arquivo}: falta a marca ${nome}`);
  fs.writeFileSync(
    path.join(raiz, arquivo),
    h.replace(re, () => `<!--${nome}-->${html}<!--/${nome}-->`),
  );
  console.log(arquivo, nome, limpa(html).split(/\s+/).length, 'palavras');
}

// SKAMBO: as mesmas paradas da montagem, sem os relatos (são imaginados)
const caixa = {};
vm.runInNewContext(ler('skambo/conteudo.js') + ';globalThis.P=PARADAS', caixa);
grava(
  'skambo/index.html',
  'leitura',
  '<noscript><div class="leitura">' +
    caixa.P.filter((p) => !['inicio', 'relatos', 'fim'].includes(p.id))
      .map(
        (p) =>
          `<h2>${maiuscula(limpa(p.titulo[0]).trim())}</h2>` +
          (p.sub ? ps(p.sub[0]) : '') +
          (p.texto ? ps(p.texto[0]) : '') +
          (p.abas || [])
            .map(([rotulo, conteudo]) => {
              const t = ps(conteudo[0]);
              return t && `<h3>${limpa(rotulo[0]).trim()}</h3>${t}`;
            })
            .join(''),
      )
      .join('') +
    '</div></noscript>',
);

// Avança: a parte de trabalho da apresentação
const t = ler('avanca/tela.js'),
  i = t.indexOf('const TEXTOS ='),
  T = vm.runInNewContext('(' + t.slice(t.indexOf('{', i), t.indexOf('\n  };', i) + 4) + ')').pt;
const itens = (l) => `<ul>${l.map((x) => `<li>${limpa(x).trim()}</li>`).join('')}</ul>`;
grava(
  'avanca/index.html',
  'leitura',
  '<noscript><div class="leitura">' +
    [
      [T.expectativa, itens(T.lista)],
      [T.realidade, ps(T.real)],
      [
        T.cotidiano,
        [
          [T.logistica, T.t1],
          [T.seguranca, T.t2],
          [T.administrativo, T.t3],
        ]
          .map(([n, l]) => `<h3>${n}</h3>${itens(l)}`)
          .join(''),
      ],
      [
        T.aprimorando,
        [
          [T.sustentabilidade, T.p1],
          [T.espaco, T.p2],
          [T.comunicacao, T.p3],
        ]
          .map(([n, x]) => `<h3>${n}</h3>${ps(x)}`)
          .join(''),
      ],
      [T.conclusao, T.fim.map(ps).join('')],
    ]
      .map(([n, h]) => `<h2>${n}</h2>${h}`)
      .join('') +
    '</div></noscript>',
);

// Home: dados estruturados e mapa do site
const projetos = JSON.parse(ler('projetos.json')).projetos,
  semMarca = (x) => x.replace(/\*/g, ''),
  eu = { '@id': SITE + '#eu' };
const lista = projetos.map((p) => ({
  '@type': 'CreativeWork',
  name: semMarca(p.titulo.pt),
  description: semMarca(p.descricao.pt),
  genre: []
    .concat(p.tag || [])
    .map((x) => x.pt)
    .filter((x) => x !== 'Interativo')
    .join(', '),
  url: SITE + p.endereco,
  image: SITE + p.capa,
  creator: eu,
}));
grava(
  'index.html',
  'dados',
  `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': SITE + '#eu',
        name: 'Wyllams Brito',
        alternateName: 'Wyll Brito',
        description: ler('index.html').match(/name="description"\s+content="([^"]*)"/)[1],
        url: SITE,
        homeLocation: { '@type': 'Place', name: 'Curitiba, PR, Brasil' },
        knowsLanguage: ['pt-BR', 'en'],
        affiliation: { '@type': 'CollegeOrUniversity', name: 'Universidade Positivo' },
        sameAs: ler('index.html')
          .match(/https:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?/g)
          ?.slice(0, 1),
      },
      { '@type': 'ItemList', name: 'Projetos', itemListElement: lista.map((item, k) => ({ '@type': 'ListItem', position: k + 1, item })) },
    ],
  })}</script>`,
);
fs.writeFileSync(
  path.join(raiz, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...projetos.map((p) => p.endereco)].map((u) => `<url><loc>${SITE + u}</loc></url>`).join('\n')}\n</urlset>\n`,
);
fs.writeFileSync(path.join(raiz, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
