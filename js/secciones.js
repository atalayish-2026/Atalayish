/* Contenido acumulativo: todo lo visto hasta la unidad elegida */
const nivel = () => Math.min(P.unidad||U.length, U.length);
const actual = () => U[nivel()-1];
const activas = () => P.solo ? [actual()] : U.slice(0,nivel());
const reunir = campo => activas().slice().reverse().flatMap(x=>x[campo].map(it=>({...it,nuevo:x===actual()})));
const buscar = campo => U.flatMap(x=>x[campo]);
/* Unos dos tercios de la unidad actual y el resto de repaso; dentro de cada grupo, primero la prioridad */
function mezcla(items, n, prioridad=x=>P.fallos[x.id]?0:1){
  const orden = l => baraja(l).sort((a,b)=>prioridad(a)-prioridad(b));
  const nuevos=orden(items.filter(x=>x.nuevo)), viejos=orden(items.filter(x=>!x.nuevo));
  let k=Math.min(nuevos.length, viejos.length?Math.round(n*2/3):n);
  k=Math.max(k, Math.min(nuevos.length, n-viejos.length));
  return baraja([...nuevos.slice(0,k), ...viejos.slice(0,n-k)]);
}
function selector(){
  const b=k=>el('button',{type:'button','aria-pressed':String(nivel()===k),onclick:()=>{P.unidad=k;guardar();route();}},'Unit '+k);
  const c=el('input',{type:'checkbox',onchange:()=>{P.solo=c.checked;guardar();route();}}); c.checked=!!P.solo;
  return el('div',{class:'card'},el('b',{},'Voy por la unidad:'),el('div',{class:'row'},U.map((x,i)=>b(i+1))),el('label',{},c,' Solo lo nuevo'));
}

const ficha=(sec,href,cls,t,d)=>el('a',{href,class:'tile '+cls},icono(sec),t,el('small',{},d));
VISTAS.home = () => ver(
  selector(),
  el('section',{class:'hero u'+nivel()},el('h1',{},actual().titulo),el('p',{},actual().sub),
    el('a',{href:'#grammar',class:'btn'},'Start practising'),el('div',{html:PAISAJE})),
  el('h2',{},'Explore'),
  el('div',{class:'grid inicio'},
    ficha('grammar','#grammar','g','Grammar','Notes and rephrasing'),
    ficha('vocab','#vocab','v','Vocabulary','Words and flashcards'),
    ficha('verbs','#verbs','i','Irregular Verbs',VERBOS.length+' B1 verbs'),
    ficha('reading','#reading','r','Reading',actual().reading.titulo),
    ficha('writing','#writing','w','Writing',nivel()>1&&!P.solo?'All your text types':actual().writing.titulo),
    ficha('games','#games','j','Games','Play and revise')));

VISTAS.grammar = () => ver(
  titulo('Grammar',P.solo||nivel()===1?actual().sub.split(' · ')[0]:'Everything up to unit '+nivel()),
  el('h2',{},'Apuntes'),
  activas().slice().reverse().map(x=>[el('p',{class:'paso'},x===actual()?'New · '+x.titulo:x.titulo), x.teoria.map(([t,h])=>el('details',{class:'card'},el('summary',{},t),el('div',{html:h})))]),
  el('h2',{},'Ejercicios'),
  el('div',{class:'grid'},
    ficha('writing','#practice','g','Practice','10 ejercicios para calentar'),
    ficha('verbs','#rephrase-practica','g','Rephrasing: practice','Tres intentos con pistas'),
    ficha('progress','#rephrase-test','p','Rephrasing: self-assessment','Corrección al final'),
    Object.keys(P.fallos).some(k=>k[0]==='r') && ficha('time','#rephrase-fallos','j','Repasar fallos','Las frases que se te resisten')));

const enunciado = it => el('div',{},
  el('p',{},it.o),
  it.k && el('p',{},'Use: ',el('span',{class:'key'},it.k)),
  el('p',{},el('b',{},'→ '+it.b+' …')));
const modelo = it => it.b+' '+it.a[0]+(/[.?]$/.test(it.o)?it.o.slice(-1):'.');

VISTAS.rephrase = (modo='practica') => {
  let lista = modo==='fallos' ? baraja(buscar('rephrasing').filter(x=>P.fallos[x.id])) : mezcla(reunir('rephrasing'),20);
  if (!lista.length) return ver(titulo('Sin fallos pendientes'), el('a',{href:'#grammar',class:'btn main'},'Volver a Grammar'));
  const test = modo==='test', respuestas = [];
  let i=0;
  function paso(){
    if (i>=lista.length) return fin();
    const it=lista[i]; let intentos=0;
    const inp=el('input',{type:'text','aria-label':'Your answer',autocomplete:'off',autocapitalize:'off',spellcheck:'false',placeholder:'Completa la frase'});
    const zona=el('div',{}), sig=()=>{i++;paso();};
    const fin1=(mal)=>{ fallo(it.id,mal); inp.disabled=true; btn.disabled=true; rendir.disabled=true; };
    const siguiente=()=>el('button',{class:'main',type:'button',onclick:sig},'Siguiente');
    const solucion=()=>[el('b',{},modelo(it)), el('div',{},it.x)];
    function fallado(){
      // tras el tercer intento el alumno decide: la web no puede prever todas las respuestas válidas
      fin1(true);
      zona.replaceChildren(feedback(false,'Compara tu respuesta con el modelo: ',solucion()),
        el('p',{},'Si la tuya es distinta pero crees que significa lo mismo, consúltalo en clase.'),
        el('div',{class:'row'},siguiente(),
          el('button',{type:'button',onclick:()=>{fallo(it.id,false);sig();}},'La mía también vale')));
    }
    const enviar=e=>{
      e.preventDefault(); if(inp.disabled||!inp.value.trim()) return;
      if (test){ respuestas.push({it,r:inp.value,ok:coincide(inp.value,it.a,it.b)}); return sig(); }
      intentos++;
      const clave = !it.k || tiene(inp.value,it.k) || tiene(it.b,it.k);
      if (coincide(inp.value,it.a,it.b) && clave){
        fin1(false); zona.replaceChildren(feedback(true,'Correct! ',solucion()), siguiente());
      } else if (intentos>=3) fallado();
      else zona.replaceChildren(feedback(false, !clave?'Tienes que usar '+it.k+'. ':'Todavía no coincide. ',
        intentos===1?'Pista: fíjate en «'+it.p+'».':'Estructura: '+it.e+'.'));
    };
    const btn=el('button',{class:'main',type:'submit'},test?'Guardar y seguir':'Comprobar');
    const rendir=!test && el('button',{type:'button',onclick:fallado},'Ver solución');
    ver(el('h1',{},test?'Self-assessment':'Rephrasing'), avance(i+1,lista.length),
      el('form',{class:'card',onsubmit:enviar}, enunciado(it), inp, el('div',{class:'row'},btn,rendir), zona),
      el('a',{href:'#grammar'},'Salir'));
    inp.focus();
  }
  function fin(){
    hecha(test?'Rephrasing: self-assessment':'Rephrasing: practice');
    if(!test) return ver(fiesta(), titulo('¡Terminado!'), el('a',{href:'#grammar',class:'btn main'},'Volver a Grammar'));
    respuestas.forEach(x=>fallo(x.it.id,!x.ok));
    ver(titulo('Resultados', respuestas.filter(x=>x.ok).length+' de '+respuestas.length+' coinciden con las respuestas previstas'),
      respuestas.map(x=>el('div',{class:'card'}, el('p',{},x.it.o),
        feedback(x.ok,(x.ok?'✓ ':'✗ ')+'Tu respuesta: '+x.it.b+' '+x.r),
        !x.ok && el('p',{},'Modelo: ',el('b',{},modelo(x.it)),el('br'),x.it.x))),
      el('a',{href:'#grammar',class:'btn main'},'Volver a Grammar'));
  }
  paso();
};

VISTAS.practice = () => {
  let i=0, bien=0;
  const lista=mezcla(reunir('practica'),10);
  function paso(){
    if(i>=lista.length){ hecha('Grammar practice'); return ver(fiesta(), titulo('¡Terminado!', bien+' de '+lista.length+' a la primera'), el('a',{href:'#grammar',class:'btn main'},'Volver a Grammar')); }
    const it=lista[i], zona=el('div',{}), card=el('div',{class:'card'},el('p',{},it.q));
    let n=0;
    function corregir(ok){
      n++;
      if(ok){ if(n===1) bien++; fallo(it.id,n>1); }
      if(ok||n>=3){
        if(!ok) fallo(it.id,true);
        card.querySelectorAll('button,input').forEach(x=>x.disabled=true);
        zona.replaceChildren(feedback(ok,(ok?'Correct! ':'Solución: '+[].concat(it.a)[0]+'. '),it.x), el('button',{class:'main',type:'button',onclick:()=>{i++;paso();}},'Siguiente'));
      } else zona.replaceChildren(feedback(false,'Inténtalo otra vez. '+(n===2?'Pista: '+it.x:'')));
    }
    if(it.t==='c') card.append(el('div',{class:'row'},baraja(it.op).map(o=>el('button',{type:'button',onclick:()=>corregir(o===it.a)},o))));
    if(it.t==='h'){
      const inp=el('input',{type:'text','aria-label':'Your answer',autocomplete:'off',autocapitalize:'off'});
      card.append(el('form',{onsubmit:e=>{e.preventDefault();if(inp.value.trim()&&!inp.disabled)corregir(coincide(inp.value,it.a));}},inp,el('div',{class:'row'},el('button',{class:'main'},'Comprobar'))));
    }
    if(it.t==='o'){
      let puestas=[]; const fichas=baraja(it.a.split(' ').map((w,k)=>({w,k})));
      const linea=el('div',{class:'row'}), banco=el('div',{class:'row'});
      const pinta=()=>{
        linea.replaceChildren(...puestas.map(f=>el('button',{type:'button',onclick:()=>{puestas=puestas.filter(x=>x!==f);pinta();}},f.w)));
        banco.replaceChildren(...fichas.filter(f=>!puestas.includes(f)).map(f=>el('button',{type:'button',onclick:()=>{puestas.push(f);pinta();}},f.w)));
      };
      pinta();
      card.append(el('b',{},'Tu frase:'),linea,el('hr'),banco,el('button',{class:'main',type:'button',onclick:()=>corregir(puestas.map(f=>f.w).join(' ')===it.a)},'Comprobar'));
    }
    card.append(zona);
    ver(el('h1',{},'Practice'),avance(i+1,lista.length),card,el('a',{href:'#grammar'},'Salir'));
  }
  paso();
};

const palabras = () => activas().slice().reverse().flatMap(x=>Object.entries(x.vocab).flatMap(([g,l])=>l.map(([en,es,ex])=>({g,en,es,ex,nuevo:x===actual()}))))
  .filter((p,i,t)=>t.findIndex(q=>q.en===p.en)===i);

VISTAS.vocab = () => {
  const sel=el('select',{'aria-label':'Topic'},['All',...new Set(palabras().map(p=>p.g))].map(g=>el('option',{},g)));
  const q=el('input',{type:'text','aria-label':'Search',placeholder:'Buscar en inglés o español'});
  const oculto=el('select',{'aria-label':'Hide column'},['Mostrar todo','Ocultar español','Ocultar inglés'].map(g=>el('option',{},g)));
  const body=el('tbody',{});
  const pinta=()=>{
    const t=q.value.toLowerCase(), h=oculto.selectedIndex;
    const celda=(v,tapar)=> tapar? el('button',{type:'button',onclick:e=>e.target.replaceWith(v)},'ver') : v;
    body.replaceChildren(...palabras().filter(p=>(sel.value==='All'||p.g===sel.value)&&(p.en+' '+p.es).toLowerCase().includes(t)).map(p=>el('tr',{},
      el('td',{},celda(p.en,h===2),' ',el('button',{type:'button','aria-label':'Listen: '+p.en,onclick:()=>hablar(p.en)},'🔊'),el('div',{class:'muted'},h===2?'':p.ex)),
      el('td',{},celda(p.es,h===1)))));
  };
  [sel,q,oculto].forEach(x=>x.addEventListener('input',pinta));
  ver(titulo('Vocabulary'),
    el('div',{class:'row'},el('a',{href:'#flash-en',class:'btn main'},'Flashcards EN → ES'),el('a',{href:'#flash-es',class:'btn main'},'Flashcards ES → EN')),
    sel,el('p'),q,el('p'),oculto,
    el('table',{},el('thead',{},el('tr',{},el('th',{},'English'),el('th',{},'Español'))),body));
  pinta();
};

/* Tarjetas: primero las pendientes de repaso */
function tarjetas(titulo_, volver, items){
  // primero las que toca repasar, luego las no vistas
  const mazo=mezcla(items,10,x=>{const r=P.repaso[x.clave]; return !r?1:r.f<=hoy()?0:2;});
  let i=0;
  function paso(){
    if(i>=mazo.length){ hecha(titulo_); return ver(fiesta(), titulo('¡Terminado!'),el('div',{class:'row'},el('button',{class:'main',onclick:()=>tarjetas(titulo_,volver,items)},'Otras 10'),el('a',{href:volver,class:'btn'},'Volver'))); }
    const c=mazo[i], zona=el('div',{});
    const nota=ok=>{repasar(c.clave,ok);i++;paso();};
    const girar=el('button',{class:'main',onclick:()=>{girar.remove();zona.append(el('h2',{},c.atras),el('p',{},'¿Te la sabías?'),el('div',{class:'row'},el('button',{onclick:()=>nota(true)},'Sí'),el('button',{onclick:()=>nota(false)},'Todavía no')));}},'Girar');
    ver(el('h1',{},titulo_),avance(i+1,mazo.length),el('div',{class:'card'},el('h2',{},c.delante),girar,zona),el('a',{href:volver},'Salir'));
  }
  paso();
}
VISTAS.flash = dir => tarjetas('Flashcards','#vocab',palabras().map(p=>({clave:'w:'+p.en, nuevo:p.nuevo, delante:dir==='es'?p.es:p.en, atras:dir==='es'?p.en:p.es})));
VISTAS.vflash = () => tarjetas('Verb flashcards','#verbs',VERBOS.map(([b,p,pp,es])=>({clave:'v:'+b, nuevo:true, delante:es+' ('+b+')', atras:b+' – '+p+' – '+pp})));

VISTAS.verbs = () => {
  const fams=[...new Set(VERBOS.map(v=>v[4]))];
  const sel=el('select',{'aria-label':'Family'},['Todas las familias',...fams].map(f=>el('option',{},f)));
  const tapar=el('select',{'aria-label':'Hide'},['Mostrar todo','Ocultar pasado y participio','Ocultar la base'].map(f=>el('option',{},f)));
  const body=el('tbody',{});
  const pinta=()=>{
    const h=tapar.selectedIndex;
    const c=(v,t)=>el('td',{},t?el('button',{type:'button',onclick:e=>e.target.replaceWith(v)},'ver'):v);
    body.replaceChildren(...VERBOS.filter(v=>!sel.selectedIndex||v[4]===sel.value).map(v=>el('tr',{},c(v[0],h===2),c(v[1],h===1),c(v[2],h===1),el('td',{},v[3]))));
  };
  sel.addEventListener('input',pinta); tapar.addEventListener('input',pinta);
  ver(titulo('Irregular Verbs', VERBOS.length+' verbos de nivel B1'),
    el('div',{class:'row'},el('a',{href:'#vquiz',class:'btn main'},'Practise: 10 verbs'),el('a',{href:'#vflash',class:'btn main'},'Flashcards')),
    sel,el('p'),tapar,
    el('table',{},el('thead',{},el('tr',{},['Base','Past','Participle','Español'].map(t=>el('th',{},t)))),body));
  pinta();
};

VISTAS.vquiz = () => {
  const orden=baraja(VERBOS).sort((a,b)=>{const d=v=>P.repaso['v:'+v[0]]&&P.repaso['v:'+v[0]].f<=hoy()?0:1; return d(a)-d(b);}).slice(0,10);
  let i=0,bien=0;
  function paso(){
    if(i>=orden.length){ hecha('Verb practice'); return ver(fiesta(), titulo('¡Terminado!',bien+' de 10'),el('a',{href:'#verbs',class:'btn main'},'Volver a los verbos')); }
    const [b,p,pp,es]=orden[i];
    const campo=n=>el('input',{type:'text','aria-label':n,placeholder:n,autocomplete:'off',autocapitalize:'off'});
    const a=campo('Past simple'), c=campo('Past participle'), zona=el('div',{});
    const validas=s=> s==='was/were'?['was','were','was/were','was were']:s.includes('/')?[...s.split('/'),s]:[s];
    const enviar=e=>{e.preventDefault(); if(a.disabled)return;
      const ok=coincide(a.value,validas(p))&&coincide(c.value,validas(pp));
      if(ok)bien++; repasar('v:'+b,ok); fallo('v:'+b,!ok); a.disabled=c.disabled=true;
      zona.replaceChildren(feedback(ok,(ok?'Correct! ':'Era: ')+b+' – '+p+' – '+pp),el('button',{class:'main',type:'button',onclick:()=>{i++;paso();}},'Siguiente'));
    };
    ver(el('h1',{},'Verb practice'),avance(i+1,10),
      el('form',{class:'card',onsubmit:enviar},el('h2',{},b+' · '+es),a,el('p'),c,el('div',{class:'row'},el('button',{class:'main'},'Comprobar')),zona),el('a',{href:'#verbs'},'Salir'));
    a.focus();
  }
  paso();
};

function elegir(tit, ruta, campo){
  return ver(titulo(tit,'El más reciente, primero'), activas().slice().reverse().map(x=>ficha(ruta,'#'+ruta+'-'+x.id,ruta==='reading'?'r':'w',x[campo].titulo,x.titulo)));
}
const unidad = id => activas().find(x=>x.id===id) || (activas().length===1 && activas()[0]);
VISTAS.reading = id => {
  const x=unidad(id); if(!x) return elegir('Reading','reading','reading');
  const r=x.reading, elegidas={};
  const res=el('div',{});
  const qs=r.preguntas.map((p,n)=>{
    const zona=el('div',{});
    const bts=p.op.map((o,k)=>el('button',{type:'button','aria-pressed':'false',onclick:()=>{elegidas[p.id]=k;bts.forEach((b,j)=>b.setAttribute('aria-pressed',j===k));}},o));
    return {p,zona,bts,nodo:el('div',{class:'card'},el('p',{},(n+1)+'. '+p.q),el('div',{class:'row'},bts),zona)};
  });
  const corregir=el('button',{class:'main',onclick:()=>{
    if(Object.keys(elegidas).length<qs.length) return res.replaceChildren(feedback(false,'Contesta todas las preguntas antes de corregir.'));
    let ok=0;
    qs.forEach(({p,zona,bts})=>{const bien=elegidas[p.id]===p.a; if(bien)ok++; fallo(p.id,!bien); bts.forEach(b=>b.disabled=true);
      zona.replaceChildren(feedback(bien,(bien?'✓ ':'✗ Respuesta: '+p.op[p.a]+'. ')+p.x));});
    hecha('Reading: '+r.titulo); corregir.disabled=true; res.replaceChildren(feedback(true,ok+' de '+qs.length));
  }},'Corregir');
  ver(titulo('Reading',r.titulo), el('div',{class:'card'},r.texto.map(t=>el('p',{},t))), qs.map(q=>q.nodo), corregir, res);
};

VISTAS.writing = id => {
  const x=unidad(id); if(!x) return elegir('Writing','writing','writing');
  const w=x.writing, n=U.indexOf(x), kt=n?'texto'+x.id:'texto', kc=n?'checks'+x.id:'checks';
  P[kc]=P[kc]||{};
  const ta=el('textarea',{'aria-label':'Your text',placeholder:'Escribe aquí tu texto (título incluido)'}); ta.value=P[kt]||'';
  const cuenta=el('p',{role:'status'});
  const contar=()=>{const n=(ta.value.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length; cuenta.textContent=n+' palabras · '+(n<120?'faltan '+(120-n):n>150?'sobran '+(n-150):'extensión correcta'); };
  ta.addEventListener('input',()=>{P[kt]=ta.value;guardar();contar();});
  const copiado=el('span',{role:'status'});
  ver(titulo('Writing',w.titulo), el('p',{},w.enunciado),
    w.partes.map(([t,q,i])=>el('details',{class:'card'},el('summary',{},t),el('p',{},q),el('p',{},el('i',{},i)))),
    el('details',{class:'card'},el('summary',{},'Conectores'),el('p',{},w.conectores.join(' · '))),
    el('details',{class:'card'},el('summary',{},'Modelo (léelo después de intentarlo)'),el('h2',{},w.modelo[0]),w.modelo.slice(1).map(p=>el('p',{},p))),
    ta, cuenta,
    el('div',{class:'row'},el('button',{class:'main',onclick:()=>{const no=()=>copiado.textContent='Selecciona el texto y cópialo.'; try{navigator.clipboard.writeText(ta.value).then(()=>copiado.textContent='Copiado',no);}catch(e){no();} hecha('Writing: '+w.titulo);}},'Copiar texto'),copiado),
    el('div',{class:'card'},el('h2',{},'Revisa antes de entregar'),w.revision.map((t,k)=>{const c=el('input',{type:'checkbox',onchange:()=>{P[kc][k]=c.checked;guardar();}}); c.checked=!!P[kc][k]; return el('p',{},el('label',{},c,' '+t));})));
  contar();
};

VISTAS.progress = () => {
  const pend=Object.keys(P.repaso).filter(k=>P.repaso[k].f<=hoy());
  const nombre=id=>{ if(id[0]==='v') return ['Verbo: '+id.slice(2),'#vquiz']; const r=buscar('rephrasing').find(x=>x.id===id); if(r) return ['Rephrasing: '+r.o,'#rephrase-fallos']; const p=buscar('practica').find(x=>x.id===id); if(p) return ['Practice: '+p.q+' '+[].concat(p.a)[0],'#practice']; const x=U.find(x=>x.reading.preguntas.some(q=>q.id===id)); return x&&['Reading: '+x.reading.preguntas.find(q=>q.id===id).q,'#reading-'+x.id]; };
  const fallos=Object.keys(P.fallos).map(nombre).filter(Boolean);
  const hechas=Object.entries(P.hechas);
  ver(titulo('My progress','Se guarda solo en este dispositivo y navegador.'),
    el('div',{class:'card'},el('h2',{},'Toca repasar hoy'),
      el('p',{},pend.filter(k=>k[0]==='w').length+' palabras y '+pend.filter(k=>k[0]==='v').length+' verbos'),
      el('div',{class:'row'},el('a',{href:'#flash-en',class:'btn'},'Palabras'),el('a',{href:'#vflash',class:'btn'},'Verbos'))),
    el('div',{class:'card'},el('h2',{},'Fallos pendientes'), fallos.length?el('ul',{},fallos.map(([t,h])=>el('li',{},el('a',{href:h},t)))):el('p',{},'Ninguno.')),
    el('div',{class:'card'},el('h2',{},'Actividades hechas'), hechas.length?el('ul',{},hechas.map(([n,f])=>el('li',{},n+' · '+f.split('-').reverse().join('/')))):el('p',{},'Todavía ninguna.')),
    el('button',{onclick:e=>{ if(e.target.dataset.si){ P={hechas:{},fallos:{},repaso:{},records:{},texto:'',checks:{},unidad:P.unidad,solo:P.solo};guardar();route(); } else { e.target.dataset.si=1; e.target.textContent='Pulsa otra vez para borrar todo, incluido tu writing'; } }},'Borrar mis datos'));
};
