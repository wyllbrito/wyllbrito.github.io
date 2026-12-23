// O que a montagem e a versão completa têm em comum: idioma, tema, volta ao portfólio, slides em tela cheia e os laços a lápis.
export const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
export const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix=(a,b,k)=>a+(b-a)*k;
export const raiz=document.documentElement,corpo=document.body;let lingua='pt';
export const en=()=>lingua==='en',L_=v=>v[en()?1:0],TXT=[...$$('[data-en]')].map(e=>[e,e.innerHTML]),ROT=[...$$('[data-en-label]')].map(e=>[e,e.getAttribute('aria-label')]);
export const trocas=[],lista=()=>raiz.classList.contains('lista'); // trocas: o que redesenhar quando o idioma muda
export const conta_=n=>n<1000?n:(n/1000).toFixed(1).replace('.',en()?'.':',')+(en()?'K':' mil');
export function rabisca(){for(const b of $$('.abas button,.chips button,#mapa button,#partes [data-cap]')){const w=b.offsetWidth,h=b.offsetHeight,tm=w+'x'+h;if(!w||b.dataset.tm===tm)continue;b.dataset.tm=tm;
 let n=2166136261;for(const c of b.textContent)n=Math.imul(n^c.charCodeAt(0),16777619);const al=(a,z)=>{n=Math.imul(n^n>>>15,2246822507)+1;return a+(z-a)*((n>>>0)%9973/9973)};
 const r=document.createRange();r.selectNode(b.firstChild);const q=r.getBoundingClientRect(),g=b.getBoundingClientRect(),esc=g.width/w||1,x0=(q.left-g.left)/esc,x1=(q.right-g.left)/esc,cx=(x0+x1)/2,cy=h/2+1,rx=Math.min((x1-x0)/2+15,b.closest('#mapa')?999:w/2+3),ry=Math.min(h/2-1,21),f=v=>v.toFixed(1);
 // uma volta e pouco, sem fechar no mesmo ponto
 const a0=al(-2.5,-1.9),volta=al(6.9,7.5),fa=al(-.4,.4),in_=al(.5,1.6),P=[];for(let i=0;i<=22;i++){const k=i/22,a=a0+volta*k,e=1+.085*(k-.5)+.022*Math.sin(a*2+fa),c=Math.cos(a),s=Math.sin(a);P.push([cx+Math.sign(c)*Math.pow(Math.abs(c),.86)*rx*e,cy+Math.sign(s)*Math.pow(Math.abs(s),.86)*ry*e+c*in_])}
 let d='M'+P[0].map(f);for(let i=1;i<P.length-1;i++)d+='Q'+P[i].map(f)+' '+[0,1].map(j=>f((P[i][j]+P[i+1][j])/2));
 const y=cy+al(0,2),t=al(-2.4,2.4),risco=`M${f(x0-5)} ${f(y+t)}C${f(mix(x0,x1,.3))} ${f(y-al(1,3))} ${f(mix(x0,x1,.62))} ${f(y+al(1,3))} ${f(x1+6)} ${f(y-t)}`;
 let v=b.querySelector('.lapis');if(!v){b.insertAdjacentHTML('beforeend','<svg class="lapis" aria-hidden="true"><path class="laco" pathLength="1"/><path class="risco" pathLength="1"/></svg>');v=b.lastChild}
 v.setAttribute('width',w);v.setAttribute('height',h);v.children[0].setAttribute('d',d);v.children[1].setAttribute('d',risco)}}

/* ---------- slides originais ---------- */
export const arq=n=>SLIDES[n][2]?`../public/images/${SLIDES[n][2]}.jpg`:`b/${n}.jpg`;let grupo=[];
const fita=$('#fita'),em=()=>Math.round(fita.scrollLeft/fita.clientWidth)||0,ate=(n,s)=>fita.scrollTo({left:n*fita.clientWidth,behavior:s&&!calmo?'smooth':'instant'});
function conta(){if(!fita.clientWidth)return;const i=em();$('#pt').textContent=L_(SLIDES[grupo[i]]);$('#pn').textContent=`${i+1} ${en()?'of':'de'} ${grupo.length}`;$('#pa').disabled=i<1;$('#pp').disabled=i>=grupo.length-1;[...$('#tira').children].forEach((b,j)=>{b.classList.toggle('aqui',j===i);j===i&&$('#tira').scrollTo({left:b.offsetLeft-$('#tira').clientWidth/2+b.offsetWidth/2})})}
export function abre(g,i){grupo=g;fita.innerHTML=g.map(n=>`<div><img src="${arq(n)}" alt="${L_(SLIDES[n])}" width="1390" height="782" loading="lazy"></div>`).join('');$('#tira').innerHTML=g.map((n,j)=>`<button type="button" data-j="${j}" aria-label="${L_(SLIDES[n])}"><img src="m/${n}.jpg" alt=""></button>`).join('');$('#album').classList.toggle('um',g.length<2);$('#album').showModal();ate(i);fita.focus();conta()}
fita.addEventListener('scroll',conta,{passive:true});$('#pa').onclick=()=>ate(em()-1,1);$('#pp').onclick=()=>ate(em()+1,1);$('#tira').onclick=e=>{const b=e.target.closest('button');if(b)ate(+b.dataset.j)};$('#fecha').onclick=()=>$('#album').close();
fita.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();ate(em()+d,1)}});

/* ---------- idioma, tema e volta, como no portfólio ---------- */
export const guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},ler=k=>{try{return localStorage.getItem(k)}catch{return null}};
export function idioma(l){lingua=l;raiz.lang=en()?'en':'pt-BR';$('#idioma').value=l;for(const[e,t]of TXT)if(e.isConnected)e.innerHTML=en()?e.dataset.en:t;for(const[e,t]of ROT)e.setAttribute('aria-label',en()?e.dataset.enLabel:t);trocas.forEach(f=>f())}
$('#idioma').onchange=e=>{idioma(e.target.value);guardar('wyll-lang',e.target.value)};
// o tema só muda o cabeçalho: a SKAMBO tem as próprias cores
$('#tema').onclick=()=>{const d=!raiz.classList.contains('dark');raiz.classList.toggle('dark',d);guardar('wyll-theme',d?'dark':'light')};
document.addEventListener('click',e=>{const a=e.target.closest('[data-volta]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;try{sessionStorage.setItem('wyll-chegada',a.dataset.volta)}catch{}a.classList.toggle('gira',a.dataset.volta==='inicio')});
