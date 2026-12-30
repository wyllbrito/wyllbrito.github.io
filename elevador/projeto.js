/* Um projeto aberto dentro do elevador (portfólio 2).
   A página é a mesma do portfólio 1, na pasta do projeto. Aqui ela só ganha a abertura do elevador, que é a janela com a
   mesa de telas, e deixa de medir visitas e de ter a barra de rolagem da setinha (medicao.js e barra.js).
   Quem chama são duas linhas em cada projeto: a do <head> carrega este arquivo, a do fim da página chama Elevador.abre().
   Aberto direto, sem o elevador em volta, o projeto nem carrega este arquivo. */
(() => {
  const AQUI = new URL('.', document.currentScript.src).href,
    raiz = document.documentElement;
  const id = location.pathname
    .split('/')
    .filter((x) => x && x !== 'index.html')
    .pop();
  // e: a época da janela; p: a foto de fundo, a mesma do andar (as explorações têm uma cada); f: o nome do arquivo na barra da janela; vd: a capa é um vídeo
  const JANELA = {
    'cafeteria-to-go': { e: 1, p: 'vale', f: 'cafeteria_de-12-pra-6-telas.fig', vd: 1 },
    elainemarcante: { e: 1, p: 'campo', f: 'elaine_final_FINAL_agora-vai.fig', vd: 1 },
    'wap-deck': { e: 2, p: 'trilhos', f: 'wap-deck_v7_ESSE.fig', vd: 1 },
    skambo: { e: 2, p: 'rosa', f: 'SKAMBO_nao-mexer.fig', vd: 1 },
    tudogostoso: { e: 3, p: 'arvore', f: 'tudogostoso_feito-em-1-dia.fig' },
    solace: { e: 3, p: 'morro', f: 'solace_agora-dobra.fig' },
    avanca: { e: 4, p: 'cidade', f: 'avanca_o-primeiro.fig' },
  }[id];
  if (!JANELA) return;

  raiz.dataset.ab = JANELA.e;
  raiz.style.setProperty('--foto', `url(${AQUI}i/f-${JANELA.p}.webp)`);
  raiz.style.setProperty('--foto-c', `url(${AQUI}i/f-${JANELA.p}-c.webp)`);
  raiz.classList.add('ab-cheio'); // a janela espera, fora de vista, o elevador dizer de onde ela sai
  document.write(`<link rel="stylesheet" href="${AQUI}abertura.css?v=148048ed" /><script src="${AQUI}dados.js?v=b5231f61"><\/script>`);

  const MESA =
    '<figure id="ab"><i class="vd"></i><canvas aria-hidden="true"></canvas><canvas class="cena" aria-hidden="true"></canvas><div class="bt"><button type="button"></button><button type="button"></button><button type="button"></button></div></figure>';
  // a página é arrumada enquanto chega, antes que os scripts dela meçam qualquer coisa
  function arruma() {
    document.querySelector('link[href*="fontshare"]')?.remove(); // no elevador o texto usa a letra dele
    document.querySelector('button[data-medicao]')?.remove();
    if (!document.getElementById('ab')) document.getElementById('abertura')?.insertAdjacentHTML('afterbegin', MESA);
  }
  const olho = new MutationObserver(arruma);
  olho.observe(raiz, { childList: true, subtree: true });

  window.Elevador = {
    pasta: AQUI,
    abre() {
      olho.disconnect();
      arruma();
      window.ABERTURA = { id, ...JANELA, ...DADOS[id] }; // ano, imagens e minutos de leitura vêm de dados.js
      for (const s of ['pincel.js?v=6bae2ffa', 'mesa.js?v=7100430b', 'abertura.js?v=3800aef1', 'guia.js?v=4499c1d7'])
        document.write(`<script src="${AQUI}${s}"><\/script>`);
    },
  };
})();
