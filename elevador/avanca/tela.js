// Projeto Avança (2022) numa tela só: as 12 páginas da apresentação original viraram uma imagem
// contínua, ligada pelas linhas da moldura. As linhas se desenham com a rolagem e cada peça entra
// como entrava no vídeo. Medidas (x, y, largura) na escala da arte original, com 1999 de largura.
(function () {
  'use strict';
  const PASTA = 'p/';
  // Medida de cada imagem: o lugar fica reservado antes de ela chegar, e a página não pula durante a leitura.
  const MEDIDA = {
    'administrativo.svg': '656 108',
    'baixo.webp': '350 1160',
    'caderno.webp': '408 461',
    'ceu.webp': '1999 1543',
    'chrysalis.svg': '665 188',
    'comunicacao.svg': '534 126',
    'crisalida-a.webp': '518 633',
    'crisalida-b.webp': '592 625',
    'crisalida-c.webp': '432 639',
    'espro-branca.webp': '242 98',
    'espro.webp': '360 136',
    'expectativa.svg': '864 184',
    'fita-1.webp': '170 240',
    'fita-2.webp': '76 245',
    'fita-3.webp': '224 161',
    'flor-dir.webp': '378 378',
    'flor-esq.webp': '364 190',
    'flor-meio.webp': '702 218',
    'ig.webp': '112 112',
    'in.webp': '116 116',
    'lapis.webp': '88 312',
    'letra.svg': '626 312',
    'logistica.svg': '396 110',
    'mancha-amarela.svg': '816 855',
    'mancha-azul.svg': '815 871',
    'mancha-vermelha.svg': '796 700',
    'muito-obrigado.svg': '1364 210',
    'onda-azul.svg': '672 88',
    'onda-coral.svg': '562 80',
    'onda-verde.svg': '770 100',
    'perfil.svg': '450 75',
    'pilula.webp': '110 218',
    'pincel-base.svg': '1329 136',
    'pincel-topo.svg': '1480 195',
    'projeto-avanca.svg': '1030 428',
    'realidade.svg': '786 208',
    'registro-1.webp': '503 670',
    'registro-2.webp': '571 670',
    'registro-3.webp': '559 670',
    'registro-4.webp': '468 654',
    'registro-5.webp': '505 654',
    'registro-6.webp': '648 654',
    'retrato.webp': '606 905',
    'seguranca.svg': '432 122',
    'seta-azul.svg': '316 292',
    'seta-baixo.svg': '120 64',
    'seta-verde.svg': '360 234',
    'seta-vermelha.svg': '140 302',
    'show.webp': '528 816',
    'solistica.webp': '514 358',
    'sustentabilidade.svg': '696 106',
    'tv-0.webp': '490 362',
    'tv-abertura.webp': '490 362',
    'tv.webp': '1106 1097',
    'uso-de-espaco.svg': '568 124',
    'vinil.webp': '596 600',
    'wyll-brito.svg': '870 214',
  };
  const lugar = (f) => (([w, h]) => ` width="${w}" height="${h}"`)(MEDIDA[f].split(' '));

  const TEXTOS = {
    pt: {
      nome: 'Projeto Avança: apresentação em uma tela contínua',
      data: 'Abril, 2022',
      lua: 'Projeto Avança',
      apresentacao: 'Apresentação',
      eu: 'Percepção do eu',
      admiracoes: 'Inspirações & admirações',
      bandeira: 'Bandeira & país',
      hino: 'Hino',
      expectativa: 'Expectativa',
      realidade: 'Realidade',
      cotidiano: 'Cotidiano na empresa',
      registros: 'Registros',
      aprimorando: 'Aprimorando processos na empresa',
      valorizacao: 'Valorização pessoal',
      futuro: 'Construindo meu futuro',
      conclusao: 'Conclusão',
      agradecimentos: 'Agradecimentos',
      retrato: 'Autorretrato de Wyll em 2022, numa moldura de filme',
      baixo: 'Contrabaixo elétrico de madeira clara',
      codigo: 'Perfil de Wyll no Spotify (abre em nova aba)',
      sobre1: [
        'tenho 19 anos, nasci em Pernambuco mas moro no Paraná desde os 4 anos de idade.',
        'atualmente curso o primeiro período de Design na PUCPR.',
        'dentre as minhas maiores qualidades estão a criatividade, a paciência e a empatia.',
        'meu maior sucesso foi comprar um baixo.',
        'o que tenho dificuldade em fazer sozinho e preciso de ajuda é tomar decisões que não afetam só a mim.',
      ],
      sobre2: [
        'gosto de aprender um pouco sobre tudo mas os assuntos que mais me despertam interesse são relacionados a arte, música e entretenimento.',
        'gosto de ensinar as pessoas a serem mais gentis.<br>não gostaria de ser superficial.<br>maior orgulho é a minha evolução pessoal.',
      ],
      mae: 'minha maior admiração pertence à minha mãe. todos os dias percebo sua fé, determinação e resiliência. não seria nada sem o apoio dela.',
      bowie:
        'em artistas, citaria David Bowie como uma das pessoas que mais me inspiram. seu modo de agir, sua influência na arte e na cultura pop, sua teatralidade musical, suas ideias e trejeitos que perpetuam no mundo até hoje... tudo que ele representou durante sua carreira teve grande impacto na minha formação.',
      tv: 'Monitor antigo exibindo David Bowie com um tapa-olho, na legenda: I love you so!',
      vinil: 'Bandeira: um disco de vinil estrelado sobre um quadrado roxo e amarelo',
      casulos: 'Três fotos de crisálidas presas com fita azul',
      crisalida: 'crisálida (n.)',
      def: [
        '“forma no ciclo da vida das borboletas, mariposas, etc., entre as fases larval e adulta, também chamada de pupa. Consiste de um pequeno casulo resistente, geralmente construído com seda. c. 1600, do latim chrysallis e do grego khrysallis (gen. khrysallidos) “casulo dourado da borboleta”, de khrysos “ouro” + segundo elemento representando algo como “abrigo”.',
        'Na simbologia, representa a maturação, lugar das transformações, onde ocorre a metamorfose. Representa um estado transitório do ser, a vida em formação, o embrião espiritual. Determina a renúncia de um certo passado e a aceitação de uma nova realidade. Sua constituição frágil e misteriosa inspira respeito, cuidado e proteção.',
      ],
      musica:
        'a música conclui um dos álbuns mais importantes da carreira de bowie com uma mensagem de esperança, ao contrário do que o título possa implicar. representa a passagem do tempo, a fé em meio ao caos, a mão amiga de um personagem derrotado.',
      letra: 'Trecho da letra, escrito à mão: you’re not alone, no matter what or who you’ve been, no matter when or where you’ve seen',
      show: 'Celular tocando Rock ’n’ Roll Suicide, com David Bowie no palco',
      lista: ['Ser visto como um funcionário de verdade;', 'Me sentir útil;', 'Fazer parte de uma equipe;', 'Evoluir profissionalmente'],
      real: 'Me encontrei profissionalmente, determinei planos para minha carreira, realizei tarefas de utilidade e deixei marcada minha passagem pela empresa.',
      caderno: 'Desenho de um caderninho com um lápis escrevendo',
      logistica: 'Logística',
      seguranca: 'Segurança',
      administrativo: 'Administrativo',
      t1: ['Recebimento', 'Armazenagem', 'Separação', 'Conferência'],
      t2: ['Produção de Organogramas', 'Documentação', 'Organização dos EPIs', 'Votação CIPA'],
      t3: ['Recebimento de NFe', 'Lançamento da NFe no Sistema', 'Preenchimento de Planilhas', 'Organização de Arquivo'],
      fotos: [
        'Carro vermelho na rodovia ao entardecer',
        'Pátio molhado sob nuvens escuras',
        'Pôr do sol refletido no pátio',
        'Árvore contra o sol, ao lado de um galpão',
        'Céu laranja atrás dos postes e cones',
        'Equipe reunida no galpão, de máscara',
      ],
      sustentabilidade: 'Sustentabilidade',
      espaco: 'Uso de espaço',
      comunicacao: 'Comunicação',
      p1: 'Nos processos de separação e armazenagem, o sistema da empresa é muito manual. Os materiais armazenados são identificados com diversos formulários de papel, o que, além de retardar o tempo de separação, dada a quantidade de produtos que saem todos os dias e a necessidade de identificar um por um, ainda gera quantidades desnecessárias de resíduo. O desperdício de recursos poderia ser resolvido com sistemas virtuais ou até disposições físicas que identificassem o material por ele mesmo.',
      p2: 'A empresa possui um grande depósito ao seu dispor, mas é notável a falta de planejamento em aproveitar desse espaço levando em consideração o aprimoramento dos processos e a segurança. Um plano de estudo relacionando as necessidades físicas estabelecidas durante os processos resultaria numa proposta de melhor aproveitamento das áreas dos diferentes setores.',
      p3: 'A comunicação entre os diferentes setores da empresa não era feita de maneira funcional. No cotidiano, foi comum observar falhas de comunicação entre os próprios gestores para decidir como agir em determinada situação. Os funcionários realizam, todos os dias, reuniões separadas em seus respectivos setores. Acredito que se houvesse uma reunião geral todos os dias antes do expediente iniciar seria possível planejar melhor as atividades que demandam mais atenção.',
      capacidade: 'Capacidade Analítica',
      responsabilidade: 'Responsabilidade Profissional',
      auto: 'Autoconhecimento',
      fim: [
        'A experiência no Espro possibilitou reflexões sobre minha posição no mundo profissional, sobre como agir com responsabilidade ao prestar serviços ou oferecer produtos à sociedade.',
        'Entender como o mercado de trabalho funciona impulsionou esse processo de entendimento. A partir desse estudo, consigo definir que tipo de profissional quero ser, como pretendo agir e as responsabilidades que preciso cumprir como um profissional que exerce uma função de prestação de serviços à sociedade.',
        'A etapa de Aprendizagem foi essencial para meu desenvolvimento profissional, mas o fim do contrato não demarca o fim da aprendizagem. Agora, já inserido no mercado de trabalho, tenho a responsabilidade de colocar em prática tudo que aprendi mas de continuar aprendendo ainda mais, adquirindo cada vez mais repertório profissional e intelectual.',
        'Agora, através do Design, pretendo agir com serviços prestados diretamente à sociedade. Meu objetivo é conseguir fazer isso de maneira plena, responsável e sustentável. Sempre refletindo sobre o mundo atual e seus problemas, mas garantindo que o futuro seja melhor, tanto para nós mesmos quanto para as futuras gerações.',
      ],
      obrigado: 'Muito obrigado!',
      especial: 'Agradecimento especial a:',
      instrutores: 'Todos os instrutores',
    },
    en: {
      nome: 'Projeto Avança: presentation on one continuous canvas',
      data: 'April, 2022',
      lua: 'Projeto Avança (Project Advance)',
      apresentacao: 'Introduction',
      eu: 'Self-perception',
      admiracoes: 'Inspirations & admirations',
      bandeira: 'Flag & country',
      hino: 'Anthem',
      expectativa: 'Expectation',
      realidade: 'Reality',
      cotidiano: 'Daily life at the company',
      registros: 'Snapshots',
      aprimorando: 'Improving company processes',
      valorizacao: 'Personal growth',
      futuro: 'Building my future',
      conclusao: 'Conclusion',
      agradecimentos: 'Acknowledgements',
      retrato: 'Self-portrait of Wyll in 2022, inside a film frame',
      baixo: 'Light wood electric bass',
      codigo: 'Wyll’s Spotify profile (opens in a new tab)',
      sobre1: [
        'i’m 19, born in Pernambuco but living in Paraná since i was 4.',
        'i’m currently in my first semester of Design at PUCPR.',
        'among my best qualities are creativity, patience and empathy.',
        'my greatest success was buying a bass.',
        'what i find hard to do alone, and need help with, is making decisions that don’t affect only me.',
      ],
      sobre2: [
        'i like learning a little about everything, but the subjects that interest me most are art, music and entertainment.',
        'i like teaching people to be kinder.<br>i wouldn’t want to be superficial.<br>my greatest pride is my personal growth.',
      ],
      mae: 'my greatest admiration belongs to my mother. every day i see her faith, strength and resilience. i’d be nothing without her support.',
      bowie:
        'among artists, i’d name David Bowie as one of the people who inspire me most. the way he carried himself, his influence on art and pop culture, his musical theatricality, the ideas and mannerisms that live on to this day... everything he stood for in his career had a great impact on who i became.',
      tv: 'Old monitor showing David Bowie wearing an eyepatch, captioned: I love you so!',
      vinil: 'Flag: a starry vinyl record over a purple and yellow square',
      casulos: 'Three photos of chrysalises held with blue tape',
      crisalida: 'chrysalis (n.)',
      def: [
        '“form in the life cycle of butterflies, moths, etc., between the larval and adult stages, also called a pupa. It consists of a small, resistant cocoon, usually made of silk. c. 1600, from Latin chrysallis and Greek khrysallis (gen. khrysallidos) “golden cocoon of the butterfly”, from khrysos “gold” + a second element meaning something like “shelter”.',
        'In symbology, it stands for maturing, the place of transformation where metamorphosis happens. It represents a transitory state of being, life taking shape, the spiritual embryo. It calls for letting go of a certain past and accepting a new reality. Its fragile and mysterious nature inspires respect, care and protection.',
      ],
      musica:
        'the song closes one of the most important albums of bowie’s career with a message of hope, contrary to what the title may imply. it represents the passage of time, faith amid chaos, the helping hand of a defeated character.',
      letra: 'Handwritten lyrics: you’re not alone, no matter what or who you’ve been, no matter when or where you’ve seen',
      show: 'Phone playing Rock ’n’ Roll Suicide, with David Bowie on stage',
      lista: ['To be seen as a real employee;', 'To feel useful;', 'To be part of a team;', 'To grow professionally'],
      real: 'I found myself professionally, set plans for my career, did useful work and left my mark on the company.',
      caderno: 'Drawing of a small notebook with a pencil writing',
      logistica: 'Logistics',
      seguranca: 'Safety',
      administrativo: 'Administration',
      t1: ['Receiving', 'Storage', 'Picking', 'Checking'],
      t2: ['Making org charts', 'Paperwork', 'Organizing PPE', 'Safety committee vote'],
      t3: ['Receiving invoices', 'Entering invoices in the system', 'Filling in spreadsheets', 'Organizing the archive'],
      fotos: [
        'Red car on the highway at dusk',
        'Wet yard under dark clouds',
        'Sunset reflected on the yard',
        'Tree against the sun, beside a warehouse',
        'Orange sky behind poles and traffic cones',
        'Team gathered in the warehouse, wearing masks',
      ],
      sustentabilidade: 'Sustainability',
      espaco: 'Use of space',
      comunicacao: 'Communication',
      p1: 'In picking and storage, the company’s system is very manual. Stored materials are identified with several paper forms. Given how many products leave every day and the need to identify them one by one, this slows picking down and also creates unnecessary waste. That waste could be solved with virtual systems, or even physical arrangements that let the material identify itself.',
      p2: 'The company has a large warehouse at its disposal, but there is a clear lack of planning in using that space with better processes and safety in mind. A study of the physical needs found along each process would lead to a proposal for making better use of each department’s area.',
      p3: 'Communication between departments was not functional. Day to day, it was common to see miscommunication among the managers themselves when deciding how to act in a given situation. Employees hold separate meetings every day in their own departments. I believe that a general meeting every day before the shift starts would make it possible to better plan the activities that need more attention.',
      capacidade: 'Analytical skills',
      responsabilidade: 'Professional responsibility',
      auto: 'Self-knowledge',
      fim: [
        'My time at Espro led me to reflect on my place in the professional world, and on how to act responsibly when providing services or offering products to society.',
        'Understanding how the job market works drove that process. From this study, I can define what kind of professional I want to be, how I intend to act and the responsibilities I need to fulfil as someone who provides a service to society.',
        'The apprenticeship was essential to my professional development, but the end of the contract does not mark the end of learning. Now, already part of the job market, I have the responsibility to put into practice everything I learned and to keep learning, building an ever wider professional and intellectual repertoire.',
        'Now, through Design, I intend to offer services directly to society. My goal is to do so fully, responsibly and sustainably. Always reflecting on today’s world and its problems, while making sure the future is better, both for ourselves and for the generations to come.',
      ],
      obrigado: 'Thank you so much!',
      especial: 'Special thanks to:',
      instrutores: 'All the instructors',
    },
  };

  function montar(alvo, idioma) {
    const pt = idioma !== 'en',
      T = TEXTOS[pt ? 'pt' : 'en'];
    const pos = (x, y, w, mais = '') => `style="--x:${x};--y:${y};--w:${w};${mais}"`;
    const img = (f, alt = '', mais = '') =>
      `<img${abre(f)} src="${PASTA}${f}" alt="${alt}"${lugar(f)} loading="lazy" decoding="async"${mais}>`;
    // as fotos e colagens abrem em tela cheia, na ordem da tela
    const abre = (f) => (/^(retrato|baixo|vinil|crisalida-|registro-)/.test(f) ? ' data-amplia="fotos"' : '');
    // imagem solta
    const q = (f, x, y, w, alt, m, cls = '') =>
      `<img class="q ${cls}"${abre(f)} src="${PASTA}${f}" alt="${alt || ''}"${lugar(f)} loading="lazy" decoding="async" ${pos(x, y, w, m ? `--m:${m}` : '')}>`;
    // letreiro desenhado: continua em português e ganha legenda na versão em inglês
    const let_ = (f, x, y, w, texto, m, lado) =>
      `<h3 class="q let" ${pos(x, y, w, `--m:${m}`)}>${img(f, pt ? texto : '')}${pt ? '' : `<span class="leg${lado ? ' lado' : ''}" style="display:block">${texto}</span>`}</h3>`;
    // legenda em inglês para um desenho que já traz as palavras
    const nota = (texto, x, y, w) => (pt ? '' : `<p class="q leg" ${pos(x, y, w)}>${texto}</p>`);
    const txt = (cls, x, y, w, f, l, ps) =>
      `<div class="q txt ${cls}" ${pos(x, y, w, `--f:${f};--l:${l}`)}>${[]
        .concat(ps)
        .map((p) => `<p>${p}</p>`)
        .join('')}</div>`;
    const fio = (lado, rot, t, tm) =>
      `<div class="fio ${lado}"${rot ? ` style="--t:${t};--tm:${tm || '64px'}"` : ''}><i></i>${rot ? `<b>${rot}</b><i></i>` : ''}</div>`;
    const s = (h, cls, fios, dentro) => `<section class="av-s ${cls}" style="--h:${h}">${fios}${dentro}</section>`;
    const tarefas = (lista, xy) =>
      `<ul class="tarefas">${lista.map((v, i) => `<li class="q txt md" ${pos(xy[i][0], xy[i][1], xy[i][2] || 700, '--f:46;--l:56')}>${v}</li>`).join('')}</ul>`;

    const D = 'd',
      E = 'e';
    alvo.innerHTML = `<div class="av-tela">
${s(
  1543,
  'capa',
  '',
  `
  <img class="capa-fundo" src="${PASTA}ceu.webp" alt="" decoding="async">
  ${q('espro-branca.webp', 104, 92, 242, 'Espro', '27%', 'canto c1')}
  <div class="grupo" role="img" aria-label="${T.lua}" ${pos(810, 130, 1030, '--a:920')}>
    <svg class="q lua" viewBox="0 0 900 920" style="--x:5.1;--y:0;--w:87.4"><ellipse cx="450" cy="460" rx="450" ry="460" fill="#c8bd92"/><circle cx="436" cy="460" r="435" fill="#feedb0"/></svg>
    ${q('projeto-avanca.svg', 0, 29.35, 100)}
    ${q('onda-coral.svg', 14.95, 71.5, 54.6)}
  </div>
  ${q('pilula.webp', 100, 1204, 110, '', '12%', 'canto c2')}
  <p class="q txt clara canto c3" ${pos(281, 1334, 300, '--f:36;--l:46')}>${T.data}</p>
  <p class="q txt clara canto c4" ${pos(1588, 1352, 300, '--f:36;--l:46')}>Wyllams Brito</p>`,
)}
${s(
  1690,
  'abre',
  `<div class="trave"></div>${fio(E, T.apresentacao, 141, '7%')}${fio(D, T.eu, 564, '46%')}`,
  `
  ${let_('wyll-brito.svg', 800, 108, 870, 'wyll brito', '86%')
    .replace(/<span class="leg.*?<\/span>/, '')
    .replace('alt=""', 'alt="wyll brito"')}
  <div class="so-cel fileira">
    ${q('retrato.webp', 155, 133, 606, T.retrato, '', 'r1')}
    <div class="q baixo" ${pos(1575, 10, 350)}>${img('baixo.webp', T.baixo)}</div>
  </div>
  ${txt(
    'azul it',
    803,
    308,
    790,
    41.5,
    45.4,
    T.sobre1.map((p, i) => (i === 3 ? p + `<span class="seta">${img('seta-baixo.svg')}</span>` : p)),
  )}
  ${txt('azul it', 155, 1090, 1420, 43, 55, T.sobre2)}
  <a class="q bola" href="https://open.spotify.com/user/wiiccann?si=cd83ae78763345c2" target="_blank" rel="noopener noreferrer" aria-label="${T.codigo}" ${pos(1520, 1200, 440, '--m:46%')}>${img('perfil.svg')}</a>`,
)}
${s(
  1590,
  '',
  fio(E, T.admiracoes, 187) + fio(D, T.eu, 570, '50%'),
  `
  ${q('flor-dir.webp', 1530, 20, 378, '', '', 'so-pc')}
  ${q('flor-meio.webp', 720, 22, 702, '', '88%')}
  ${q('flor-esq.webp', 248, 54, 364, '', '', 'so-pc')}
  ${txt('azul', 256, 293, 1440, 43.5, 58, T.mae)}
  <div class="q grupo" data-amplia="fotos" aria-label="${T.tv}" ${pos(784, 448, 1106, '--a:1097')}>
    <img src="${PASTA}tv.webp" alt="${T.tv}" loading="lazy" style="--x:0;--y:0;--w:100">
    <div class="tela-tv" style="--x:9.2;--y:9.1;--w:84.2"><video data-src="${PASTA}tv.mp4" poster="${PASTA}tv-0.webp" muted loop playsinline preload="none" aria-hidden="true"></video><img class="abertura" src="${PASTA}tv-abertura.webp" alt=""></div>
  </div>
  ${txt('azul it', 256, 422, 460, 43.5, 58.6, T.bowie)}`,
)}
${s(
  1610,
  'baixo-preto',
  fio(E, T.bandeira, 345) + fio(D, T.eu, 570, '40%'),
  `
  <img class="rasgo r-esq" src="${PASTA}pincel-topo.svg" alt=""><img class="rasgo r-dir" src="${PASTA}pincel-base.svg" alt="">
  ${q('vinil.webp', 154, 44, 596, T.vinil, '74%')}
  <div class="grupo colagem" role="group" aria-label="${T.casulos}" ${pos(770, 52, 1140, '--a:1495')}>
    ${q('crisalida-b.webp', 44.3, 11.5, 51.9, '', '', 'foto')}
    ${q('crisalida-a.webp', 5.9, 0, 45.4, '', '', 'foto')}
    ${q('fita-2.webp', 67.5, 0.2, 6.7)}
    ${q('crisalida-c.webp', 56.4, 53.3, 37.9, '', '', 'foto')}
    ${q('fita-1.webp', 0, 29.6, 14.9)}
    ${q('fita-3.webp', 80, 89.1, 19.65)}
  </div>
  ${q('chrysalis.svg', 145, 668, 665, 'chrysalis', '88%')}
  ${txt('tit', 137, 834, 700, 46, 60, T.crisalida)}
  ${txt('def', 137, 930, 1215, 37, 34.2, T.def)}`,
)}
${s(
  1545,
  'escura',
  fio(E, T.hino, 508) + fio(D, T.eu, 570, '55%'),
  `
  <div class="q player" data-amplia="fotos" role="img" aria-label="${T.show}" ${pos(864, 0, 998, '--a:1545;--m:100%')}>
    <video data-src="${PASTA}show.mp4" poster="${PASTA}show.webp" muted loop playsinline preload="none" aria-hidden="true"></video>
    <div class="barra"><span>03:33</span><svg viewBox="0 0 380 56" fill="none" stroke="#fff" stroke-width="5"><rect x="22" y="6" width="30" height="46" rx="4"/><path d="M12 16v26M4 20v18M62 16v26M70 20v18"/><path d="M108 22a40 40 0 0 1 56 0M117 32a27 27 0 0 1 38 0M126 42a14 14 0 0 1 20 0" stroke-width="6"/><circle cx="136" cy="50" r="4" fill="#fff" stroke="none"/><path fill="#fff" stroke="none" d="M196 34h13v18h-13zM214 22h13v30h-13zM232 8h13v44h-13z"/><path d="M276 10h24v42h-24zM283 4h10M281 42h14M281 34h14M281 26h14"/><text x="312" y="42" font-size="30" fill="#fff" stroke="none" font-family="Arial,sans-serif">33%</text></svg></div>
    <div class="faixa">rock 'n'<br>roll<br>suicide</div><div class="artista">david bowie</div><div class="disco">ziggy stardust and the spiders from mars</div><div class="tempo"></div>
  </div>
  ${txt('rosa titulo', 130, 118, 560, 68, 68, 'rock \'n\' roll<br class="so-pc"> suicide -<br>david bowie<br class="so-pc"> (1972)')}
  ${txt('rosa', 130, 438, 500, 41.5, 41.7, T.musica)}
  ${q('letra.svg', 150, 1108, 626, T.letra, '92%')}`,
)}
${s(
  1665,
  'cima',
  fio(E, T.expectativa, 440, '26cqw') + fio(D, T.realidade, 766, '50%'),
  `
  <img class="rasgo r-dir" src="${PASTA}pincel-base.svg" alt=""><img class="rasgo r-esq" src="${PASTA}pincel-topo.svg" alt="">
  ${let_('expectativa.svg', 150, 266, 864, T.expectativa, '94%')}
  ${q('onda-verde.svg', 190, pt ? 462 : 500, 770, '', '78%')}
  <ul class="q txt md lista" ${pos(222, pt ? 638 : 670, 780, '--f:51;--l:72')}>${T.lista.map((v) => `<li>${v}</li>`).join('')}</ul>
  <div class="q pontilhado so-pc" ${pos(1077, 352, 11)}></div>
  ${let_('realidade.svg', 1130, 232, 786, T.realidade, '90%')}
  ${q('onda-azul.svg', 1174, pt ? 462 : 490, 672, '', '70%')}
  ${txt('md', 1176, pt ? 660 : 690, 660, 47, 71.7, T.real)}
  <div class="q grupo" data-amplia="fotos" role="img" aria-label="${T.caderno}" ${pos(1484, 1204, 520, '--a:470;--m:56%')}>
    <img src="${PASTA}caderno.webp" alt="" loading="lazy" style="--x:0;--y:0;--w:78.5"><i class="papel" style="--x:40.5;--y:73.6;--w:31"></i><img class="lapis" src="${PASTA}lapis.webp" alt="" loading="lazy" style="--x:79.2;--y:9.4;--w:16.9">
  </div>`,
)}
${s(
  1500,
  'mapa',
  fio(E, T.cotidiano, 252) + fio(D),
  `
  ${let_('logistica.svg', 254, 82, 396, T.logistica, '92%', 1)}
  ${tarefas(T.t1, [
    [155, 228],
    [445, 228],
    [155, 294],
    [423, 294],
  ])}
  ${let_('seguranca.svg', 1326, 146, 432, T.seguranca, '100%').replace('leg"', 'leg sobe"')}
  ${tarefas(
    T.t2,
    pt
      ? [
          [958, 288],
          [1572, 288],
          [1075, 359],
          [1578, 359],
        ]
      : [
          [1130, 288],
          [1600, 288],
          [1010, 359],
          [1400, 359],
        ],
  )}
  ${q('solistica.webp', 784, 490, 470, 'Solistica', '39%', 'centro')}
  ${q('seta-azul.svg', 416, 398, 316, '', '23%', 'vai-e')}
  ${q('seta-verde.svg', 1246, 520, 360, '', '23%', 'vai-d')}
  ${q('seta-vermelha.svg', 876, 822, 140, '', '13%', 'desce')}
  ${let_('administrativo.svg', 614, 1136, 656, T.administrativo, '84%', 1)}
  ${tarefas(T.t3, [
    [421, 1272],
    [883, 1272],
    [453, 1333],
    [1065, 1333],
  ])}`,
)}
${s(
  1545,
  '',
  fio(E, T.cotidiano, 252) + fio(D, T.registros, 772, '50%'),
  `
  <div class="so-cel registros">${[
    [181, 109, 503],
    [686, 109, 571],
    [1259, 109, 559],
    [191, 782, 468],
    [662, 782, 505],
    [1170, 782, 648],
  ]
    .map((v, i) => q(`registro-${i + 1}.webp`, v[0], v[1], v[2], T.fotos[i], '', i % 5 ? '' : 'larga'))
    .join('')}</div>`,
)}
${s(
  1560,
  '',
  fio(E, T.aprimorando, 154) + fio(D),
  `
  ${let_('sustentabilidade.svg', 188, 94, 696, T.sustentabilidade, '92%', 1)}
  ${txt('azul', 195, 221, 1440, 36, 49.3, T.p1)}
  ${let_('uso-de-espaco.svg', 188, 596, 568, T.espaco, '76%', 1)}
  ${txt('azul', 195, 715, 1340, 36, 49.3, T.p2)}
  ${let_('comunicacao.svg', 178, 984, 534, T.comunicacao, '74%', 1)}
  ${txt('azul', 185, 1114, 1360, 36, 49.3, T.p3)}`,
)}
${s(
  1545,
  '',
  fio(E, T.valorizacao, 367) + fio(D),
  `
  ${q('mancha-amarela.svg', 185.5, 40.5, 815.5, T.capacidade, '92%')}${nota(T.capacidade, 185, 960, 380)}
  ${q('mancha-azul.svg', 1018.5, 28.5, 815, T.responsabilidade, '92%')}${nota(T.responsabilidade, 1470, 960, 440)}
  ${q('mancha-vermelha.svg', 569.5, 750.5, 796.5, T.auto, '92%')}${nota(T.auto, 1390, 1340, 400)}`,
)}
${s(1300, '', fio(E, T.futuro, 200) + fio(D, T.conclusao, 652, '50%'), txt('azul', 145, 195, 1740, 36, 49.3, T.fim))}
${s(
  1545,
  'fecha',
  fio(E, T.agradecimentos, 434) + fio(D) + '<div class="trave"></div>',
  `
  ${let_('muito-obrigado.svg', 320, 116, 1364, T.obrigado, '100%').replace('leg"', 'leg sobe"')}
  ${q('solistica.webp', 786, 376, 514, 'Solistica', '56%')}
  <div class="q txt md nomes" ${pos(565, 785, 800, '--f:36.5;--l:47.3')}><p><b>${T.especial}</b><br>Markens Saintil<br>Gisele Portugal<br>Rafael Melo<br>Letícia Correa<br>Patrícia Miguel</p></div>
  ${q('espro.webp', 782, 1112, 360, 'Espro', '42%')}
  <p class="q txt md nomes" ${pos(565, 1268, 800, '--f:36.5;--l:47.3')}>${T.instrutores}</p>
  <div class="so-cel fileira redes">
    <a class="q rede" href="https://www.linkedin.com/in/wyllamsbrito/" target="_blank" rel="noopener noreferrer" ${pos(1430, 1266, 186)}>${img('in.webp', 'LinkedIn')}<span>Wyllams Brito</span></a>
    <div class="q rede" ${pos(1676, 1268, 172)}>${img('ig.webp', 'Instagram')}<span>@wiiccann</span></div>
  </div>`,
)}
</div>`;
    alvo.setAttribute('aria-label', T.nome);
    animar(alvo);
  }

  function animar(alvo) {
    // Peças: quem chega junto entra em fila, com um pequeno intervalo.
    const chegada = new IntersectionObserver(
      (es) => {
        let fila = 0;
        es.filter((e) => e.isIntersecting).forEach((e) => {
          e.target.style.setProperty('--d', (e.boundingClientRect.bottom < 0 ? 0 : Math.min(fila++, 6) * 90) + 'ms');
          e.target.classList.add('on');
          chegada.unobserve(e.target);
        });
      },
      { threshold: 0.12, rootMargin: '30000px 0px -7% 0px' },
    );
    alvo.querySelectorAll('.q, .trave').forEach((n) => chegada.observe(n));

    // Vídeos: só baixam e tocam perto da tela; quem pede menos movimento vê a imagem parada.
    const calma = matchMedia('(prefers-reduced-motion: reduce)');
    const cinema = new IntersectionObserver(
      (es) =>
        es.forEach(({ target: v, isIntersecting: perto }) => {
          if (!perto || calma.matches) {
            v.pause();
            return;
          }
          if (!v.src) v.src = v.dataset.src;
          v.muted = true;
          v.play().catch(() => {});
        }),
      { rootMargin: '150px' },
    );
    alvo.querySelectorAll('video').forEach((v) => cinema.observe(v));

    // Linhas da moldura: descem junto com a leitura e, depois de desenhadas, ficam.
    const secoes = Array.from(alvo.querySelectorAll('.av-s'))
      .filter((s) => s.querySelector('.fio'))
      .map((n) => ({ n, r: 0 }));
    let pedido = 0;
    const riscar = () => {
      pedido = 0;
      if (!alvo.isConnected) {
        removeEventListener('scroll', pedir);
        removeEventListener('resize', pedir);
        return;
      }
      const lapis = innerHeight * 0.82;
      const alturas = secoes.map((s) => s.n.getBoundingClientRect());
      secoes.forEach((s, i) => {
        const r = Math.min(1.02, Math.max(s.r, (lapis - alturas[i].top) / alturas[i].height));
        if (r <= 0 || r === s.r) return;
        s.r = r;
        s.n.style.setProperty('--r', (r * 100).toFixed(2) + '%');
      });
    };
    const pedir = () => {
      if (!pedido) pedido = requestAnimationFrame(riscar);
    };
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    pedir();
  }

  window.telaAvanca = montar;
})();
