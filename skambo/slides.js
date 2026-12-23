// A página do projeto: o vídeo da abertura, os slides um depois do outro e a entrada e a saída da montagem em 3D,
// que só é baixada por quem entra nela.
import{$,$$,calmo,raiz,corpo,en,L_,trocas,lista,rabisca,abre,arq,idioma,ler}from'./comum.js?v=3';
const caixa=$('#ver'),P=Object.fromEntries(PARADAS.map(s=>[s.id,s])),T_=(pt,eng)=>en()?eng:pt;

/* ---------- os slides ---------- */
// Cada item: [formato, slides, textos]. O slide já diz tudo; o texto ao lado do nome é a versão para ler no celular, em inglês e no leitor de tela.
// um: um por vez, cobrindo o anterior · faixa: imagem contínua que corre para o lado com a rolagem
const CAPITULOS=[
 ['Marca','Brand',[
  ['um','b01'],['um','b03','origem'],['um','b04','dna'],['um','b05','proposito'],['um','b06','posicionamento'],
  ['trio','s1,s2,s3','similares'],['um','b07','publico'],['um','b08','manifesto'],['par','b09,b10','armorial,mangue']]],
 ['Logo','Logo',[
  ['um','b02'],['um','b11'],['um','b12','fontes'],['um','b13','logotipo'],['um','b14'],['um','b15','erros'],['um','b16','aplicacoes'],
  ['mosaico','b17,b18,b19,b20','',P.aplicacoes.nota]]],
 ['SKAMBAL','SKAMBAL',[
  ['capa','k01'],['faixa','k02,k03,k04','skambal,leve,monte,ande'],['faixa','k05,k06','local'],['faixa','k07,k08,k09','relatos']]]];
const secoes=id=>{
 if(id==='erros')return[[P.erros.titulo,`<ul>${ERROS.map(e=>`<li>${T_(e[1],e[2])}</li>`).join('')}</ul>`]];
 const s=P[id==='similares'?'posicionamento':id],abas=id==='posicionamento'?s.abas.slice(0,2):id==='similares'?s.abas.slice(2):s.abas;
 return abas?abas.map(a=>[a[0],L_(a[1])]):[[/^(leve|monte|ande)$/.test(id)?s.nome:s.titulo,L_(s.texto)]]};
function leitura(ids,n){if(!ids)return'';const partes=ids.split(',').flatMap(secoes);
 return`<button type="button" class="ler" aria-expanded="false" aria-controls="l-${n}">Ler o texto</button><div class="leitura cartao" id="l-${n}"${en()?'':' hidden'}>${partes.map(([t,h])=>`<section><h3>${L_(t)}</h3>${h}</section>`).join('')}</div>`}
function desenha(){
 caixa.innerHTML=CAPITULOS.map(([pt,eng,itens],k)=>{const todos=itens.flatMap(i=>i[1].split(',')).join();let pilha=false,html='';
  itens.forEach(([tipo,nomes,ids,nota],j)=>{const g=nomes.split(','),junta=tipo==='um'&&!en();
   if(junta!==pilha){html+=pilha?'</div>':'<div class="pilha">';pilha=junta}
   const folhas=g.map(n=>`<button type="button" class="slide" data-g="${todos}" data-j="${todos.split(',').indexOf(n)}" aria-label="${T_('Ampliar slide: ','Enlarge slide: ')}${L_(SLIDES[n])}"${ids?` aria-describedby="l-${g[0]}"`:''}><img src="${arq(n)}" alt="" width="1920" height="1080" ${k||j>1?'loading="lazy" ':''}decoding="async" draggable="false"></button>`).join('');
   html+=`<div class="item ${tipo}" data-ids="${ids||''}">${tipo==='faixa'?`<div class="corre"><div class="vista"><div class="trilho">${folhas}</div></div></div>`:`<div class="folhas">${folhas}</div>`}${nota?`<p class="nota">${L_(nota)}</p>`:''}${leitura(ids,g[0])}</div>`});
  return`<section class="cap cap${k}" data-capitulo="${k}"><h2 class="so-leitor">${T_(pt,eng)}</h2>${html}${pilha?'</div>':''}</section>`}).join('');
 rotulos();mede()}

/* ---------- as faixas correm para o lado no ritmo da rolagem ---------- */
// Quando o slide cabe na tela, a faixa desacelera em cada um, inteiro e alinhado, antes de seguir para o próximo.
let faixas=[];const suave=u=>u*u*(3-2*u);
function mede(){faixas=calmo?[]:$$('.corre').map(e=>{const t=e.querySelector('.trilho'),s=[...t.children],w=s[1].offsetLeft,cabe=w<=raiz.clientWidth,passo=w+innerHeight*.35,fim=t.scrollWidth-raiz.clientWidth,anda=cabe?(s.length-1)*passo:Math.max(0,fim);e.style.setProperty('--anda',anda+'px');
  return{e,t,anda,n:s.length,x(y){if(!cabe)return y;const k=Math.min(s.length-2,Math.floor(y/passo));return(k+suave(y/passo-k))*w},em:i=>cabe?i*passo:Math.min(s[i].offsetLeft,fim)}});onde()}
// Rolar para cima com vontade traz de volta o cabeçalho (idioma, tema, menu); rolar para baixo o esconde. Os pulos da própria página não contam.
let antes=0,soma=0,sobe=false,quieto=0;
function rumo(dentro){const y=scrollY,d=y-antes;antes=y;if(!dentro)soma=0,sobe=false;else if(performance.now()<quieto)soma=0;else if(d){soma=Math.sign(d)===Math.sign(soma)?soma+d:d;if(soma<-80)sobe=true;else if(soma>8)sobe=false}
 corpo.classList.toggle('mostra-topo',sobe)}
addEventListener('scrollend',()=>{quieto=Math.min(quieto,performance.now()+60)});
let pediu=0;const pede=()=>pediu||=requestAnimationFrame(onde);
function onde(){pediu=0;if(!lista())return;
 for(const{e,t,anda,x}of faixas){const y=e.getBoundingClientRect().top;if(y<innerHeight&&y>-anda-innerHeight)t.style.transform=`translate3d(${-x(Math.min(anda,Math.max(0,-y)))}px,0,0)`}
 const k=$$('[data-capitulo]').filter(c=>c.getBoundingClientRect().top<innerHeight*.45).length-1,dentro=k>=0&&$('#rodape').getBoundingClientRect().top>innerHeight*.72;
 corpo.classList.toggle('dentro',dentro);rumo(dentro);$$('#partes [data-cap]').forEach((b,i)=>{b.classList.toggle('aqui',i===k);i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});if(dentro)rabisca()}
addEventListener('scroll',pede,{passive:true});let largura=innerWidth;
addEventListener('resize',()=>{if(!lista()||innerWidth===largura&&innerWidth<1100)return pede();largura=innerWidth;mede()});
// Pelo teclado, o slide que recebe o foco vem para a tela, mesmo coberto por outro ou fora da faixa
caixa.addEventListener('focusin',e=>{const b=e.target.closest('.slide');if(!b||!b.matches(':focus-visible'))return;const f=b.closest('.corre'),q=b.closest('.pilha');
 if(f&&!calmo)scrollTo({top:scrollY+f.getBoundingClientRect().top+faixas.find(x=>x.e===f).em([...b.parentNode.children].indexOf(b)),behavior:'instant'});
 else if(q){const i=b.closest('.item'),n=[...q.children].indexOf(i),passo=i.offsetHeight+parseFloat(getComputedStyle(q).rowGap);if(getComputedStyle(i).position==='sticky')scrollTo({top:scrollY+q.getBoundingClientRect().top+n*passo-parseFloat(getComputedStyle(i).top),behavior:'instant'})}});

/* ---------- o vídeo da abertura ---------- */
{const v=$('#hero video'),pc=matchMedia('(min-width:1100px)');let perto=false;
 const veste=()=>{if(!perto||calmo||!lista())return v.pause();const f=`t/abre-${pc.matches?'pc':'cel'}.mp4`;if(v.getAttribute('src')!==f)v.src=f;v.play().catch(()=>{})};
 pc.addEventListener('change',veste);new IntersectionObserver(([e])=>{perto=e.isIntersecting;veste()},{rootMargin:'120px'}).observe(v)}

/* ---------- montagem: entra, sai e lembra onde a pessoa estava ---------- */
let cena,parou=0;
const vai=(y,desliza)=>{quieto=performance.now()+(desliza&&!calmo?3000:150);scrollTo({top:Math.max(0,y),behavior:desliza&&!calmo?'smooth':'instant'})},topo=e=>scrollY+e.getBoundingClientRect().top;
function rotulos(){const m=!lista(),b=$('#partes [data-cap="0"]');b.textContent=m?'Skate':T_('Marca','Brand');for(const x of $$('#partes [data-cap]'))delete x.dataset.tm;
 for(const a of $$('.seta-volta,#partes .sai'))a.setAttribute('aria-label',m?T_('Voltar para a página da SKAMBO','Back to the SKAMBO page'):T_('Voltar para onde você estava','Back to where you were'))}
const adianta=()=>{for(const f of['cena.js?v=12','lib/three.module.min.js','lib/three.core.min.js'])document.head.append(Object.assign(document.createElement('link'),{rel:'modulepreload',href:f}))};
async function monta(){if(!lista())return;parou=scrollY;raiz.classList.add('montagem');corpo.classList.remove('dentro','mostra-topo');rotulos();vai(0);
 for(const x of[window.clarity,window.gtag])x?.('event','montar_skate');
 try{const primeira=!cena,m=await(cena||=import('./cena.js?v=12'));if(!primeira&&!lista())m.retoma();$('#folhas h1')?.focus({preventScroll:true})}
 catch(e){console.warn('Sem 3D:',e?.message);cena=null;$$('[data-montar]').forEach(b=>b.remove());$('#sem3d').hidden=false;if(location.hash==='#montar')history.replaceState(null,'',location.pathname);pagina()}}
function pagina(etapa){if(lista())return;const m=$('#mapa');if(m.matches(':popover-open'))m.hidePopover();raiz.classList.remove('montagem');corpo.classList.remove('fim','rua','dentro','mostra-topo');sobe=false;rotulos();mede();
 const alvo=etapa&&$$('.item').find(i=>i.dataset.ids.split(',').includes(etapa));
 vai(alvo?natural(alvo,etapa):etapa==='inicio'?topo(caixa):parou);onde()}
// Num slide que gruda, a posição na tela não diz onde ele começa: conta a partir da pilha. Numa faixa, para na parte da etapa.
const natural=(i,etapa)=>{const q=i.closest('.pilha'),e=getComputedStyle(i),f=faixas.find(x=>i.contains(x.e)),ids=i.dataset.ids.split(',');
 if(f)return topo(f.e)+(ids.length>1?f.em(Math.max(0,Math.round(ids.indexOf(etapa)/(ids.length-1)*(f.n-1)))):0);
 return q&&e.position==='sticky'?topo(q)+[...q.children].indexOf(i)*(i.offsetHeight+(parseFloat(getComputedStyle(q).rowGap)||0))-parseFloat(e.top):topo(i)-90};
const sai=etapa=>{if(location.hash==='#montar')history.pushState(null,'',location.pathname+location.search);pagina(etapa)};
addEventListener('popstate',()=>location.hash==='#montar'?monta():pagina());

document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if('montar'in d){if(location.hash!=='#montar')history.pushState(null,'','#montar');return monta()}
 if('completo'in d)return lista()?vai(topo(caixa),1):sai($('.folha.on')?.id.slice(2)||'inicio');
 if(!lista())return;
 if(d.cap)vai(topo($$('[data-capitulo]')[d.cap]),1);
 else if(b.id==='volta'){vai(0,1);$('.wb').focus({preventScroll:true})}
 else if(d.g)abre(d.g.split(','),+d.j);
 else if(b.className==='ler'){const l=b.nextElementSibling;l.hidden=!l.hidden;b.setAttribute('aria-expanded',!l.hidden);b.textContent=l.hidden?'Ler o texto':'Fechar o texto';mede()}});
// Dentro da montagem, a seta do cabeçalho volta para a página, não para o portfólio
addEventListener('click',e=>{if(lista()||!e.target.closest('.seta-volta,#partes .sai')||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();sai()},true);
for(const t of['pointerenter','focus'])$('#hero [data-montar]').addEventListener(t,adianta,{once:true});

// Trocar o idioma no meio da página mantém a pessoa no mesmo slide
trocas.push(()=>{const k=$$('.item').findLastIndex(i=>natural(i)<=scrollY+innerHeight*.4),d=k<0?0:scrollY-natural($$('.item')[k]),y=scrollY,fim=y>topo($('#fim'))-innerHeight*.5&&raiz.scrollHeight-y;quieto=performance.now()+300;desenha();
 if(lista()&&$$('.item').length)vai(fim?raiz.scrollHeight-fim:k<0?y:natural($$('.item')[k])+Math.min(d,innerHeight*.3))});
idioma(ler('wyll-lang')==='en'?'en':'pt');
if(location.hash==='#montar')monta();else if(location.hash==='#completo')vai(topo(caixa));
