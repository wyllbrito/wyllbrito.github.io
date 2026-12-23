// Por onde a página começa. A montagem em 3D só carrega quando é ela que vai aparecer:
// quem chega direto em #completo, ou está num aparelho sem 3D, fica com a versão completa.
import{idioma,ler}from'./comum.js?v=1';
import{mostra,aoSair}from'./completo.js?v=1';
let cena;
const monta=()=>cena||=import('./cena.js?v=9').catch(e=>{console.warn('Sem 3D:',e?.message);mostra(true,{sem3d:true})});
idioma(ler('wyll-lang')==='en'?'en':'pt');
aoSair(async()=>(await monta())?.retoma());
if(location.hash==='#completo')mostra(true,{direto:true});else monta();
