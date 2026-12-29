// Conteúdo da montagem, na ordem das paradas. Cada texto vem dos slides do projeto: [português, inglês].
// cap: capítulo do menu (0 Skate, 1 Logo, 2 SKAMBAL) · sub: linha de apoio · abas: [rótulo, conteúdo] · slides: miniaturas que abrem o slide original
// Os relatos são posts, como nos slides. São um print: nada ali é botão, e as contas são as do slide.
const IC = {
  fala: 'M20.5 11.6a8.3 8.3 0 0 1-12 7.4L3.6 20.4 5 15.8a8.3 8.3 0 1 1 15.5-4.2Z',
  volta: 'M4 9.5 7.5 6 11 9.5M7.5 6.4v8.1a3 3 0 0 0 3 3h3M20 14.5 16.5 18 13 14.5M16.5 17.6V9.5a3 3 0 0 0-3-3h-3',
  gosto: 'M12 20.3S3.6 15.4 3.6 9.3A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.4 2.6c0 6.1-8.4 11-8.4 11Z',
};
const post = (foto, nome, arroba, hora, contas, falas) =>
  falas.map((f, l) => {
    const n = (v) => (v < 1000 ? v : (v / 1000).toFixed(1).replace('.', l ? '.' : ',') + (l ? 'K' : ' mil')),
      conta = (i, k, o) =>
        `<span role="img" aria-label="${n(contas[i])} ${o[l]}"><svg viewBox="0 0 24 24"><path d="${IC[k]}"/></svg><i>${n(contas[i])}</i></span>`;
    return `<article class="post"><header><img src="t/${foto}.webp" alt="" width="44" height="44"><p><b>${nome}</b><span>${arroba}</span></p></header><p class="fala">${f}</p><p class="hora">${hora[l]}</p><footer>${conta(0, 'fala', ['citações', 'quotes'])}${conta(1, 'volta', ['republicações', 'reposts'])}${conta(2, 'gosto', ['curtidas', 'likes'])}</footer></article>`;
  });
const relato = (p, textos) => p.map((h, l) => h + textos[l]);
const PARADAS = [
  {
    id: 'inicio',
    cap: 0,
    nome: ['Escolha', 'Choose'],
    titulo: ['escolha um shape', 'choose a deck'],
    texto: [
      '<p>Ele é a base do skate. <b>Cada peça que entra abre uma parte da marca</b>.</p>',
      '<p>It is the base of the skateboard. <b>Each part you add opens a part of the brand</b>.</p>',
    ],
    acoes: 'shapes',
  },

  {
    id: 'origem',
    cap: 0,
    nome: ['Origem', 'Origin'],
    titulo: ['origem', 'origin'],
    sub: ['shape: a base de tudo', 'deck: the base of everything'],
    abas: [
      [
        ['O chão', 'The ground'],
        [
          '<p>O skate veio de fora, das piscinas secas e calçadas lisas da Califórnia. No Brasil, deu de cara em <b>outro chão</b>: piso esburacado, asfalto ruim, arquitetura hostil e, em 1988, a <b>proibição do skate</b> nas ruas de São Paulo, revogada pouco depois.</p><p>Skatista era rotulado de vagabundo e marginal, quase não havia pista segura e peça boa custava caro. Foi nesse aperto que a comunidade aprendeu a <b>se virar junto</b>.</p>',
          '<p>Skateboarding came from abroad, from the empty pools and smooth sidewalks of California. In Brazil it hit a <b>different ground</b>: potholes, rough asphalt, hostile architecture and, in 1988, a <b>ban on skating</b> in the streets of São Paulo, lifted soon after.</p><p>Skaters were labeled bums and outcasts, safe spots were rare and good parts were expensive. In that squeeze the community learned to <b>get by together</b>.</p>',
        ],
      ],
      [
        ['O encontro', 'The encounter'],
        [
          '<p>A SKAMBO nasce em <b>Recife</b>, cidade onde dois movimentos que pareciam não combinar já tinham se encontrado: o <b>Movimento Armorial</b> e o <b>Manguebeat</b>. A marca junta os dois: rosto armorial, alma mangue.</p><p>SKAMBO vem de <b>escambo</b>: escambar é permutar, trocar. Troca de vivência, de conhecimento, de cultura. Hoje você é ajudado, amanhã passa pra frente. <b>Comunidade como moeda de troca.</b></p>',
          '<p>SKAMBO is born in <b>Recife</b>, a city where two movements that seemed not to match had already met: the <b>Armorial Movement</b> and <b>Manguebeat</b>. The brand brings both together: armorial face, mangrove soul.</p><p>SKAMBO comes from <b>“escambo”</b>, Portuguese for barter. Trading experience, knowledge and culture. Today you get help, tomorrow you pass it on. <b>Community as currency.</b></p>',
        ],
      ],
      [
        ['A marca', 'The brand'],
        [
          '<p>Começou em 2026 fazendo <b>arte em shapes</b>, logo evoluiu para peças mais específicas e, mais adiante, entrou para o segmento de roupas. Sempre com a ideia central em mente:</p><p>Criar e vender shapes e peças com <b>arte brasileira de raiz</b>, <b>qualidade real</b> e <b>preço acessível</b>, e <b>abrir espaço</b> (sessões, trocas, parcerias com artistas) para quem está chegando na pista.</p>',
          '<p>It started in 2026 making <b>art on decks</b>, soon grew into more specific parts and later moved into clothing. Always with the central idea in mind:</p><p>To create and sell decks and parts with <b>rooted Brazilian art</b>, <b>real quality</b> and <b>fair prices</b>, and to <b>open space</b> (sessions, swaps, partnerships with artists) for those just arriving.</p>',
        ],
      ],
    ],
    slides: ['b01', 'b03'],
  },

  {
    id: 'proposito',
    cap: 0,
    nome: ['Propósito', 'Purpose'],
    titulo: ['propósito', 'purpose'],
    sub: ['shape: o que sustenta a marca', 'deck: what holds the brand up'],
    abas: [
      [
        ['Propósito', 'Purpose'],
        [
          '<q class="grande">Promover a <b>arte brasileira em movimento</b> e <b>abrir espaço na pista</b> pra quem sempre sentiu que nunca coube ali.</q>',
          '<q class="grande">To promote <b>Brazilian art in motion</b> and <b>open space at the skatepark</b> for those who always felt they never fit in.</q>',
        ],
      ],
      [
        ['Missão', 'Mission'],
        [
          '<p class="grande">Criar skates e peças que fomentem a <b>arte brasileira</b>, com qualidade real e preço acessível, e abrir espaço para <b>quem está chegando</b>: sessões, trocas e parcerias com artistas.</p>',
          '<p class="grande">To create skateboards and parts that foster <b>Brazilian art</b>, with real quality and fair prices, and to open space for <b>newcomers</b>: sessions, swaps and partnerships with artists.</p>',
        ],
      ],
      [
        ['Visão', 'Vision'],
        [
          '<p class="grande">Ser a marca que prova que skate se divide: <b>mais gente nas pistas, mais arte brasileira em movimento.</b></p>',
          '<p class="grande">To be the brand that proves skateboarding is meant to be shared: <b>more people at the park, more Brazilian art in motion.</b></p>',
        ],
      ],
      [
        ['Valores', 'Values'],
        [
          '<dl class="curto dois"><dt>escambo</dt><dd>troca entre iguais</dd><dt>verdade</dt><dd>mostrar a realidade como ela é</dd><dt>respeito</dt><dd>artistas sempre creditados e remunerados</dd><dt>pluralidade</dt><dd>lugar para quem começa e para quem já voou a escadaria</dd><dt>insistência</dt><dd>cair, levantar e tentar de novo</dd><dt>acessibilidade</dt><dd>preço justo como princípio, não como promoção</dd></dl>',
          '<dl class="curto dois"><dt>barter</dt><dd>trading as equals</dd><dt>truth</dt><dd>showing reality as it is</dd><dt>respect</dt><dd>artists always credited and paid</dd><dt>plurality</dt><dd>room for beginners and for those who already flew the stairs</dd><dt>persistence</dt><dd>fall, get up and try again</dd><dt>accessibility</dt><dd>fair price as a principle, not a promotion</dd></dl>',
        ],
      ],
    ],
    slides: ['b05'],
  },

  {
    id: 'dna',
    cap: 0,
    nome: ['DNA', 'DNA'],
    titulo: ['DNA', 'DNA'],
    sub: ['lixa: onde o pé firma', 'grip tape: where the foot holds'],
    texto: [
      '<dl class="curto dois"><dt>enraizado</dt><dd>honra o que veio antes sem congelar; leva a raiz para frente</dd><dt>conectado</dt><dd>liga o de fora ao de dentro, o analógico ao digital</dd><dt>áspero</dt><dd>mostra o real, sem filtro</dd><dt>sensível</dt><dd>percebe o desconforto de quem chega e muda o jeito de agir</dd><dt>plural</dt><dd>tem lugar para vários jeitos de andar, de ser e de falar</dd><dt>insistente</dt><dd>cai, levanta e tenta de novo</dd></dl>',
      '<dl class="curto dois"><dt>rooted</dt><dd>honors what came before without freezing it; carries the root forward</dd><dt>connected</dt><dd>links the outside to the inside, analog to digital</dd><dt>rough</dt><dd>shows what is real, unfiltered</dd><dt>sensitive</dt><dd>notices newcomers’ discomfort and changes how it acts</dd><dt>plural</dt><dd>has room for many ways of riding, being and speaking</dd><dt>persistent</dt><dd>falls, gets up and tries again</dd></dl>',
    ],
    slides: ['b04'],
  },

  {
    id: 'manifesto',
    cap: 0,
    nome: ['Manifesto', 'Manifesto'],
    titulo: ['manifesto', 'manifesto'],
    sub: [
      'Pra quem o skate é feito? E pra quem ele <mark>não</mark> é?',
      'Who is skateboarding made for? And who is it <mark>not</mark> for?',
    ],
    classe: 'escura',
    abas: [
      [
        ['A rua', 'The street'],
        [
          '<p>O skate veio de fora, das piscinas secas e calçadas lisas da Califórnia. No Brasil, deu de cara em <b>outro chão</b>: piso esburacado, asfalto ruim, arquitetura hostil, e <b>até proibição em 88</b>.</p>',
          '<p>Skateboarding came from abroad, from the empty pools and smooth sidewalks of California. In Brazil it hit a <b>different ground</b>: potholes, rough asphalt, hostile architecture, and <b>even a ban in ’88</b>.</p>',
        ],
      ],
      [
        ['Quem anda', 'Who rides'],
        [
          '<p>Essas ruas não são vistas, mas <b>a gente mostra</b>. E mostra quem anda nelas: quem tá começando a remar, mulheres, pessoas trans e queer, gente que ouve o tempo todo que <b>a pista não é sua</b>.</p>',
          '<p>These streets go unseen, but <b>we show them</b>. And we show who rides them: people taking their first pushes, women, trans and queer people, everyone who keeps hearing <b>the park isn’t theirs</b>.</p>',
        ],
      ],
      [
        ['A mistura', 'The mix'],
        [
          '<p>Unimos dois movimentos contraditórios entre si (Armorial e Manguebeat) em uma proposta única, para provar que <b>cultura humana de verdade</b> não se faz em uma bolha.</p>',
          '<p>We join two contradictory movements (Armorial and Manguebeat) in a single proposal, to prove that <b>real human culture</b> isn’t made in a bubble.</p>',
        ],
      ],
      [
        ['A troca', 'The trade'],
        [
          '<p><b>Ninguém chega sabendo. Ninguém sai devendo.</b> Shape firme, preço justo, arte se movendo. Quem não tem, faz escambo. Ou melhor, faz <mark>SKAMBO</mark>.</p>',
          '<p><b>Nobody arrives knowing. Nobody leaves owing.</b> Solid deck, fair price, art in motion. Those who don’t have, barter. Or rather, <mark>SKAMBO</mark>.</p>',
        ],
      ],
    ],
    slides: ['b08'],
  },

  {
    id: 'armorial',
    cap: 0,
    nome: ['Armorial', 'Armorial'],
    titulo: ['armorial', 'armorial'],
    sub: ['eixo da frente: o que mostra', 'front truck: what it shows'],
    texto: [
      '<p>O Movimento Armorial, dos anos 1970, fez da <b>xilogravura</b> e do cordel uma arte de raiz brasileira.</p><p>É a referência de <b>forma e estética</b> da marca, a partir das gravuras de <b>Gilvan Samico</b> e <b>J. Borges</b>.</p>',
      '<p>The Armorial Movement, from the 1970s, turned <b>woodcut</b> and cordel booklets into a rooted Brazilian art.</p><p>It is the brand’s reference for <b>form and aesthetics</b>, through the prints of <b>Gilvan Samico</b> and <b>J. Borges</b>.</p>',
    ],
    slides: ['b09'],
  },

  {
    id: 'mangue',
    cap: 0,
    nome: ['Mangue', 'Mangue'],
    titulo: ['mangue', 'mangue'],
    sub: ['eixo de trás: o que fala', 'back truck: what it says'],
    texto: [
      '<p>O Manguebeat, dos anos 1990, enfiou uma antena na lama e mostrou que <b>o de fora pode fazer o de dentro aparecer</b>.</p><p>É a referência do <b>posicionamento político e social</b>. Dois movimentos opostos, e <b>o skate só anda com os dois</b>.</p>',
      '<p>Manguebeat, from the 1990s, stuck an antenna in the mud and showed that <b>what’s outside can bring out what’s inside</b>.</p><p>It is the reference for the brand’s <b>political and social stance</b>. Two opposite movements, and <b>the board only rides with both</b>.</p>',
    ],
    slides: ['b10'],
  },

  {
    id: 'publico',
    cap: 0,
    nome: ['Público-alvo', 'Audience'],
    titulo: ['público-alvo', 'audience'],
    sub: ['rodinhas: quem faz a marca andar', 'wheels: who makes the brand roll'],
    abas: [
      [
        ['Todos', 'Everyone'],
        [
          '<p>Adolescentes, jovens adultos e adultos que andam de skate ou têm interesse nele, com vontade de se expressar e posição política ativa, que <b>são ou defendem pessoas oprimidas</b>: LGBTQIA+, pretas, pardas e indígenas. Inclui quem já é da cena e quem nunca entrou numa pista.</p>',
          '<p>Teenagers, young adults and adults who skate or are curious about it, eager to express themselves and politically active, who <b>are or stand up for oppressed people</b>: LGBTQIA+, Black, mixed-race and Indigenous. It includes those already in the scene and those who never set foot in a skatepark.</p>',
        ],
      ],
      [
        ['Bia, 16', 'Bia, 16'],
        [
          '<p><b>A que quer começar.</b> Tem vontade de aprender, mas evita pista cheia de gente que não conhece. Ninguém explica o básico: qual shape comprar, como apertar o truck.</p><p>A SKAMBO responde com <b>acolhimento</b>, <b>sessões de iniciantes</b> e conteúdo sem jargão fechado.</p>',
          '<p><b>The one who wants to start.</b> She wants to learn but avoids parks full of strangers. Nobody explains the basics: which deck to buy, how to tighten a truck.</p><p>SKAMBO responds with a <b>warm welcome</b>, <b>beginner sessions</b> and jargon-free content.</p>',
        ],
      ],
      [
        ['Davi, 29', 'Davi, 29'],
        [
          '<p><b>O veterano.</b> Anda há anos e está cansado de marca que só vende estilo importado. Quer produto bom e uma causa em que gastar com sentido.</p><p>Responde bem a shape firme com <b>arte brasileira creditada</b>, e é quem <b>empresta o shape</b> ao iniciante.</p>',
          '<p><b>The veteran.</b> He has skated for years and is tired of brands that only sell imported style. He wants a good product and a cause worth spending on.</p><p>He responds to solid decks with <b>credited Brazilian art</b>, and he’s the one who <b>lends his board</b> to beginners.</p>',
        ],
      ],
      [
        ['Lia, 23', 'Lia, 23'],
        [
          '<p><b>A que ainda não vai sozinha.</b> Mulher trans, desenha, anda pouco. Quer ver gente parecida e referência de arte.</p><p>Encontra <b>sessões acolhedoras</b>, <b>parcerias com artistas</b> e uma marca que comunica com humildade.</p>',
          '<p><b>The one who doesn’t go alone yet.</b> A trans woman who draws and skates a little. She wants to see people like her and art references.</p><p>She finds <b>welcoming sessions</b>, <b>partnerships with artists</b> and a brand that speaks with humility.</p>',
        ],
      ],
    ],
    slides: ['b07'],
  },

  {
    id: 'posicionamento',
    cap: 0,
    nome: ['Posicionamento', 'Positioning'],
    titulo: ['posicionamento', 'positioning'],
    sub: ['aperto final: onde ela se encaixa', 'final tightening: where it fits'],
    abas: [
      [
        ['Encaixe', 'The gap'],
        [
          '<p>O mercado tem marcas de skate <b>sem causa</b>, coletivos com causa e <b>sem produto</b>, e marcas com arte tradicional <b>sem skate</b>.</p><p>A SKAMBO ocupa o espaço <b>onde os três se encontram</b>, porque acredita que <b>skate se divide</b> em vez de se guardar.</p>',
          '<p>The market has skate brands <b>without a cause</b>, collectives with a cause and <b>no product</b>, and brands with traditional art and <b>no skateboarding</b>.</p><p>SKAMBO takes the space <b>where all three meet</b>, because it believes skateboarding is <b>to be shared</b>, not kept.</p>',
        ],
      ],
      [
        ['Proposta', 'Value'],
        [
          '<dl class="curto"><dt>shape firme</dt><dd>rigidez, velocidade e durabilidade para andar de verdade</dd><dt>preço justo</dt><dd>o menor preço possível sem trair a qualidade nem quem faz a arte</dd><dt>arte com propósito</dt><dd>xilogravuras de artistas creditados e pagos, que mostram a rua real</dd></dl>',
          '<dl class="curto"><dt>solid deck</dt><dd>stiffness, speed and durability to really skate</dd><dt>fair price</dt><dd>the lowest price possible without betraying quality or the artist</dd><dt>art with purpose</dt><dd>woodcuts by credited, paid artists that show the real street</dd></dl>',
        ],
      ],
      [
        ['Similares', 'Similar brands'],
        [
          '<dl class="curto"><dt>Preduce</dt><dd>Tailândia. Distribuição internacional: decks, rodas, ferragens, roupas e acessórios</dd><dt>Evisen</dt><dd>Japão. Gráficos baseados em tradições e culturas japonesas antigas</dd><dt>Privê</dt><dd>Brasil. Comunidade diversa que compartilha criatividade, expressão e liberdade</dd></dl>',
          '<dl class="curto"><dt>Preduce</dt><dd>Thailand. International distribution: decks, wheels, hardware, clothing and accessories</dd><dt>Evisen</dt><dd>Japan. Graphics based on ancient Japanese traditions and culture</dd><dt>Privê</dt><dd>Brazil. A diverse community sharing creativity, expression and freedom</dd></dl>',
        ],
      ],
    ],
    slides: ['b06', 's1', 's2', 's3'],
  },

  {
    id: 'logotipo',
    cap: 1,
    nome: ['Logotipo', 'Logo'],
    titulo: ['logotipo', 'logo'],
    sub: ['dois skates de lado viram a marca', 'two boards side-⁠on become the brand'],
    efeito: 'versao',
    abas: [
      [
        ['Conjunto', 'Full set'],
        [
          '<p>A logo com sua moldura, para quando há espaço para respirar. A moldura simboliza peças de skate: <b>shape</b> nos colchetes e <b>rodinhas</b> nos círculos.</p>',
          '<p>The logo with its frame, for when there is room to breathe. The frame stands for skateboard parts: <b>decks</b> as brackets and <b>wheels</b> as circles.</p>',
        ],
      ],
      [
        ['Peças soltas', 'Loose parts'],
        [
          '<p>A aplicação com peças soltas indica o movimento de <b>escambo</b>. Nela, <b>os dois colchetes trocam de lugar</b>.</p>',
          '<p>The version with loose parts suggests the movement of <b>barter</b>. In it, <b>the two brackets swap places</b>.</p>',
        ],
      ],
      [
        ['Palavra', 'Wordmark'],
        [
          '<p>A palavra sozinha é a versão <b>mais flexível</b>, para espaços pequenos e peças de uso diário.</p>',
          '<p>The word alone is the <b>most flexible</b> version, for small spaces and everyday items.</p>',
        ],
      ],
    ],
    slides: ['b02', 'b13'],
  },

  {
    id: 'cores',
    cap: 1,
    nome: ['Cores', 'Colors'],
    titulo: ['cores', 'colors'],
    sub: ['a calçada, o mangue e a tela do computador', 'the sidewalk, the mangrove and the computer screen'],
    efeito: 'fundo',
    abas: [
      [
        ['Negativo', 'Negative'],
        [
          '<ul class="cores"><li><i style="background:#024128"></i><span>#024128 <small>no fundo</small></span></li><li><i style="background:#e2f7bb"></i><span>#E2F7BB <small>na marca</small></span></li></ul>',
          '<ul class="cores"><li><i style="background:#024128"></i><span>#024128 <small>background</small></span></li><li><i style="background:#e2f7bb"></i><span>#E2F7BB <small>logo</small></span></li></ul>',
        ],
      ],
      [
        ['Positivo', 'Positive'],
        [
          '<ul class="cores"><li><i style="background:#e2f7bb"></i><span>#E2F7BB <small>no fundo</small></span></li><li><i style="background:#024128"></i><span>#024128 <small>na marca</small></span></li></ul>',
          '<ul class="cores"><li><i style="background:#e2f7bb"></i><span>#E2F7BB <small>background</small></span></li><li><i style="background:#024128"></i><span>#024128 <small>logo</small></span></li></ul>',
        ],
      ],
      [
        ['Neutro', 'Neutral'],
        [
          '<ul class="cores"><li><i style="background:#e5e5e5"></i><span>#E5E5E5 <small>no fundo</small></span></li><li><i style="background:#024128"></i><span>#024128 <small>na marca</small></span></li></ul>',
          '<ul class="cores"><li><i style="background:#e5e5e5"></i><span>#E5E5E5 <small>background</small></span></li><li><i style="background:#024128"></i><span>#024128 <small>logo</small></span></li></ul>',
        ],
      ],
    ],
    slides: ['b11', 'b14'],
  },

  {
    id: 'fontes',
    cap: 1,
    nome: ['Fontes', 'Fonts'],
    titulo: ['fontes', 'fonts'],
    sub: ['uma para cada papel', 'one for each role'],
    texto: [
      '<dl class="curto"><dt>Danfo</dt><dd>logotipo, e apenas ele</dd><dt>STIX Two Text</dt><dd>a voz da marca: textos, redes sociais, tudo. Conversa com o rosto armorial</dd><dt>JetBrains Mono</dt><dd>o detalhe técnico, em créditos e dados. Conversa com a alma mangue</dd></dl>',
      '<dl class="curto"><dt>Danfo</dt><dd>the logo, and nothing else</dd><dt>STIX Two Text</dt><dd>the brand’s voice: copy, social media, everything. It speaks to the armorial face</dd><dt>JetBrains Mono</dt><dd>the technical detail, in credits and data. It speaks to the mangrove soul</dd></dl>',
    ],
    slides: ['b12'],
  },

  {
    id: 'erros',
    cap: 1,
    nome: ['Erros de uso', 'Misuse'],
    titulo: ['erros de uso', 'misuse'],
    sub: ['o que estraga a logo', 'what ruins the logo'],
    acoes: 'erros',
    slides: ['b15'],
  },

  {
    id: 'aplicacoes',
    cap: 1,
    nome: ['Aplicações', 'Applications'],
    titulo: ['aplicações', 'applications'],
    sub: ['a marca na rua', 'the brand on the street'],
    efeito: 'fotos',
    abas: [
      [
        ['Shapes', 'Decks'],
        [
          '<p>As <b>xilogravuras</b> saem do papel e vão para a <b>madeira</b>: sóis, serpentes, aves e bichos do imaginário armorial.</p>',
          '<p>The <b>woodcuts</b> leave the paper and go onto the <b>wood</b>: suns, snakes, birds and beasts from the armorial imagination.</p>',
        ],
      ],
      [
        ['Adesivos', 'Stickers'],
        [
          '<p>As <b>três versões da logo</b>, prontas para o poste, a placa e o próprio skate.</p>',
          '<p><b>All three versions of the logo</b>, ready for the lamppost, the sign and the board itself.</p>',
        ],
      ],
      [
        ['Vestuário', 'Clothing'],
        [
          '<p>Camisetas, moletons, corta-vento e boné, com a marca <b>grande nas costas</b> ou <b>pequena no peito</b>.</p>',
          '<p>T-shirts, hoodies, a windbreaker and a cap, with the logo <b>large on the back</b> or <b>small on the chest</b>.</p>',
        ],
      ],
    ],
    slides: ['b16', 'b17', 'b18', 'b19', 'b20'],
  },

  {
    id: 'skambal',
    cap: 2,
    nome: ['SKAMBAL', 'SKAMBAL'],
    titulo: ['o evento', 'the event'],
    sub: ['a marca vira experiência', 'the brand becomes an experience'],
    texto: [
      '<p><b>SKAMBAL</b>, grafia propositalmente incorreta de “escambau”, carrega a informalidade da palavra de origem: é como um “etc”, só que mais brasileiro.</p><p>É um evento que reúne <b>quem nunca subiu num skate</b> e <b>quem anda há anos</b>, num ambiente de <b>troca e aprendizado</b>. Acontece em três atos.</p>',
      '<p><b>SKAMBAL</b>, a deliberate misspelling of “escambau”, carries the informality of the original word: it’s like an “etc.”, only more Brazilian.</p><p>It’s an event that brings together <b>people who have never stepped on a board</b> and <b>people who have skated for years</b>, to <b>trade and learn</b>. It happens in three acts.</p>',
    ],
    slides: ['k01', 'k02'],
  },

  {
    id: 'leve',
    cap: 2,
    nome: ['1. Leve', '1. Bring'],
    titulo: ['<i class="n">1</i> leve', '<i class="n">1</i> bring'],
    texto: [
      '<p>O que está <b>parado em casa</b>: peça, ferramenta, capacete, skate extra.</p><p>Sem nada? Leve um amigo. <b>O que vale é o contato.</b></p>',
      '<p>Whatever is <b>sitting at home</b>: parts, tools, a helmet, a spare board.</p><p>Got nothing? Bring a friend. <b>What counts is the connection.</b></p>',
    ],
    slides: ['k03'],
  },

  {
    id: 'monte',
    cap: 2,
    nome: ['2. Monte', '2. Build'],
    titulo: ['<i class="n">2</i> monte', '<i class="n">2</i> build'],
    texto: [
      '<p>Tenha <b>contato real com as peças</b>, conheça o esqueleto, crie intimidade e <b>perca o medo</b>.</p><p>Afinal, <b>só temos medo do que não conhecemos</b>.</p>',
      '<p>Get your <b>hands on the parts</b>, learn the skeleton, get familiar and <b>lose the fear</b>.</p><p>After all, <b>we only fear what we don’t know</b>.</p>',
    ],
    slides: ['k03'],
  },

  {
    id: 'ande',
    cap: 2,
    nome: ['3. Ande!', '3. Ride!'],
    titulo: ['<i class="n">3</i> ande!', '<i class="n">3</i> ride!'],
    texto: [
      '<p>Sem skate? A SKAMBO se compromete a <b>fornecer skates para todos os iniciantes</b> darem o primeiro passo, ou melhor, <b>remada</b>, na parte final do evento.</p><p>Se sentir que tá na hora de remar, <b>não vai faltar apoio do seu lado</b>.</p>',
      '<p>No board? SKAMBO commits to <b>providing boards so every beginner</b> can take their first step, or rather, <b>push</b>, in the final part of the event.</p><p>If you feel it’s time to push, <b>there will be support by your side</b>.</p>',
    ],
    slides: ['k04'],
  },

  {
    id: 'local',
    cap: 2,
    nome: ['Local e horário', 'Place and time'],
    titulo: ['o encontro', 'the gathering'],
    sub: [
      '<b>Curitiba</b>, domingo,<br>estacionamento do Palácio Iguaçu',
      '<b>Curitiba, Brazil</b>, Sunday,<br>Palácio Iguaçu parking lot',
    ],
    abas: [
      [
        ['Onde', 'Where'],
        [
          '<p>Escolhido por ser um <b>símbolo político de Curitiba</b>: um espaço público que deve <b>acolher a todos</b>.</p><p>Ocupá-lo com troca de peças e primeiras remadas é um gesto simbólico de que o skate, e a cidade, são <b>para quem está chegando também</b>.</p>',
          '<p>Chosen for being a <b>political symbol of Curitiba</b>: a public space that should <b>welcome everyone</b>.</p><p>Filling it with part swaps and first pushes is a symbolic gesture: skateboarding, and the city, are <b>for newcomers too</b>.</p>',
        ],
      ],
      [
        ['Cronograma', 'Schedule'],
        [
          '<table><tr><th>abertura<td>recepção e música<td>13:00<tr><th>oficina<td>montagem e troca<td>13:30<tr><th>aula<td>as peças e o skate<td>15:00<tr><th>preparo<td>proteção e ajustes<td>15:50<tr class="forte"><th>primeira remada<td><td>livre<tr><th>medalha<td>lembrança artesanal<td>17:30<tr><th>saída<td>fim do encontro<td>18:00</table>',
          '<table><tr><th>opening<td>welcome and music<td>1:00 PM<tr><th>workshop<td>building and swapping<td>1:30 PM<tr><th>class<td>the parts and the board<td>3:00 PM<tr><th>warm-up<td>gear and adjustments<td>3:50 PM<tr class="forte"><th>first push<td><td>open<tr><th>medal<td>handmade keepsake<td>5:30 PM<tr><th>wrap-up<td>end of the gathering<td>6:00 PM</table>',
        ],
      ],
    ],
    slides: ['k05', 'k06'],
  },

  {
    id: 'relatos',
    cap: 2,
    nome: ['Relatos', 'Stories'],
    titulo: ['relatos', 'stories'],
    classe: 'posts',
    abas: [
      [
        ['Bia', 'Bia'],
        relato(
          post(
            'bia',
            'bia',
            '@oibiaoi',
            ['18:57 · 19 nov. 2026', '6:57 PM · Nov 19, 2026'],
            [6, 2, 127],
            [
              'fui no skambal sem saber nem oq era um truck. perguntei baixinho esperando alguem rir e alem de me explicarem direitinho ainda me ensinaram a mexer. apertei o parafuso do MEU proprio skate. to até agora olhando pra ele :)',
              'went to skambal not even knowing what a truck was. asked quietly expecting someone to laugh and they not only explained it properly but taught me how to work on it. i tightened a bolt on MY own board. still staring at it :)',
            ],
          ),
          [
            '<p>O <b>desamparo</b> resolvido: o básico explicado <b>sem constrangimento</b>.</p>',
            '<p><b>Helplessness</b> solved: the basics explained <b>without embarrassment</b>.</p>',
          ],
        ),
      ],
      [
        ['Lia', 'Lia'],
        relato(
          post(
            'lia',
            'lia <i class="trans"></i>',
            '@liasapso',
            ['19:09 · 19 nov. 2026', '7:09 PM · Nov 19, 2026'],
            [1, 4, 70],
            [
              'fui sozinha no SKAMBAL e achei que ia ficar isolada num cantinho mas me ofereceram espaço assim que cheguei!! mandei uma manobra mó errado e o pessoal aplaudiu mesmo assim. nunca fui aplaudida por errar kkkk fiquei feliz!',
              'went to SKAMBAL alone and thought i’d be stuck in a corner but they made room for me as soon as i arrived!! totally messed up a trick and people clapped anyway. never been applauded for messing up lol made me happy!',
            ],
          ),
          [
            '<p>O <b>desvalor</b> dando lugar ao <b>reconhecimento</b>: cair virou parte da conquista.</p>',
            '<p><b>Feeling worthless</b> gives way to <b>recognition</b>: falling became part of the win.</p>',
          ],
        ),
      ],
      [
        ['Davi', 'Davi'],
        relato(
          post(
            'davi',
            'DAVI ROCK',
            '@davi_amo_rock',
            ['19:09 · 19 nov. 2026', '7:09 PM · Nov 19, 2026'],
            [94, 475, 2900],
            [
              '13 anos de skate e eu ja tava saturado de marca gringa tudo igual. colei nesse evento SKAMBAL e fiquei de cara, doei meu shape pra um piazinho que nunca tinha subido num skate e ele quase pipocou de alegria. sai de la com 3 amigos e a obrigação moral de ir na próxima incentivar a piazada e apoiar a cena brasileira. muito ROCK \\o/',
              '13 years skating and i was fed up with foreign brands all looking the same. pulled up to this SKAMBAL event and was blown away, gave my deck to a kid who had never been on a board and he nearly burst with joy. left with 3 friends and the moral duty to come to the next one, cheer the kids on and support the brazilian scene. so ROCK \\o/',
            ],
          ),
          [
            '<p>O <b>desamor</b> virando <b>pertencimento</b>: ajudando os novatos, encontrou um grupo que se apoia.</p>',
            '<p><b>Disaffection</b> turning into <b>belonging</b>: helping newcomers, he found a group that has each other’s back.</p>',
          ],
        ),
      ],
    ],
    slides: ['k07', 'k08', 'k09', 'k10'],
  },

  {
    id: 'fim',
    cap: 2,
    nome: ['Fim', 'End'],
    topo: '<img class="letreiro" src="t/skambal.svg" alt="SKAMBAL" width="1400" height="420">',
    titulo: [
      "quem não&nbsp;tem, <span>faz <img class='letras' src='t/palavra.svg' alt='SKAMBO' width='719' height='132'></span>",
      "those&nbsp;who&nbsp;don’t&nbsp;have, <img class='letras' src='t/palavra.svg' alt='SKAMBO' width='719' height='132'>",
    ],
    acoes: 'fim',
    slides: [],
    nota: [
      'Código, 3D e mockups com apoio de&nbsp;IA. Relatos imaginados, com personagens de Jet&nbsp;Set&nbsp;Radio. Mapa ©&nbsp;OpenStreetMap.',
      'Code, 3D and mockups made with the support of&nbsp;AI. Imagined stories, with characters from Jet&nbsp;Set&nbsp;Radio. Map ©&nbsp;OpenStreetMap.',
    ],
  },
];
const ERROS = [
  ['desloca', 'Deslocar', 'Shift'],
  ['degrade', 'Degradê', 'Gradient'],
  ['transp', 'Transparência', 'Transparency'],
  ['reduz', 'Reduzir o símbolo', 'Shrink'],
  ['corsimb', 'Trocar as cores', 'Recolor'],
  ['contorno', 'Contornar', 'Outline'],
  ['posicao', 'Mudar a posição', 'Rearrange'],
  ['vazado', 'Só o contorno', 'Hollow'],
  ['cortexto', 'Cor no texto', 'Tint the text'],
  ['d3', 'Fazer em 3D', '3D'],
  ['amassa', 'Amassar', 'Squash'],
  ['contraste', 'Pouco contraste', 'Low contrast'],
];
const SLIDES = {
  b01: ['Capa do brandbook', 'Brandbook cover'],
  b02: ['Logo e estampa', 'Logo and pattern'],
  b03: ['Origem', 'Origin'],
  b04: ['DNA da marca', 'Brand DNA'],
  b05: ['Propósito, missão, visão e valores', 'Purpose, mission, vision and values'],
  b06: ['Posicionamento', 'Positioning'],
  b07: ['Público-alvo', 'Audience'],
  b08: ['Manifesto', 'Manifesto'],
  b09: ['Referências: Armorial', 'References: Armorial'],
  b10: ['Referências: Mangue', 'References: Mangue'],
  b11: ['Cores', 'Colors'],
  b12: ['Fontes', 'Fonts'],
  b13: ['Logotipo', 'Logo'],
  b14: ['Positivo e negativo', 'Positive and negative'],
  b15: ['Erros na aplicação', 'Misuse'],
  b16: ['Aplicações', 'Applications'],
  b17: ['Shapes', 'Decks'],
  b18: ['Mais shapes', 'More decks'],
  b19: ['Adesivos', 'Stickers'],
  b20: ['Vestuário', 'Clothing'],
  s1: ['Similares: Preduce', 'Similar brands: Preduce'],
  s2: ['Similares: Evisen', 'Similar brands: Evisen'],
  s3: ['Similares: Privê', 'Similar brands: Privê'],
  k01: ['SKAMBAL: capa', 'SKAMBAL: cover'],
  k02: ['SKAMBAL: conceito', 'SKAMBAL: concept'],
  k03: ['SKAMBAL: leve e monte', 'SKAMBAL: bring and build'],
  k04: ['SKAMBAL: ande!', 'SKAMBAL: ride!'],
  k05: ['SKAMBAL: local', 'SKAMBAL: place'],
  k06: ['SKAMBAL: cronograma', 'SKAMBAL: schedule'],
  k07: ['Relato da Bia', 'Bia’s story'],
  k08: ['Relato da Lia', 'Lia’s story'],
  k09: ['Relato do Davi', 'Davi’s story'],
  k10: ['SKAMBAL: encerramento', 'SKAMBAL: closing'],
};
