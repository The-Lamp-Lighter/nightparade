// ===== Idiomas: português (original), inglês e espanhol =====
// O jogo é escrito em português. A tradução acontece na tela: todo texto que entra na página
// passa por tr(), que troca frases conhecidas (I18N_D) pela versão do idioma escolhido.
// Números variáveis ("+12 de dano") são reconhecidos e mantidos.
/*I18N_DICT*/
const LANGS=[['pt','Português'],['en','English'],['es','Español']];
let LANG='pt';
const TRX={cache:new Map(),re:null,list:null,busy:0};
const L_ALNUM=/[0-9A-Za-zÀ-ÿĀ-ž]/;
function trNum(n){ // formato de número do idioma
  if(LANG!=='en')return n;
  return n.replace(/\./g,'\u0001').replace(/,/g,'.').replace(/\u0001/g,',');
}
function trBuild(){
  TRX.cache.clear();TRX.re=null;TRX.list=null;
  if(LANG==='pt')return;
  const D=I18N_D[LANG]||{};const seen=new Map();
  for(const pt in D){
    const nums=pt.match(/\d+(?:[.,]\d+)*/g)||[];const tx=D[pt];const tn=tx.match(/\d+(?:[.,]\d+)*/g)||[];
    let pat=pt.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),tpl=null;
    if(nums.length&&nums.length===tn.length){
      pat=pat.replace(/\d+(?:\\?[.,]\d+)*/g,'(\\d+(?:[.,]\\d+)*)');
      let k=0;tpl=tx.replace(/\d+(?:[.,]\d+)*/g,()=>'\u0002'+(k++)+'\u0003');
    }
    if(L_ALNUM.test(pt[0]))pat='(?<![0-9A-Za-zÀ-ÿĀ-ž])'+pat;
    if(L_ALNUM.test(pt[pt.length-1]))pat+='(?![0-9A-Za-zÀ-ÿĀ-ž])';
    if(!seen.has(pat))seen.set(pat,{len:pt.length,tx,tpl,n:tpl?nums.length:0});
  }
  const arr=[...seen.entries()].sort((a,b)=>b[1].len-a[1].len);
  TRX.list=arr.map(e=>e[1]);
  // um grupo por frase: o primeiro grupo que casar diz qual frase foi
  let gi=1;const parts=[];
  for(const [pat,e] of arr){e.g=gi;parts.push('('+pat+')');gi+=1+e.n}
  TRX.re=new RegExp(parts.join('|'),'g');
}
function tr(s){
  if(LANG==='pt'||!s||typeof s!=='string')return s;
  let r=TRX.cache.get(s);if(r!==undefined)return r;
  r=s;
  if(/[A-Za-zÀ-ÿ]{2}/.test(s)&&TRX.re){
    r=s.replace(TRX.re,(...m)=>{
      for(const e of TRX.list){
        if(m[e.g]!==undefined){
          if(!e.tpl)return e.tx;
          return e.tpl.replace(/\u0002(\d+)\u0003/g,(_,k)=>trNum(m[e.g+1+ +k]));
        }
      }
      return m[0];
    });
    if(LANG==='es')r=r.replace(/(^\s*|[.!?…:]\s+)([A-ZÁÉÍÓÚÑ][^.!?¿¡…:]*)([?!])/g,(a,p,q,e)=>p+(e==='?'?'¿':'¡')+q+e);
  }
  if(TRX.cache.size>6000)TRX.cache.clear();
  TRX.cache.set(s,r);return r;
}
// ---- aplica na página ----
const TR_ATTR=['placeholder','title','aria-label'];
function trNode(n){
  if(n.nodeType===3){
    const v=n.nodeValue;if(n.__t===v)return;
    const p=n.parentNode;if(p&&(p.nodeName==='SCRIPT'||p.nodeName==='STYLE'||(p.closest&&p.closest('.notr'))))return;
    n.__o=v;const t=tr(v);n.__t=t;if(t!==v)n.nodeValue=t;
  }else if(n.nodeType===1){
    if(n.nodeName==='SCRIPT'||n.nodeName==='STYLE'||n.classList.contains('notr'))return;
    for(const a of TR_ATTR)if(n.hasAttribute(a)){
      const k='__a'+a,v=n.getAttribute(a);
      if(n[k+'t']===v)continue;n[k]=v;const t=tr(v);n[k+'t']=t;if(t!==v)n.setAttribute(a,t);
    }
    for(let c=n.firstChild;c;c=c.nextSibling)trNode(c);
  }
}
function trAll(){ // troca de idioma: volta cada texto ao original e traduz de novo
  const walk=n=>{
    if(n.nodeType===3){if(n.__o!==undefined&&n.__t===n.nodeValue){n.__t=undefined;n.nodeValue=n.__o}trNode(n)}
    else if(n.nodeType===1){
      for(const a of TR_ATTR){const k='__a'+a;if(n[k]!==undefined&&n[k+'t']===n.getAttribute(a)){n[k+'t']=undefined;n.setAttribute(a,n[k])}}
      if(n.nodeName!=='SCRIPT'&&n.nodeName!=='STYLE')for(let c=n.firstChild;c;c=c.nextSibling)walk(c);
      if(n.nodeType===1&&!n.classList.contains('notr'))for(const a of TR_ATTR)if(n.hasAttribute(a))trNode(n);
    }
  };
  walk(document.body);trFit(document.body);
}
let trFitQ=null;
function trFit(root){ // texto que não cabe no botão ou título diminui um pouco a letra
  if(LANG==='pt')return;
  const els=root.querySelectorAll?root.querySelectorAll('button,h1,h2,h3,.btn,.tag,.chip,.ttl,b'):[];
  for(const el of els){
    if(el.__fs){el.style.fontSize='';el.__fs=0}
    if(!el.clientWidth)continue;
    const cs=getComputedStyle(el);if(cs.whiteSpace!=='nowrap'&&cs.overflow!=='hidden'&&el.nodeName!=='BUTTON')continue;
    let tries=0;
    while(el.scrollWidth>el.clientWidth+1&&tries<6){
      const fs=parseFloat(getComputedStyle(el).fontSize);el.style.fontSize=(fs*.9)+'px';el.__fs=1;tries++;
    }
  }
}
const trObs=new MutationObserver(ms=>{
  if(LANG==='pt')return;
  const roots=new Set();
  for(const m of ms){
    if(m.type==='characterData')trNode(m.target);
    else if(m.type==='attributes')trNode(m.target);
    else for(const n of m.addedNodes){trNode(n);if(n.nodeType===1)roots.add(n)}
  }
  if(roots.size&&!trFitQ)trFitQ=requestAnimationFrame(()=>{trFitQ=null;for(const r of roots)if(r.isConnected)trFit(r)});
});
function setLang(l,boot){
  if(!LANGS.some(x=>x[0]===l))l='en';
  LANG=l;try{localStorage.setItem('np_lang',l)}catch(e){}
  document.documentElement.lang=l==='pt'?'pt-BR':l;
  trBuild();
  if(document.body&&!boot)trAll();
}
function langStart(){
  let l=null;try{l=localStorage.getItem('np_lang')}catch(e){}
  TRX.first=!l;
  if(!l){const n=((navigator.languages&&navigator.languages[0])||navigator.language||'pt').slice(0,2).toLowerCase();l=n==='pt'?'pt':n==='es'?'es':'en'}
  setLang(l,1);
  const go=()=>{trObs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:TR_ATTR});if(LANG!=='pt')trAll()};
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
}
langStart();
// primeira abertura: escolher o idioma (já vem marcado o do celular)
function langPicker(){
  if(!TRX.first||document.getElementById('langpick'))return;
  const d=document.createElement('div');d.id='langpick';d.className='notr';
  const T={pt:['Escolha o idioma','Você pode trocar depois em Opções'],en:['Choose your language','You can change it later in Options'],es:['Elige el idioma','Puedes cambiarlo luego en Opciones']}[LANG];
  d.innerHTML=`<div class="lp"><h2>${T[0]}</h2>${LANGS.map(([k,n])=>`<button class="${k===LANG?'pri':''}" data-l="${k}">${n}</button>`).join('')}<p>${T[1]}</p></div>`;
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;TRX.first=false;setLang(b.dataset.l);d.remove();try{sfx('click')}catch(_){}};
  document.body.appendChild(d);
}
document.head.insertAdjacentHTML('beforeend',`<style>#langpick{position:fixed;inset:0;z-index:9999;background:rgba(8,6,20,.94);display:flex;align-items:center;justify-content:center}
#langpick .lp{display:flex;flex-direction:column;gap:10px;width:min(300px,82vw);text-align:center}
#langpick h2{margin:0 0 8px}#langpick button{font-size:18px;padding:14px}#langpick p{color:var(--mut,#aab);font-size:13px;margin:6px 0 0;background:none;border:0;padding:0;box-shadow:none}</style>`);
if(TRX.first)window.addEventListener('load',()=>setTimeout(langPicker,300));
