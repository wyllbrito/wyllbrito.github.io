// Escreve no index.html os cards de projetos.json e os textos de textos.json, em português, para a página existir
// sem JavaScript. Rode sempre que esses arquivos mudarem (o site continua certo sem isso: o navegador atualiza na hora).
// Uso, na raiz do site e com um servidor local aberto: node _build/estatico.js http://localhost:8000/
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path');
(async () => {
  const arquivo = path.join(__dirname, '../index.html'),
    b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.route(
    (u) => !/^(localhost|127\.0\.0\.1)$/.test(new URL(u).hostname),
    (r) => r.abort(),
  );
  await p.addInitScript(() => localStorage.setItem('wyll-lang', 'pt'));
  await p.goto(process.argv[2], { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  const { listas, textos } = await p.evaluate(() => {
    const limpa = (lista) =>
      [...document.getElementById(lista).querySelectorAll(':scope > :not([aria-hidden])')]
        .map((c) => {
          const x = c.cloneNode(true);
          x.classList.remove('active');
          x.querySelectorAll('[style]').forEach((e) => {
            if (e.tagName !== 'IMG' || !e.getAttribute('style')) e.removeAttribute('style');
          });
          return x.outerHTML.trim();
        })
        .join('\n');
    const textos = {};
    document.querySelectorAll('[data-i18n]').forEach((e) => {
      textos[e.dataset.i18n] = translations.pt[e.dataset.i18n];
    });
    return { listas: { projetos: limpa('project-list'), exploracoes: limpa('explora-list') }, textos };
  });
  await b.close();
  if (!listas.projetos) throw new Error('Nenhum card na página: nada foi gravado.');
  let h = fs.readFileSync(arquivo, 'utf8');
  for (const [nome, html] of Object.entries(listas))
    h = h.replace(new RegExp(`<!--${nome}-->[\\s\\S]*?<!--/${nome}-->`), () => `<!--${nome}-->\n${html}\n<!--/${nome}-->`);
  h = h.replace(
    /(data-i18n="([\w-]+)"[^>]*>)<!--texto-->[\s\S]*?<!--\/texto-->/g,
    (_, abre, chave) => `${abre}<!--texto-->${textos[chave] || ''}<!--/texto-->`,
  );
  fs.writeFileSync(arquivo, h);
  console.log('index.html atualizado');
})();
