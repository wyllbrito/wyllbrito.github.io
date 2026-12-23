// "Ver completo": a marca inteira numa página que rola, com as folhas da montagem em tamanho grande ao lado dos slides.
// Os textos são os mesmos da montagem (conteudo.js); aqui as abas aparecem todas abertas.
import{$,$$,calmo,raiz,corpo,en,L_,trocas,lista,conta_,rabisca,abre,arq}from'./comum.js?v=1';
const caixa=$('#completo'),P=Object.fromEntries(PARADAS.map(s=>[s.id,s]));
const T_=(pt,eng)=>en()?eng:pt;
let volta=()=>{},sem3d=false;
export const aoSair=f=>volta=f;

// A logo em vetor, com as mesmas classes da montagem: versões (v0, v1, v2) e erros de uso
const marca=(classe,cor='')=>`<svg class="mini ${classe}" viewBox="-480 -380 960 760" aria-hidden="true"${cor?` style="fill:${cor}"`:''}>${$('#marca .tudo').outerHTML}</svg>`;
// Slides: o primeiro grande, os outros embaixo
const laminas=(g,tam)=>g.length?`<div class="laminas n${g.length}">${g.map((n,j)=>`<button type="button" data-g="${g}" data-j="${j}" aria-label="${T_('Ampliar slide: ','Enlarge slide: ')}${L_(SLIDES[n])}"><img src="${arq(n)}" srcset="m/${n}.jpg 240w, ${arq(n)} 1390w" sizes="${tam||(j&&g.length>2?'(max-width:820px) 45vw, 300px':'(max-width:820px) 92vw, 640px')}" alt="" width="1390" height="782" loading="lazy" decoding="async"></button>`).join('')}</div>`:'';
const SKATE=['k02','k03','k04'],VERSAO=['v0','v1','v2'],PAR=[['#024128','#e2f7bb'],['#e2f7bb','#024128'],['#e5e5e5','#024128']];
const abas=(s,antes)=>(s.abas||[]).map((a,j)=>`<section>${antes?antes(j):''}<div><h4>${L_(a[0])}</h4>${L_(a[1])}</div></section>`).join('');
const folha=(s,miolo,classe='',slides=s.slides,titulo=s.titulo,sub=s.sub)=>`<article class="ficha ${s.classe||''} ${classe}" id="c-${s.id}" aria-labelledby="t-${s.id}">
 <div class="texto"><h3 id="t-${s.id}" tabindex="-1">${L_(titulo)}</h3>${sub?`<p class="sub">${L_(sub)}</p>`:''}${s.texto&&!miolo?L_(s.texto):miolo||''}${s.nota?`<p class="nota">${L_(s.nota)}</p>`:''}</div>${laminas(slides)}</article>`;
const ESPECIAL={
 logotipo:s=>folha(s,abas(s,j=>`<span class="placa" style="background:#024128">${marca(VERSAO[j],'#e2f7bb')}</span>`),'placas'),
 cores:s=>folha(s,abas(s,j=>`<span class="placa" style="background:${PAR[j][0]}">${marca('v0',PAR[j][1])}</span>`),'placas'),
 erros:s=>folha(s,`<ul class="erros">${ERROS.map(e=>`<li>${marca(e[0],'#024128')}<span>${T_(e[1],e[2])}</span></li>`).join('')}</ul>`,'cheia',s.slides,s.titulo,['o que não fazer com a logo','what not to do with the logo']),
 skambal:s=>folha(s,'','',['k01']),
 // Os três slides são um skate só: ficam lado a lado, sem emenda, numa faixa que corre para o lado
 leve:()=>folha({id:'atos',titulo:['três atos','three acts'],sub:['leve, monte e ande!','bring, build and ride!']},`<div class="esteira"><button type="button" class="seta ant" data-corre="-1" disabled aria-label="${T_('Voltar no skate','Back along the board')}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#seta"/></svg></button><div tabindex="-1">${SKATE.map((n,j)=>`<button type="button" class="q" data-g="${SKATE}" data-j="${j}" aria-label="${T_('Ampliar slide: ','Enlarge slide: ')}${L_(SLIDES[n])}"><img src="${arq(n)}" alt="" width="1920" height="1080" loading="lazy" decoding="async" draggable="false"></button>`).join('')}</div><button type="button" class="seta prox" data-corre="1" aria-label="${T_('Seguir pelo skate','Along the board')}"><svg class="ico dir" viewBox="0 0 24 24" aria-hidden="true"><use href="#seta"/></svg></button></div><div class="tres">${['leve','monte','ande'].map(k=>`<section><h4>${L_(P[k].nome)}</h4>${L_(P[k].texto)}</section>`).join('')}</div>`,'cheia',[]),
 monte:()=>'',ande:()=>'',
 relatos:s=>folha(s,`<div class="tres">${s.abas.map(a=>`<section>${L_(a[1])}</section>`).join('')}</div>`,'cheia')
};
const CAPITULOS=[['Skate',['Cada peça do skate abre uma parte da marca.','Each part of the skateboard opens a part of the brand.']],['Logo'],['SKAMBAL']];
function desenha(){
 const shapes=`<div class="shapes" aria-hidden="true">${['sol','serpentes','ave'].map(n=>`<img src="t/${n}-x.png" alt="" width="640" height="2320">`).join('')}</div>`,ab=P.inicio,fim=P.fim,bt=(c,t)=>sem3d?'':`<button type="button" class="${c}" data-montar>${t}</button>`;
 caixa.innerHTML=`<header class="capa"><div><h1 tabindex="-1"><span class="so-leitor">SKAMBO</span><svg class="v2" viewBox="-412 -78 828 153" aria-hidden="true">${$('#marca .pal').outerHTML}</svg></h1>${L_(ab.texto).split('</p>')[0]}</p>
 <div class="acoes">${bt('cheio',T_('Montar o skate','Build the skateboard'))}<a class="${sem3d?'cheio':'fio'}" href="../#/SKAMBO" data-volta="projeto">${T_('Ver os slides','See the slides')}</a></div></div>
 ${shapes}</header>
 ${CAPITULOS.map(([n,linha],k)=>`<section class="cap cap${k}" data-capitulo="${k}" aria-label="${n}"><header>${k===2?'<h2><img src="t/skambal.svg" alt="SKAMBAL" width="1400" height="420"></h2>':`<h2>${n.toLowerCase()}</h2>`}${linha?`<p>${L_(linha)}</p>`:''}</header>
 <div class="fichas">${PARADAS.filter(s=>s.cap===k&&s!==ab&&s!==fim).map(s=>ESPECIAL[s.id]?ESPECIAL[s.id](s):folha(s,s.abas?abas(s):'',/armorial|mangue/.test(s.id)?'meia':'')).join('')}</div></section>`).join('')}
 <footer><div class="final"><div><p class="lema">${L_(fim.titulo)}</p><div class="acoes">${bt('cheio',T_('Montar o skate','Build the skateboard'))}<a class="${sem3d?'cheio':'fio'}" href="../#work" data-volta="lugar">${T_('Todos os projetos','All projects')}</a><button type="button" class="fio" data-topo>${T_('De volta ao topo','Back to top')}</button></div></div>${shapes}</div><p class="nota">${L_(fim.nota)}</p></footer>`;esteira();
 onde()}
function esteira(){const f=caixa.querySelector('.esteira>div'),[a,b]=caixa.querySelectorAll('.esteira .seta');let x=0,de=0,pega=false;
 const marca_=()=>{a.disabled=f.scrollLeft<4;b.disabled=f.scrollLeft>f.scrollWidth-f.clientWidth-4};f.addEventListener('scroll',marca_,{passive:true});requestAnimationFrame(marca_);
 // no computador, dá para arrastar com o mouse; quem arrastou não quer ampliar
 f.onpointerdown=e=>{if(e.pointerType==='mouse'&&!e.button){pega=true;x=e.clientX;de=f.scrollLeft;delete f.dataset.foi}};
 f.onpointermove=e=>{if(!pega)return;if(!e.buttons){pega=false;f.classList.remove('puxa');return}if(Math.abs(e.clientX-x)>5){f.dataset.foi=1;f.classList.add('puxa')}if(f.dataset.foi)f.scrollLeft=de-(e.clientX-x)};
 f.onpointerup=f.onpointerleave=()=>{pega=false;f.classList.remove('puxa')};f.addEventListener('click',e=>{if(f.dataset.foi){e.stopPropagation();delete f.dataset.foi}},true)}
trocas.push(()=>{if(!lista())return;const y=scrollY/raiz.scrollHeight;desenha();scrollTo(0,y*raiz.scrollHeight)});

// Menu das partes: entra depois da capa, no lugar do cabeçalho, e marca o capítulo que está na tela
let pediu=0;
function onde(){pediu=0;if(!lista())return;const caps=$$('[data-capitulo]'),meio=innerHeight*.45,k=caps.filter(c=>c.getBoundingClientRect().top<meio).length-1;
 const dentro=caixa.querySelector('.capa').getBoundingClientRect().bottom<innerHeight*.5;corpo.classList.toggle('dentro',dentro);
 $$('#partes [data-cap]').forEach((b,i)=>{b.classList.toggle('aqui',i===k);i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});if(dentro)rabisca()}
addEventListener('scroll',()=>pediu||=requestAnimationFrame(onde),{passive:true});addEventListener('resize',()=>pediu||=requestAnimationFrame(onde));
const leva=(e,folga=0)=>e&&scrollTo({top:Math.max(0,scrollY+e.getBoundingClientRect().top-folga),behavior:calmo?'instant':'smooth'});

export function mostra(liga,{direto=false,etapa='',sem3d:sem=false}={}){
 sem3d||=sem;if(liga===lista())return;
 raiz.classList.toggle('lista',liga);caixa.hidden=!liga;
 if(liga){corpo.classList.remove('fim','rua');desenha();
  if(!direto&&!sem&&location.hash!=='#completo')history.pushState(null,'','#completo');
  const alvo=$('#c-'+(/^(leve|monte|ande)$/.test(etapa)?'atos':etapa||'nada'));
  if(alvo)scrollTo({top:alvo.offsetTop+alvo.offsetParent.offsetTop-90,behavior:'instant'});else scrollTo({top:0,behavior:'instant'});
  (alvo||caixa).querySelector('h1,h3').focus({preventScroll:true});onde()}
 else{scrollTo({top:0,behavior:'instant'});caixa.innerHTML='';if(location.hash==='#completo')history.pushState(null,'',location.pathname+location.search);volta()}}
addEventListener('popstate',()=>{const quer=location.hash==='#completo';if(quer!==lista()&&!sem3d)mostra(quer,{direto:true})});

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('completo'in d){const m=$('#mapa');if(m.matches(':popover-open'))m.hidePopover();const f=$('.folha.on');return mostra(true,{etapa:f&&f.dataset.i>0?f.id.slice(2):''})}
 if(!lista())return;
 if('montar'in d)mostra(false);else if('topo'in d){leva(caixa);$('#completo h1').focus({preventScroll:true})}
 else if(d.cap)leva($$('[data-capitulo]')[d.cap]);
 else if(d.corre){const f=caixa.querySelector('.esteira>div');f.scrollBy({left:d.corre*f.clientWidth*.62,behavior:calmo?'instant':'smooth'})}
 else if(d.g)abre(d.g.split(','),+d.j);
 else if(d.reage&&caixa.contains(b)){const l=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',l);b.lastChild.textContent=conta_(+d.n+l)}});
