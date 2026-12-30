// A página do projeto: o vídeo da abertura, o brandbook em folhas que se cobrem, o evento que corre para o lado
// e a entrada e a saída da montagem em 3D, que só é baixada por quem entra nela.
import { $, $$, calmo, raiz, corpo, en, L_, trocas, lista, rabisca, abre, arq, idioma, ler } from './comum.js?v=5';
const caixa = $('#ver'),
  P = Object.fromEntries(PARADAS.map((s) => [s.id, s])),
  T_ = (pt, eng) => (en() ? eng : pt),
  lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- a logo, desenhada com os mesmos traços da montagem ---------- */
{
  const d = (n) => $(`#marca ${n}`).getAttribute('d'),
    m =
      `<path class="c1" d="${d('.c1')}"/><path class="c2" d="${d('.c2')}"/>` +
      [1, 2, 3, 4].map((n) => `<circle class="r${n}" r="49"/>`).join('');
  document.body.insertAdjacentHTML(
    'afterbegin',
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="tom" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff2b4e"/><stop offset="1" stop-color="#ffd21f"/></linearGradient><path id="ska" fill-rule="evenodd" d="${d('.p1')}"/><path id="mbo" fill-rule="evenodd" d="${d('.p2')}"/><g id="moldura">${m}</g></defs></svg>`,
  );
}
const PAL = '<g class="pal"><use href="#ska" class="p1"/><use href="#mbo" class="p2"/></g>',
  CAIXA = { conj: '-440 -350 880 700', soltas: '-362 -184 724 368', palavra: '-362 -68 724 136' };
// conj: com a moldura · soltas: as peças trocam de lugar · palavra: a tipografia livre, corrida
const logo = (t, cls = '', muda) =>
  `<svg class="logo ${cls} ${{ conj: 'v0', soltas: 'v1', palavra: 'v2' }[t]}" viewBox="${CAIXA[t]}" ${muda ? 'aria-hidden="true"' : 'role="img" aria-label="SKAMBO"'}><g class="tudo"><g class="mold">${$('#moldura').innerHTML}</g>${PAL}</g></svg>`;
// A explosão é a mesma da logo do evento, recortada de lá e presa ao A da palavra: sai sempre do mesmo ponto, no tamanho e no ângulo certos.
const palavraRaio = () =>
  logo('palavra', '', 1).replace(
    '</g></g></svg>',
    `<g transform="translate(-175.6 82.5) scale(.6973) translate(79 -214) scale(1.006 1.016) translate(-1031 -169)"><path class="raio" d="M1179.0 192.1C1179.0 191.5 1180.3 189.9 1187.5 181.5C1189.3 179.3 1191.2 177.1 1191.7 176.4L1192.5 175.3L1191.9 174.8C1191.3 174.4 1188.8 174.2 1176.0 173.7C1171.9 173.5 1164.9 173.2 1160.5 173.0C1146.6 172.4 1147.2 173.2 1153.5 163.6C1163.7 148.1 1166.7 143.4 1166.7 142.8C1166.7 141.9 1165.7 141.9 1152.5 143.5C1147.3 144.1 1145.2 144.1 1144.7 143.5C1144.2 143.0 1145.0 138.9 1148.9 120.7C1150.4 114.0 1151.0 113.6 1133.2 131.9C1130.0 135.2 1127.7 137.3 1127.3 137.3C1126.3 137.3 1125.8 136.7 1118.0 124.1C1110.4 111.9 1108.2 108.7 1107.6 108.7C1107.1 108.7 1106.8 110.0 1106.2 113.9C1104.6 125.0 1101.5 145.0 1101.3 146.1C1100.8 148.1 1100.0 148.1 1094.9 145.7C1092.5 144.6 1088.5 142.9 1086.2 141.8C1083.8 140.8 1077.9 138.1 1073.1 136.0C1064.5 132.0 1063.0 131.5 1063.0 132.5C1063.0 132.8 1065.5 137.9 1068.5 143.9C1071.6 149.9 1074.8 156.2 1075.6 157.8C1077.9 162.4 1077.9 162.5 1068.5 162.8C1045.3 163.7 1046.0 163.6 1046.0 165.1C1046.0 165.5 1047.4 170.0 1049.1 175.1C1053.8 189.7 1053.7 189.8 1043.9 180.1C1040.0 176.3 1032.6 169.1 1027.4 164.1C1018.3 155.2 1017.4 154.2 1018.5 153.4C1018.9 153.0 1030.3 152.3 1049.2 151.5C1054.3 151.2 1055.3 151.0 1055.3 150.1C1055.3 149.8 1052.5 144.9 1049.1 139.1C1045.7 133.2 1042.3 127.4 1041.5 126.0C1039.9 123.0 1035.7 115.8 1033.6 112.3C1032.8 111.0 1031.0 108.0 1029.7 105.7C1028.3 103.4 1026.2 99.8 1025.0 97.6C1020.9 90.8 1021.7 90.6 1031.0 95.4C1034.6 97.2 1046.3 103.2 1057.0 108.6C1067.7 114.0 1079.2 119.8 1082.5 121.5C1088.8 124.8 1089.8 125.1 1090.3 124.1C1090.5 123.7 1090.8 110.7 1091.0 91.5C1091.8 22.7 1091.9 17.6 1092.4 17.1C1093.1 16.5 1093.7 17.1 1094.5 19.1C1108.2 57.0 1120.1 88.5 1126.6 104.8C1129.7 112.5 1129.8 112.5 1132.3 109.8C1133.9 108.1 1149.6 90.3 1154.6 84.5C1155.5 83.4 1157.1 81.6 1158.1 80.5C1161.5 76.6 1171.5 65.1 1173.9 62.5C1178.5 57.4 1185.5 49.4 1189.4 45.0C1196.1 37.2 1197.1 36.2 1197.8 36.4C1198.7 36.8 1198.5 37.6 1193.5 50.9C1190.8 58.0 1187.9 65.7 1187.2 68.0C1185.5 72.8 1184.4 75.8 1174.2 102.9C1166.7 122.7 1166.3 124.2 1167.1 124.5C1167.6 124.7 1173.6 122.5 1186.2 117.5C1191.1 115.6 1197.2 113.2 1199.7 112.3C1206.3 109.9 1208.6 108.9 1217.6 105.4C1229.3 100.9 1229.6 101.2 1221.7 109.7C1216.1 115.6 1212.6 119.5 1207.6 124.9C1206.1 126.6 1202.4 130.6 1199.3 133.8C1186.3 147.7 1181.7 152.9 1181.7 153.4C1181.7 154.1 1182.7 154.6 1185.5 155.0C1186.6 155.2 1188.8 155.5 1190.3 155.8C1191.9 156.1 1199.0 157.3 1206.2 158.5C1226.5 161.9 1226.5 161.9 1226.5 163.0C1226.5 163.8 1226.5 163.8 1217.7 169.3C1216.3 170.2 1208.9 174.8 1201.2 179.7C1193.5 184.5 1185.6 189.4 1183.8 190.6C1180.3 192.7 1179.0 193.1 1179.0 192.1Z"/></g></g></g></svg>`,
  );
// Os três círculos do posicionamento: lisos, sem contorno. Cada encontro escurece um tom, e no centro, onde os três se somam, a palavra aparece.
const circulos = () => {
  const c = (i) => `<circle class="r${i}" cx="${[365, 635, 500][i]}" cy="${[362, 362, 596][i]}" r="318"/>`,
    em = (i, x) => `<g clip-path="url(#roda${i})">${x}</g>`;
  return `<svg viewBox="0 0 1000 930"><defs>${[0, 1, 2].map((i) => `<clipPath id="roda${i}">${c(i)}</clipPath>`).join('')}</defs>${c(0) + c(1) + c(2)}<g class="dois">${em(0, c(1) + c(2)) + em(1, c(2))}</g>${em(0, em(1, `<g class="tres">${c(2)}</g>` + em(2, `<g class="logo v2">${PAL}</g>`)))}</svg>`;
};

/* ---------- as folhas ---------- */
// Uma página só: cada folha vai até a borda, com o papel do projeto por baixo, e a seguinte sobe e cobre a anterior.
const im = (n, w, h, alt, cls = '') =>
  `<img class="${cls}"${alt && !n.endsWith('-logo') ? ' data-amplia' : ''} src="p/${n}.webp" alt="${alt ? L_(alt) : ''}" width="${w}" height="${h}" loading="lazy" decoding="async" draggable="false">`;
const tit = (pt, eng, cls = '') => {
  const t = T_(pt, eng),
    q = t.split('|');
  return `<h2 class="tit ${cls}"${q.length > 1 ? ` aria-label="${q.join('')}"` : ''}>${q.map((x) => `<span>${x}</span>`).join('')}</h2>`;
};
const fl = (cls, ids, html, cap) =>
  `<section class="fl ${cls}" data-ids="${ids}"${cap == null ? '' : ` data-capitulo="${cap}"`}>${html}</section>`;
const aba = (id, n) => L_(P[id].abas[n][1]),
  rot = (id, n) => L_(P[id].abas[n][0]),
  bloco = (id, n, cls = '') => `<div class="bloco ${cls}"><h3>${rot(id, n)}</h3>${aba(id, n)}</div>`;
const pares = (h) => h.replace(/<dt>/g, '<div><dt>').replace(/<\/dd>/g, '</dd></div>');
const similar = () => [...aba('posicionamento', 2).matchAll(/<dt>(.*?)<\/dt><dd>(.*?)\. (.*?)<\/dd>/g)].map((m) => m.slice(1));
const quebra = (pt, eng) =>
  T_(pt, eng)
    .split('|')
    .map((x) => `<span>${x}</span>`)
    .join(' ');
const faixa = (cls = '') => `<div class="corrida ${cls}" aria-hidden="true"><div>${logo('palavra', '', 1).repeat(9)}</div></div>`;

function folhas() {
  const linhas = T_(
    'Promover a <b>arte</b>|<b>brasileira em movimento</b>|e <b>abrir <i></i>espaço na pista</b>|pra quem sempre sentiu|que nunca coube ali.',
    'To promote <b>Brazilian</b>|<b>art in motion</b> and to|<b>open <i></i>space at the park</b>|for those who always felt|they never fit in.',
  )
    .split('|')
    .map((l) => `<span>${l}</span>`)
    .join(' ');
  const encontro = aba('origem', 1),
    lema = encontro.match(/<b>([^<]*(?:moeda de troca|as currency)[^<]*)<\/b>/)[1],
    dna = pares(L_(P.dna.texto));
  const [pre, evi, pri] = similar(),
    pessoa = (n, foto) =>
      `<div class="pessoa"><img src="t/${foto}.webp" alt="" width="144" height="144" loading="lazy">${bloco('publico', n)}</div>`;
  const rel = (n, cls) => {
    const [p, q] = aba('relatos', n).split('</article>');
    return `<div class="relato ${cls}">${p}</article>${q}</div>`;
  };
  const num = (n, id, extra = '') =>
    `<div class="ato ${id}" data-parada="${id}"><b class="n">${n}</b><div><h2>${L_(P[id].nome)
      .replace(/^\d\. /, '')
      .toLowerCase()}</h2>${L_(P[id].texto)}</div>${extra}</div>`;
  return [
    fl(
      'verde capa',
      '',
      `<h2 aria-label="Brandbook 2026: ${T_('guia de marca', 'brand guide')}"><span class="g1">BRAND</span><span class="g2">BOOK<small>2026</small></span><span class="g3">${T_('guia de marca', 'brand guide')}</span></h2>`,
      0,
    ),
    fl(
      'claro origem',
      'origem',
      `${tit('origem', 'origin', 'caixa')}${im('origem', 1100, 802, ['Skatista agachado numa descida, em preto e branco', 'Skater crouching downhill, black and white'], 'grudada')}${bloco('origem', 0, 'a')}<p class="grito">${lema}</p>${bloco('origem', 1, 'b').replace(/\s*<b>[^<]*(?:moeda de troca|as currency)[^<]*<\/b>/, '')}${bloco('origem', 2, 'c')}`,
    ),
    fl(
      'verde proposito',
      'proposito',
      `<h2 class="linha">${L_(P.proposito.titulo)}</h2><q class="vao">${linhas}</q>${bloco('proposito', 1, 'a')}${bloco('proposito', 2, 'b')}`,
    ),
    fl(
      'claro valores',
      'proposito',
      `${im('proposito', 1160, 724, ['Skate no ar e as pernas de quem caiu', 'A board mid-air and the legs of someone falling'], 'grudada')}<h2 class="tit">${rot('proposito', 3).toLowerCase()}</h2>${pares(aba('proposito', 3))}`,
    ),
    fl('verde dna', 'dna', `<h2 class="linha">${T_('DNA da marca', 'brand DNA')}</h2>${dna}`),
    fl(
      'claro mercado',
      'posicionamento',
      `${tit('posicion|amento', 'posi|tioning', 'caixa')}<div class="bloco a">${aba('posicionamento', 0)}</div><div class="rodas" aria-hidden="true">${circulos()}${T_(
        'marcas de skate,sem causa;coletivos,sem produto;arte tradicional,sem skate',
        'skate brands,no cause;collectives,no product;traditional art,no skateboarding',
      )
        .split(';')
        .map((x) => `<p><b>${x.split(',')[0]}</b>${x.split(',')[1]}</p>`)
        .join('')}</div>${pares(aba('posicionamento', 1))}`,
    ),
    fl(
      'claro similares',
      'posicionamento',
      `${tit('simi|lares', 'similar|brands', 'caixa')}
  <article class="evi">${im('evisen-shapes', 956, 392, ['Cinco shapes da Evisen com arte japonesa', 'Five Evisen decks with Japanese art'], 'some')}<h3>${im('evisen-logo', 620, 172, ['Evisen', 'Evisen'], 'some')}</h3><p class="pais">${evi[1]}</p><p>${evi[2]}</p>${im('evisen', 922, 628, ['Skatistas com shapes da Evisen', 'Skaters holding Evisen decks'])}</article>
  <article class="pre"><h3>${im('preduce-logo', 620, 163, ['Preduce', 'Preduce'], 'some')}</h3><p class="pais">${pre[1]}</p><p>${pre[2]}</p>${im('preduce', 1158, 1080, ['Camisetas e shapes da Preduce', 'Preduce T-shirts and decks'])}</article>
  <article class="pri"><h3>${im('prive-logo', 620, 96, ['Privê, Skateboarding Handle With Care', 'Privê, Skateboarding Handle With Care'], 'some')}</h3><p class="pais">${pri[1]}</p><p>${pri[2]}</p>${im('prive', 1160, 555, ['Bolsa, shape e camisa da Privê', 'Privê bag, deck and shirt'])}${im('prive-skate', 638, 1030, ['Skatista da Privê em um salto', 'Privê skater mid-jump'], 'salto')}</article>`,
    ),
    fl(
      'verde publico',
      'publico',
      `${tit('público-|alvo', 'audi|ence')}<div class="todos">${aba('publico', 0)}</div>${pessoa(1, 'bia')}${pessoa(2, 'davi')}${pessoa(3, 'lia')}${faixa()}`,
    ),
    fl(
      'manifesto',
      'manifesto',
      `<div class="raizes" aria-hidden="true"></div><div class="texto"><h2 class="linha">manifesto</h2><p class="pergunta">${L_(P.manifesto.sub).replace('? ', '?<br>')}</p><div class="mono">${[0, 1, 2, 3].map((n) => aba('manifesto', n)).join('')}</div></div>`,
    ),
    fl(
      'claro armorial',
      'armorial',
      `<div class="quadro"><h2 class="tit deita">armorial</h2><p class="credito">${T_('gravuras por: Gilvan Samico, J. Borges', 'woodcuts by: Gilvan Samico, J. Borges')}</p><p class="legenda">${quebra('referências em|xilogravuras,|forma &|estética|(o que mostra)', 'references in|woodcuts,|form &|aesthetics|(what it shows)')}</p><div class="gravuras">${[
        [
          1,
          500,
          932,
          ['Folha de símbolos armoriais: brasões, animais e uma serpente', 'Sheet of Armorial symbols: crests, animals and a serpent'],
        ],
        [2, 620, 945, ['Xilogravura de uma mulher à beira do rio, sob a lua cheia', 'Woodcut of a woman by the river under a full moon']],
        [
          3,
          540,
          989,
          ['Capa da Orquestra Armorial, com aves, guerreiros e uma fera', 'Orquestra Armorial cover with birds, warriors and a beast'],
        ],
        [
          4,
          450,
          668,
          [
            'O Monstro do Sertão, de J. Borges: um sol com corpo de fera',
            'O Monstro do Sertão by J. Borges: a sun with the body of a beast',
          ],
        ],
        [5, 1100, 665, ['Duas serpentes em volta de um pavão e de um peixe', 'Two serpents around a peacock and a fish']],
        [6, 1000, 2008, ['Xilogravura de uma rainha-sol sobre peixes e asas', 'Woodcut of a sun queen over fish and wings']],
      ]
        .map(([n, w, h, alt]) => im('armorial' + n, w, h, alt, `x${n}${/[134]/.test(n) ? ' some' : ''}`))
        .join('')}</div></div>`,
    ),
    fl(
      'claro mangue',
      'mangue',
      `<div class="quadro">${im('mangue-fundo', 862, 937, null, 'some fundo')}${im('mangue1', 900, 1153, ['Cantor de óculos escuros e chapéu ao microfone', 'Singer in sunglasses and hat at the microphone'], 'some voz')}${im('mangue4', 1250, 804, ['Grupo coberto de lama, gesticulando para a câmera', 'Group covered in mud, gesturing at the camera'], 'lama')}<div class="discos">${im('mangue2', 400, 405, ['Capa de disco do mundo livre s/a', 'mundo livre s/a album cover'])}${im('mangue3', 400, 382, ['Capa de Da Lama ao Caos, de Chico Science & Nação Zumbi', 'Cover of Da Lama ao Caos by Chico Science & Nação Zumbi'])}</div><p class="mono">${T_('hip-hop, colapso da modernidade, Caos, ataques de predadores marítimos (principalmente tubarões), moda, Jackson do Pandeiro, Josué de Castro, rádio, sexo não-virtual, sabotagem, música de rua, conflitos étnicos, midiotia, Malcom Maclaren, Os Simpsons e todos os avanços da química aplicados no terreno da alteração e expansão da consciência.', 'hip-hop, the collapse of modernity, Chaos, attacks by marine predators (mostly sharks), fashion, Jackson do Pandeiro, Josué de Castro, radio, non-virtual sex, sabotage, street music, ethnic conflicts, media idiocy, Malcolm McLaren, The Simpsons and every advance in chemistry applied to altering and expanding consciousness.')}</p><div class="fotos">${im('mangue5', 620, 812, ['Banda no palco, com guitarra, cavaquinho e bateria', 'Band on stage with guitar, cavaquinho and drums'])}${im('mangue6', 620, 410, ['Chapéu coberto de fitas brilhantes coloridas', 'Hat covered in shiny coloured ribbons'])}${im('mangue7', 620, 464, ['Escultura de caranguejo gigante à beira do rio, no Recife', 'Giant crab sculpture by the river in Recife'])}</div><h2 class="tit deita">mangue</h2><p class="legenda">${quebra('referências em|posicionamento|político-social|(o que fala)', 'references in|political and|social stance|(what it says)')}</p></div>`,
    ),
    fl(
      'verde abre',
      'logotipo',
      `<div class="raizes" aria-hidden="true"></div><h2>${logo('conj')}</h2><div class="raizes" aria-hidden="true"></div>`,
      1,
    ),
    fl(
      'claro logotipo',
      'logotipo',
      `<div class="preso"><h2 class="tit">${T_('logotipo', 'logo')}</h2>${logo('conj', 'troca')}<ol>${[0, 1, 2].map((n) => `<li>${bloco('logotipo', n)}</li>`).join('')}</ol></div>`,
    ),
    fl(
      'paleta',
      'cores',
      `<div class="chao">${im('cores', 1100, 1559, ['Calçada portuguesa, mangue, tela de computador, cobra coral e concreto', 'Portuguese pavement, mangrove, computer screen, coral snake and concrete'])}<h2 class="tit caixa">${L_(P.cores.titulo)}</h2></div>${[
        ['024128', 'n'],
        ['E2F7BB', 'p'],
        ['E5E5E5', 'u'],
      ]
        .map(
          ([c, k], n) =>
            `<div class="cor ${k}"><p class="mono">#${c}</p><small>${[T_('negativo', 'negative'), T_('positivo', 'positive'), T_('neutro', 'neutral')][n]}</small>${logo('conj')}${logo('soltas', '', 1)}${logo('palavra', '', 1)}</div>`,
        )
        .join('')}`,
    ),
    fl(
      'verde tipos',
      'fontes',
      `<h2 class="linha">${L_(P.fontes.titulo)}</h2>${[...L_(P.fontes.texto).matchAll(/<dt>(.*?)<\/dt><dd>(.*?)<\/dd>/g)].map((m, n) => `<div class="fonte"><p class="${['danfo', 'stix', 'mono'][n]}" aria-hidden="true">${['ABDEFGH', 'abcdefghi', 'abcdefg'][n]}</p><h3>${m[1]}</h3><p>${m[2]}</p></div>`).join('')}`,
    ),
    fl(
      'claro erros',
      'erros',
      `${tit('erros na|aplicação', 'logo|misuse', 'caixa')}<ul>${ERROS.map((e) => `<li><svg class="logo err ${e[0]}" viewBox="-480 -380 960 760" aria-hidden="true"><g class="tudo"><g class="mold">${$('#moldura').innerHTML}</g>${PAL}</g></svg><p>${T_(e[1], e[2])}</p></li>`).join('')}</ul>`,
    ),
    fl(
      'mural shapes',
      'aplicacoes',
      `${im('atelie', 1500, 1323, ['Dois shapes da SKAMBO encostados na parede de um ateliê', 'Two SKAMBO decks leaning on a studio wall'])}${im('shapes', 1800, 1596, ['Shapes com sol, grifo, serpentes e ave em xilogravura', 'Decks with sun, griffin, snakes and bird woodcuts'])}${im('shapes-3', 1500, 1188, ['Três shapes em uma oficina de gravura', 'Three decks in a printmaking workshop'])}${im('shapes-10', 1100, 1219, ['Dez modelos de shape', 'Ten deck designs'])}<div class="placa">${tit('shapes', 'decks')}${aba('aplicacoes', 0)}</div>`,
    ),
    fl(
      'mural adesivos',
      'aplicacoes',
      `${im('adesivo1', 1500, 1837, ['As três versões da logo coladas em um skate gasto', 'All three logo versions stuck on a worn board'])}${im('adesivo2', 1000, 2075, ['Adesivo da SKAMBO em um muro', 'SKAMBO sticker on a wall'])}${im('adesivo3', 1000, 1634, ['Adesivo com as peças soltas em um poste', 'Loose-parts sticker on a lamppost'])}<div class="placa">${tit('adesivos', 'stickers')}${aba('aplicacoes', 1)}</div>`,
    ),
    fl(
      'mural roupas',
      'aplicacoes',
      `${im('loja', 1900, 1372, ['Loja com camisetas, moletons e bonés da SKAMBO', 'Shop with SKAMBO T-shirts, hoodies and caps'])}${im('roupas', 1200, 1091, ['Cinco peças de roupa com a marca', 'Five garments with the logo'])}${im('detalhes', 1900, 437, ['Detalhes das peças: etiqueta, estampa e costura', 'Garment details: label, print and stitching'])}<div class="placa">${tit('vestuário', 'clothing')}${aba('aplicacoes', 2)}</div>`,
    ),
    fl(
      'verde evento',
      'skambal',
      `<h2><img src="t/skambal.svg" alt="SKAMBAL" width="1400" height="420"></h2><div class="filme">${im('filme', 1718, 560, ['Sequência de uma manobra, quadro a quadro, em preto e branco', 'Frame-by-frame sequence of a trick, black and white'])}${im('fita', 370, 239)}${im('fita', 370, 239)}</div>`,
      2,
    ),
    fl(
      'rolo',
      'skambal,leve,monte,ande,local,relatos',
      `<div class="vista" tabindex="0"><div class="trilho">
  <div class="cena1" data-parada="skambal">${L_(P.skambal.texto)}<div class="emblema" aria-hidden="true">${logo('soltas', '', 1)}</div></div>
  <div class="cena2">${im('lixa', 2400, 649, null, 'lixa')}${im('chave', 1400, 1203, null, 'atras')}${num(1, 'leve')}${num(2, 'monte')}</div>
  <div class="cena3">${im('ceu', 1572, 1080, null, 'ceu')}${num(3, 'ande').replace('SKAMBO', '<mark>SKAMBO</mark>')}<div class="tarja" aria-hidden="true">${palavraRaio()}</div>${im('simbolos', 272, 201, null, 'simbolos')}<div class="selos" aria-hidden="true"><b>2026</b><b>${logo('palavra', '', 1)}</b></div><div class="salta">${im('skatista', 566, 901, ['Skatista em um salto, com o braço para cima', 'Skater mid-jump with one arm up'])}</div></div>
  <div class="cena4" data-parada="local">${im('cano', 195, 1500, null, 'cano')}<div class="lugar">${im('palacio', 544, 561, ['Fachada do Palácio Iguaçu, em Curitiba', 'Façade of Palácio Iguaçu in Curitiba'])}<div><h2>${T_('estacionamento <b>palácio iguaçu</b>', '<b>palácio iguaçu</b> parking lot')}</h2>${aba('local', 0)}<p class="quando">${T_('início às <b>13:00h</b><span>domingo</span>', 'starts at <b>1 PM</b><span>Sunday</span>')}</p></div></div></div>
  <div class="cena5"><div class="grade-h"><h2>${rot('local', 1).toLowerCase()}</h2>${aba('local', 1)}</div>${im('chave', 1400, 1203, ['Chave T de skate com a logo gravada', 'Skate T-tool engraved with the logo'], 'chave')}</div>
  <div class="cena6" data-parada="relatos"><h2>${L_(P.relatos.titulo)}</h2>${rel(0, 'a')}${rel(1, 'b')}${rel(2, 'c')}</div>
 </div></div>`,
    ),
  ].join('');
}
$('.corre-logo').innerHTML = logo('palavra');
// O que se mexe por conta própria começa quando a pessoa chega e tem o tempo dela, sem depender da velocidade da rolagem. Longe da vista, para e volta ao começo.
const chega = calmo
  ? null
  : new IntersectionObserver(
      (E) => {
        for (const e of E) {
          if (e.intersectionRatio >= 0.5) e.target.classList.add('chegou');
          else if (!e.isIntersecting) e.target.classList.remove('chegou');
        }
      },
      { threshold: [0, 0.5] },
    );
function desenha() {
  chega?.disconnect();
  caixa.innerHTML = folhas();
  rotulos();
  mede();
  if (chega) for (const e of $$('.vao,.rodas,.corrida')) chega.observe(e);
}

/* ---------- a rolagem: as folhas se cobrem e o evento corre para o lado ---------- */
// base: onde cada folha começa de verdade, sem o grude. Só a folha da vez e as vizinhas grudam, para o celular não empilhar tudo na memória.
let F = [],
  rolo;
/* No celular, o evento é um percurso com paradas: sai devagar, desacelera ao chegar em cada uma e descansa ali o tempo de ler.
   O salto do skatista faz parte do percurso: quem rola é que traz ele, e ele aterrissa quando o cartaz para na tela.
   Onde o navegador permite, tudo isso anda junto com a rolagem, sem passar pelo JavaScript. */
const estreito = matchMedia('(max-width:899px)');
let presos = [];
function rota(t, vw, vh, fim) {
  const q = (s) => t.querySelector(s),
    meio = (s) => {
      let e = q(s),
        x = e.offsetWidth / 2;
      for (; e !== t; e = e.offsetParent) x += e.offsetLeft;
      return x - vw / 2;
    },
    c3 = q('.cena3'),
    P = [
      ['skambal', 0, 0.12],
      ['leve', meio('.leve'), 0.28],
      ['monte', meio('.monte'), 0.28],
      ['ande', meio('.ande'), 0.28],
      ['salto', c3.offsetLeft + c3.offsetWidth - vw, 0.95],
      ['local', meio('.lugar'), 0.3],
      ['grade', meio('.grade-h'), 0.3],
      ['relatos', meio('.relato.a'), 0.26],
      ['', meio('.relato.b'), 0.26],
      ['', fim, 0.12],
    ];
  let y = 0;
  const mapa = [],
    paradas = [];
  P.forEach(([id, x, fica], i) => {
    x = lim(x, 0, fim);
    if (i) {
      const [, a] = mapa.at(-1),
        d = Math.max(vh * 0.5, (x - a) * 0.8);
      for (let n = 1; n < 16; n++) {
        const k = n / 16;
        mapa.push([y + d * k, a + (x - a) * k * k * (3 - 2 * k)]);
      }
      y += d;
    }
    paradas.push({ id, x, de: y, ate: y + fica * vh });
    mapa.push([y, x]);
    y += fica * vh;
    mapa.push([y, x]);
  });
  return { mapa, paradas, total: Math.ceil(y) };
}
function prende(r, t, guia) {
  for (const a of presos) a.cancel();
  presos = [];
  if (!guia) return;
  const { mapa, paradas, total } = guia,
    linha = window.ViewTimeline && new ViewTimeline({ subject: r, axis: 'block' });
  const liga = (e, quadros, a = 0, b = 1) => {
    if (!e) return;
    const o = { fill: 'both', easing: 'linear' };
    if (linha)
      presos.push(e.animate(quadros, { ...o, timeline: linha, rangeStart: `contain ${a * 100}%`, rangeEnd: `contain ${b * 100}%` }));
    else {
      const n = e.animate(quadros, { ...o, delay: a * 1e4, duration: (b - a) * 1e4 });
      n.pause();
      presos.push(n);
    }
  };
  const q = (s) => t.querySelector(s),
    i = paradas.findIndex((p) => p.id === 'salto'),
    p = paradas[i],
    vem = paradas[i - 1].ate,
    em = (y) => y / total,
    A = em(vem + (p.de - vem) * 0.5),
    B = em(p.de + (p.ate - p.de) * 0.72),
    C = em(p.de + (p.ate - p.de) * 0.9);
  liga(
    t,
    mapa.map(([y, x], i) => ({ offset: i === mapa.length - 1 ? 1 : Math.min(1, y / total), transform: `translate3d(${-x}px,0,0)` })),
  );
  liga(q('.tarja .logo'), [{ translate: '0 112%' }, { translate: '0 0' }], em(vem + (p.de - vem) * 0.3), em(p.de + (p.ate - p.de) * 0.1));
  liga(
    q('.salta img'),
    [
      { transform: 'translate(-78%,124%) rotate(-40deg)', easing: 'cubic-bezier(.2,.6,.4,1)' },
      { offset: 0.62, transform: 'translate(-2%,-11%) rotate(9deg)', easing: 'cubic-bezier(.5,0,.4,1)' },
      { offset: 0.86, transform: 'translate(1%,2%) rotate(-2deg)', easing: 'ease-out' },
      { transform: 'none' },
    ],
    A,
    B,
  );
  liga(q('.simbolos'), [{ translate: '0 -140%' }, { translate: '0 0' }], em(p.de), B);
  guia.bum = A + (B - A) * 0.86;
  liga(q('.selos'), [{ opacity: 0 }, { opacity: 1 }], A + (B - A) * 0.8, C);
  const c = paradas.findIndex((p) => p.id === 'grade');
  liga(
    q('.chave'),
    [
      { translate: '9vw 0', rotate: '-3deg' },
      { translate: '-9vw 0', rotate: '3deg' },
    ],
    em(paradas[c].de),
    em(paradas[c + 1].ate),
  );
  r.classList.toggle('solto', !linha);
}
// de um ponto do percurso para a rolagem, e o contrário
function mede() {
  if (!lista()) return;
  const r = $('.rolo'),
    t = r && $('.trilho'),
    anda = t && !calmo ? Math.max(0, t.scrollWidth - raiz.clientWidth) : 0;
  const guia = anda && estreito.matches ? rota(t, raiz.clientWidth, raiz.clientHeight, anda) : null;
  if (r) {
    r.classList.toggle('guiado', !!guia);
    r.style.setProperty('--anda', (guia ? guia.total : anda) + 'px');
    prende(r, t, guia);
  }
  if (t && guia) t.style.transform = '';
  rolo = { r, t, anda, guia };
  let y = topo(caixa);
  F = $$('.fl').map((e) => {
    y += parseFloat(getComputedStyle(e).marginTop) || 0;
    const h = e.offsetHeight,
      f = { e, y, h };
    e.style.setProperty('--h', h + 'px');
    y += h;
    return f;
  });
  passos();
  onde();
}
// Rolar para cima com vontade traz de volta o cabeçalho (idioma, tema, menu); rolar para baixo o esconde. Os pulos da própria página não contam.
let antes = 0,
  soma = 0,
  sobe = false,
  quieto = 0;
function rumo(dentro) {
  const y = scrollY,
    d = y - antes;
  antes = y;
  if (!dentro) ((soma = 0), (sobe = false));
  else if (performance.now() < quieto) soma = 0;
  else if (d) {
    soma = Math.sign(d) === Math.sign(soma) ? soma + d : d;
    if (soma < -80) sobe = true;
    else if (soma > 8) sobe = false;
  }
  corpo.classList.toggle('mostra-topo', sobe);
}
addEventListener('scrollend', () => {
  quieto = Math.min(quieto, performance.now() + 60);
});
let pediu = 0;
const pede = () => (pediu ||= requestAnimationFrame(onde));
function onde() {
  pediu = 0;
  if (!lista() || !F.length) return;
  const y = scrollY,
    vh = innerHeight;
  let k = 0;
  F.forEach((f, i) => {
    if (f.y <= y + vh * 0.45) k = i;
  });
  if (!calmo) F.forEach((f, i) => f.e.classList.toggle('gruda', Math.abs(i - k) < 2));
  const { r, t, anda, guia } = rolo;
  if (t && !rolo.leu && y + vh * 4 > F.at(-1).y) {
    rolo.leu = true;
    t.querySelectorAll('img').forEach((e) => (e.loading = 'eager'));
  } // o navegador só baixaria cada foto quando ela já estivesse na tela
  if (guia) {
    const p = lim(-r.getBoundingClientRect().top / (r.offsetHeight - vh));
    t.querySelector('.cena3').classList.toggle('bum', p >= guia.bum);
    if (r.classList.contains('solto')) for (const a of presos) a.currentTime = p * 1e4;
  } else if (anda) {
    const x = lim(-r.getBoundingClientRect().top, 0, anda);
    if (y + vh * 1.5 > F.at(-1).y) {
      t.style.transform = `translate3d(${-x}px,0,0)`;
      for (const e of t.querySelectorAll('.atras,.chave,.salta'))
        e.style.setProperty(
          '--px',
          (lim((x - e.closest('.trilho>*').offsetLeft + raiz.clientWidth * 0.6) / raiz.clientWidth, -1, 2) - 0.5).toFixed(3),
        );
      const c = t.querySelector('.cena3'),
        s = c.querySelector('.salta'),
        d = (c.offsetLeft + s.offsetLeft + s.offsetWidth / 2 - x) / raiz.clientWidth;
      if (d < 0.86 && d > 0.05) c.classList.add('vai');
      else if (d > 1.2 || d < -0.4) c.classList.remove('vai');
    }
  }
  const lg = $('.logotipo');
  // o logotipo muda de versão conforme a leitura: as peças trocam de lugar, como no escambo
  {
    const n = calmo ? 0 : Math.min(2, Math.floor(lim((y - F.find((f) => f.e === lg).y + vh * 0.12) / (vh * 1.9)) * 3)),
      l = lg.querySelector('.troca');
    if (l.dataset.n != n) {
      l.dataset.n = n;
      l.classList.remove('v0', 'v1', 'v2');
      l.classList.add('v' + n);
      lg.querySelectorAll('li').forEach((li, i) => li.classList.toggle('agora', i === n));
    }
  }
  const fim = F.at(-1),
    dentro = y >= F[0].y - vh * 0.45 && $('#rodape').getBoundingClientRect().top > vh * 0.72,
    c = F.slice(0, k + 1).filter((f) => f.e.dataset.capitulo).length - 1;
  corpo.classList.toggle('dentro', dentro);
  rumo(dentro);
  $$('#partes [data-cap]').forEach((b, i) => {
    b.classList.toggle('aqui', i === c);
    i === c ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
  });
  if (dentro) rabisca();
}
addEventListener('scroll', pede, { passive: true });
let largura = innerWidth;
addEventListener('resize', () => {
  if (!lista() || (innerWidth === largura && innerWidth < 1100)) return pede();
  largura = innerWidth;
  mede();
});
document.fonts?.ready.then(() => mede());

/* ---------- no computador, um gesto passa uma folha ---------- */
// As paradas: o começo de cada folha; se ela não couber na janela, também o fim dela. Na cena que corre para o lado, cada trecho centrado.
let L = [],
  voo = 0,
  mira = null;
function passos() {
  const vh = innerHeight,
    vw = raiz.clientWidth;
  L = [];
  const { r, t, anda, guia } = rolo;
  for (const f of F) {
    if (f.e === r && guia) {
      for (const p of guia.paradas) L.push(f.y + p.de + (p.ate - p.de) * (p.id === 'salto' ? 0.8 : 0.5));
      continue;
    }
    if (f.e === r && anda) {
      const X = [];
      for (const c of t.children) {
        const l = c.offsetLeft,
          w = (c.querySelector('.lixa') || c).offsetWidth;
        X.push(l - (vw - w) / 2);
        if (w > vw * 1.04) X.push(l, l + w - vw);
      }
      X.map((x) => Math.round(lim(x, 0, anda)))
        .sort((a, b) => a - b)
        .forEach((x, i, A) => {
          if (i === A.length - 1 || A[i + 1] - x > vw * 0.25) L.push(f.y + x);
        });
      continue;
    }
    L.push(f.y);
    const sobra = f.h - vh,
      n = sobra > 8 ? Math.ceil(sobra / (vh * 0.96)) : 0;
    for (let i = 1; i <= n; i++) L.push(f.y + (sobra * i) / n);
  }
  L.push(topo($('#fim')));
  L = L.map(Math.round);
}
// A folha sobe inteira, no tempo dela, e desacelera ao chegar
function leva(y) {
  cancelAnimationFrame(voo);
  mira = y;
  const a = scrollY,
    d = y - a,
    t0 = performance.now(),
    dura = lim(420 + Math.abs(d) * 0.42, 480, 1050);
  quieto = Math.min(quieto, t0);
  const anda = (t) => {
    const k = lim((t - t0) / dura);
    scrollTo({ top: a + d * (1 - (1 - k) ** 3.4), behavior: 'instant' });
    if (k < 1) voo = requestAnimationFrame(anda);
    else mira = null;
  };
  voo = requestAnimationFrame(anda);
}
// A primeira volta da roda (ou do trackpad) decide; o resto do mesmo impulso é absorvido. Antes da primeira folha e depois da última, a rolagem é a normal.
{
  const fino = matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)'),
    vale = (e) =>
      lista() &&
      !calmo &&
      fino.matches &&
      L.length > 1 &&
      !e.ctrlKey &&
      !e.defaultPrevented &&
      !e.target.closest?.('dialog,[popover]') &&
      (window.visualViewport?.scale || 1) < 1.02;
  const seguinte = (y, s) => (s > 0 ? L.find((p) => p > y + 4) : L.findLast((p) => p < y - 4)),
    fora = (y) => y < L[0] - 2 || y > L.at(-1) + 2;
  let tRoda = -1e4,
    tPasso = -1e4,
    rumo = 0,
    forte = 0,
    soma = 0,
    pico = 0,
    fundo = 0,
    andou = false,
    veio = false,
    yAntes = scrollY;
  const chega = (y, t) => {
    veio = false;
    andou = true;
    tPasso = t;
    leva(y);
  };
  addEventListener(
    'wheel',
    (e) => {
      if (!vale(e) || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const d = e.deltaY * [1, 40, innerHeight][e.deltaMode],
        a = Math.abs(d),
        s = Math.sign(d),
        t = e.timeStamp,
        desde = t - tPasso;
      if (t - tRoda > 400) veio = false;
      if (
        s !== rumo ||
        (t - tRoda > 160 && desde > 250) ||
        (desde > 760 && ((fundo < pico * 0.6 && a > fundo * 1.5 + 6) || (a >= 80 && a === forte)))
      )
        ((andou = false), (soma = pico = 0));
      if (a >= pico) pico = fundo = a;
      else fundo = Math.min(fundo, a);
      tRoda = t;
      rumo = s;
      forte = a;
      const y = mira ?? scrollY;
      if (fora(y)) {
        veio = true;
        return;
      }
      if (veio) {
        e.preventDefault();
        return chega(s > 0 ? L[0] : L.at(-1), t);
      }
      const p = seguinte(y, s);
      if (p == null) {
        if (andou) e.preventDefault();
        return;
      }
      e.preventDefault();
      if (!andou && Math.abs((soma += d)) >= 24) chega(p, t);
    },
    { passive: false },
  );
  // quem entra embalado, vindo de fora, para na primeira folha que encontra
  addEventListener(
    'scroll',
    () => {
      const y = scrollY,
        a = yAntes,
        t = performance.now();
      yAntes = y;
      if (mira != null || t - tRoda > 300 || !vale({ target: raiz })) return;
      if (rumo > 0 && a < L[0] - 2 && y >= L[0]) chega(L[0], t);
      else if (rumo < 0 && a > L.at(-1) + 2 && y <= L.at(-1)) chega(L.at(-1), t);
    },
    { passive: true },
  );
  addEventListener('keydown', (e) => {
    const s = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (
      !s ||
      !vale(e) ||
      e.altKey ||
      e.metaKey ||
      e.target.closest?.('input,select,textarea' + (e.key === ' ' ? ',button,a,[data-amplia]' : ''))
    )
      return;
    const y = mira ?? scrollY,
      p = seguinte(y, s);
    if (fora(y) || p == null) return;
    e.preventDefault();
    if (e.timeStamp - tPasso < (e.repeat ? 760 : 120)) return;
    tPasso = e.timeStamp;
    leva(p);
  });
}

/* ---------- no toque, arrastar o evento para o lado passa uma parada ---------- */
{
  let d = null;
  const vista = (e) => rolo?.guia && e.target.closest?.('.vista');
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !e.isPrimary || !vista(e)) return (d = null);
    cancelAnimationFrame(voo);
    mira = null;
    d = { x: e.clientX, y: e.clientY, t: e.timeStamp, de: scrollY, vai: false };
  });
  addEventListener('pointermove', (e) => {
    if (!d || !e.isPrimary) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.vai && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.2) d.vai = true;
    if (d.vai) scrollTo({ top: d.de - dx * 0.7, behavior: 'instant' });
  });
  const solta = (e) => {
    if (!d) return;
    const dx = e.clientX - d.x,
      rapido = Math.abs(dx) / (e.timeStamp - d.t) > 0.35,
      s = d;
    d = null;
    if (!s.vai || e.type === 'pointercancel') return;
    const f = F.find((f) => f.e === rolo.r),
      V = [...L].filter((y) => y >= f.y - 2 && y <= f.y + f.h),
      k = V.reduce((m, y, i) => (Math.abs(y - s.de) < Math.abs(V[m] - s.de) ? i : m), 0),
      passa = Math.abs(dx) > 46 || rapido;
    const y = passa ? (dx < 0 ? V.find((y) => y > s.de + 24) : V.findLast((y) => y < s.de - 24)) : V[k];
    if (y != null) leva(y);
  };
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, solta);
}

/* ---------- o vídeo da abertura ---------- */
{
  const v = $('#hero video'),
    pc = matchMedia('(min-width:900px)');
  let perto = false;
  const veste = () => {
    if (!perto || calmo || !lista()) return v.pause();
    const f = `t/abre-${pc.matches ? 'pc' : 'cel'}.mp4`;
    if (v.getAttribute('src') !== f) v.src = f;
    v.play().catch(() => {});
  };
  pc.addEventListener('change', veste);
  new IntersectionObserver(
    ([e]) => {
      perto = e.isIntersecting;
      veste();
    },
    { rootMargin: '120px' },
  ).observe(v);
}

/* ---------- montagem: entra, sai e lembra onde a pessoa estava ---------- */
let cena,
  parou = 0;
const vai = (y, desliza) => {
    cancelAnimationFrame(voo);
    mira = null;
    quieto = performance.now() + (desliza && !calmo ? 3000 : 150);
    scrollTo({ top: Math.max(0, y), behavior: desliza && !calmo ? 'smooth' : 'instant' });
  },
  topo = (e) => scrollY + e.getBoundingClientRect().top;
function rotulos() {
  const m = !lista(),
    b = $('#partes [data-cap="0"]');
  b.textContent = T_('Marca', 'Brand');
  for (const x of $$('#partes [data-cap]')) delete x.dataset.tm;
  for (const a of $$('.seta-volta,#partes .sai'))
    a.setAttribute(
      'aria-label',
      m ? T_('Voltar para a página da SKAMBO', 'Back to the SKAMBO page') : T_('Voltar para onde você estava', 'Back to where you were'),
    );
}
const adianta = () => {
  for (const f of ['cena.js?v=17', 'lib/three.module.min.js', 'lib/three.core.min.js'])
    document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: f }));
};
// O convite cresce até ocupar a tela inteira e só então a cena assume, no mesmo enquadramento do vídeo
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function abreCena() {
  const h = $('#hero'),
    q = h.getBoundingClientRect();
  adianta();
  if (calmo || q.bottom < innerHeight * 0.2 || q.top > innerHeight * 0.8) return;
  h.parentNode.style.setProperty('--hero', q.height + 'px');
  h.style.setProperty('--de', `${q.top}px 0 ${innerHeight - q.bottom}px`);
  h.classList.add('abrindo');
  h.getBoundingClientRect();
  h.classList.add('aberto');
  await espera(720);
}
async function monta() {
  if (!lista()) return;
  const y = scrollY;
  await abreCena();
  if (!lista()) return;
  parou = y;
  raiz.classList.add('montagem');
  $('#hero').classList.remove('abrindo', 'aberto');
  corpo.classList.remove('dentro', 'mostra-topo');
  rotulos();
  vai(0);
  for (const x of [window.clarity, window.gtag]) x?.('event', 'montar_skate');
  try {
    const primeira = !cena,
      m = await (cena ||= import('./cena.js?v=17'));
    if (!primeira && !lista()) m.retoma();
    $('#folhas h1')?.focus({ preventScroll: true });
  } catch (e) {
    console.warn('Sem 3D:', e?.message);
    cena = null;
    $$('[data-montar]').forEach((b) => b.remove());
    $('#sem3d').hidden = false;
    if (location.hash === '#montar') history.replaceState(null, '', location.pathname);
    pagina();
  }
}
// Onde fica cada etapa na página. No evento, a folha é uma só: conta também quanto ela já correu para o lado.
function lugar(etapa) {
  const f = F.find((f) => f.e.dataset.ids.split(',').includes(etapa));
  if (!f) return;
  if (f.e === rolo.r && rolo.guia) {
    const p = rolo.guia.paradas.find((p) => p.id === etapa);
    return f.y + (p ? p.de + (p.ate - p.de) * (etapa === 'skambal' ? 0 : 0.4) : 0);
  }
  const p = f.e === rolo.r && f.e.querySelector(`[data-parada="${etapa}"]`);
  return (
    f.y +
    (p && !calmo ? lim(p.getBoundingClientRect().left - rolo.t.getBoundingClientRect().left - raiz.clientWidth * 0.08, 0, rolo.anda) : 0)
  );
}
function pagina(etapa) {
  if (lista()) return;
  const m = $('#mapa');
  if (m.matches(':popover-open')) m.hidePopover();
  raiz.classList.remove('montagem');
  corpo.classList.remove('fim', 'rua', 'dentro', 'mostra-topo');
  sobe = false;
  rotulos();
  mede();
  vai(etapa === 'topo' ? 0 : etapa === 'inicio' ? topo(caixa) : etapa === 'fim' ? topo($('#fim')) : (lugar(etapa) ?? parou));
  onde();
}
const sai = (etapa) => {
  if (location.hash === '#montar') history.pushState(null, '', location.pathname + location.search);
  pagina(etapa);
};
addEventListener('popstate', () => (location.hash === '#montar' ? monta() : pagina()));

document.addEventListener('click', (e) => {
  const b = e.target.closest('button,a');
  if (!b) return;
  const d = b.dataset;
  if ('montar' in d) {
    if (location.hash !== '#montar') history.pushState(null, '', '#montar');
    return monta();
  }
  if ('inicio' in d) {
    sai('topo');
    return cena?.then((m) => m.zera());
  } // no fim da montagem: volta ao alto da página, e a próxima vez começa do começo
  if ('completo' in d) return lista() ? vai(topo(caixa), 1) : sai($('.folha.on')?.id.slice(2) || 'inicio');
  if (!lista()) return;
  if (d.cap) vai(F.filter((f) => f.e.dataset.capitulo)[d.cap].y, 1);
  else if (b.id === 'volta') {
    vai(0, 1);
    $('.wb').focus({ preventScroll: true });
  } else if (d.slides)
    abre(
      Object.keys(SLIDES).filter((n) => (n[0] === 'k') === (d.slides === 'evento')),
      0,
    );
});
// Dentro da montagem, a seta do cabeçalho volta para a página, não para o portfólio
addEventListener(
  'click',
  (e) => {
    if (lista() || !e.target.closest('.seta-volta,#partes .sai') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    e.stopPropagation();
    sai();
  },
  true,
);
for (const t of ['pointerenter', 'focus']) $('#hero [data-montar]').addEventListener(t, adianta, { once: true });

// Trocar o idioma no meio da página mantém a pessoa na mesma folha
trocas.push(() => {
  const y = scrollY,
    k = F.findLastIndex((f) => f.y <= y + innerHeight * 0.4),
    d = k < 0 ? 0 : (y - F[k].y) / F[k].h,
    fim = F.length && y > topo($('#fim')) - innerHeight * 0.5 && raiz.scrollHeight - y;
  quieto = performance.now() + 300;
  desenha();
  if (lista() && k >= 0) vai(fim ? raiz.scrollHeight - fim : F[k].y + d * F[k].h);
});
idioma(ler('wyll-lang') === 'en' ? 'en' : 'pt');
if (location.hash === '#montar') monta();
else if (location.hash === '#completo') vai(topo(caixa));
