// Utilidades, corrección, progreso y navegación
const U = window.UNIDADES, VISTAS = {};
const app = document.getElementById('app');
let alSalir = null;

function el(tag, attrs, ...kids){
  const e = document.createElement(tag);
  for (const [k,v] of Object.entries(attrs||{})){
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k==='html') e.innerHTML = v;
    else if (v!==false && v!=null) e.setAttribute(k, v===true?'':v);
  }
  e.append(...kids.flat(Infinity).filter(x=>x!=null && x!==false));
  return e;
}
const baraja = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];} return a; };
const feedback = (ok, ...t) => el('div',{class:'fb '+(ok?'ok':'no'),role:'status'}, ...t);
function ver(...n){ app.replaceChildren(...n.flat(Infinity).filter(Boolean)); }

/* Corrección: ignora mayúsculas, signos finales, comas y contracciones */
function formas(s){
  let t = String(s).toLowerCase().replace(/[’‘´`]/g,"'").replace(/[.,!?;:"“”]/g,' ')
    .replace(/\bcan't\b/g,'cannot').replace(/\bcan not\b/g,'cannot').replace(/\bwon't\b/g,'will not').replace(/n't\b/g,' not')
    .replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will')
    .replace(/\s+/g,' ').trim();
  let r=[t];
  if (/'d\b/.test(t)) r=[t.replace(/'d\b/g,' had'), t.replace(/'d\b/g,' would')];
  if (/\b(he|she|it)'s\b/.test(t)) r=r.flatMap(x=>[x.replace(/\b(he|she|it)'s\b/g,'$1 is'), x.replace(/\b(he|she|it)'s\b/g,'$1 has')]);
  return r;
}
function coincide(resp, validas, comienzo){
  const ok = new Set(validas.flatMap(formas));
  if (comienzo) validas.forEach(v=>formas(comienzo+' '+v).forEach(f=>ok.add(f)));  // vale escribir la frase entera
  return formas(resp).some(f=>ok.has(f));
}

// la palabra clave puede llevar contracción (shouldn't = should not)
const tiene = (texto,k) => formas(texto).some(t=>formas(k).some(c=>(' '+t+' ').includes(' '+c+' ')));
/* Progreso (solo en este navegador) */
let P = {hechas:{}, fallos:{}, repaso:{}, records:{}, texto:'', checks:{}};
try { Object.assign(P, JSON.parse(localStorage.getItem('atalayish-v1')||'{}')); } catch(e){}
function guardar(){ try{ localStorage.setItem('atalayish-v1', JSON.stringify(P)); }catch(e){} }
const hoy = (d=0) => { const x=new Date(); x.setDate(x.getDate()+d); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
function hecha(nombre){ P.hechas[nombre]=hoy(); guardar(); }
function fallo(id, mal){ if(mal) P.fallos[id]=1; else delete P.fallos[id]; guardar(); }
/* Repaso espaciado: 1, 3, 7, 14 y 30 días */
function repasar(clave, ok){
  const d=[1,3,7,14,30], r=P.repaso[clave];
  if (!ok) P.repaso[clave]={n:r?Math.max(0,r.n-1):0, f:hoy(1), u:hoy()};
  else if (!r) P.repaso[clave]={n:0, f:hoy(1), u:hoy()};
  else if (r.u!==hoy()){ const n=Math.min(4,r.n+1); P.repaso[clave]={n, f:hoy(d[n]), u:hoy()}; }
  guardar();
}
function hablar(texto){
  if(!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(texto); u.lang='en-GB'; u.rate=.9; speechSynthesis.speak(u);
}

function route(){
  if (alSalir){ alSalir(); alSalir=null; }
  const [v,...args] = (location.hash.slice(1)||'home').split('-');
  const sec = ({practice:'grammar',rephrase:'grammar',flash:'vocab',vquiz:'verbs',vflash:'verbs',memory:'games',guess:'games',time:'games'})[v] || v;
  document.body.dataset.s = sec;
  document.querySelectorAll('nav.bottom a').forEach(a=>a.toggleAttribute('aria-current', a.hash==='#'+sec));
  (VISTAS[v]||VISTAS.home)(...args);
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', ()=>{ route(); app.focus({preventScroll:true}); });
const tile=(href,cls,t,s)=>el('a',{href,class:'tile '+cls},t,el('small',{},s));
const titulo=(t,s)=>[cabecera(t,s,document.body.dataset.s)];
