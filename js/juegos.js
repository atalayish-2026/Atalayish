VISTAS.games = () => ver(titulo('Games','Play, beat your record, revise.'),
  el('div',{class:'grid'},
    ficha('memory','#memory','v','Memory match','Verbs or words'+(P.records.memory?' · Best: '+P.records.memory+' turns':'')),
    ficha('guess','#guess','w','Guess the word','Letter by letter'+(P.records.guess?' · Best streak: '+P.records.guess:'')),
    ficha('time','#time','r','Against the clock','60 seconds'+(P.records.time?' · Best: '+P.records.time:''))));

VISTAS.memory = tipo => {
  if(!tipo) return ver(titulo('Memory match','Empareja las tarjetas'),el('div',{class:'row'},el('a',{href:'#memory-verbs',class:'btn main'},'Verbs: base + past'),el('a',{href:'#memory-words',class:'btn main'},'Words: English + Spanish')));
  const pares = tipo==='verbs' ? baraja(VERBOS.filter(v=>v[0]!==v[1])).slice(0,6).map(v=>[v[0],v[1]]) : mezcla(palabras(),6,()=>0).map(p=>[p.en,p.es]);
  let abiertas=[], turnos=0, hechas=0, espera=null;
  const info=el('p',{role:'status'},'Turnos: 0'), mesa=el('div',{class:'cards'});
  baraja(pares.flatMap((p,k)=>p.map(t=>({t,k})))).forEach(c=>{
    const b=el('button',{type:'button','aria-label':'Hidden card',onclick:()=>{
      if(espera||abiertas.length>1||b.dataset.ok||abiertas.some(x=>x.b===b))return;
      b.textContent=c.t; b.removeAttribute('aria-label'); abiertas.push({b,c});
      if(abiertas.length<2)return;
      turnos++; info.textContent='Turnos: '+turnos;
      const [x,y]=abiertas;
      if(x.c.k===y.c.k){ x.b.dataset.ok=y.b.dataset.ok=1; x.b.disabled=y.b.disabled=true; abiertas=[];
        if(++hechas===6){ hecha('Game: Memory match'); if(!P.records.memory||turnos<P.records.memory){P.records.memory=turnos;guardar();}
          info.replaceChildren(feedback(true,'¡Completado en '+turnos+' turnos!'),el('button',{class:'main',onclick:()=>VISTAS.memory(tipo)},'Otra partida')); } }
      else espera=setTimeout(()=>{abiertas.forEach(o=>{o.b.textContent='?';o.b.setAttribute('aria-label','Hidden card');});abiertas=[];espera=null;},1100);
    }},'?');
    mesa.append(b);
  });
  alSalir=()=>clearTimeout(espera);
  ver(el('h1',{},'Memory match'),info,mesa,el('p'),el('a',{href:'#games'},'Salir'));
};

VISTAS.guess = () => {
  let racha=0;
  function ronda(){
    const p=mezcla(palabras(),3,()=>0)[0], meta=p.en.toLowerCase(), probadas=new Set(); let vidas=6;
    const vista=el('h2',{style:'letter-spacing:.15em;overflow-wrap:anywhere'}), info=el('p',{role:'status'}), teclas=el('div',{class:'row'}), zona=el('div',{});
    const pinta=()=>{ vista.textContent=[...meta].map(ch=>/[a-z]/.test(ch)&&!probadas.has(ch)?'_':ch===' '?'\u00a0\u00a0':ch).join(''); info.textContent='Intentos: '+vidas+' · Racha: '+racha; };
    'abcdefghijklmnopqrstuvwxyz'.split('').forEach(l=>{
      const b=el('button',{type:'button',style:'min-width:44px;padding:.3rem',onclick:()=>{
        b.disabled=true; probadas.add(l); if(!meta.includes(l))vidas--;
        const gana=[...meta].every(ch=>!/[a-z]/.test(ch)||probadas.has(ch));
        pinta();
        if(gana||vidas===0){
          teclas.querySelectorAll('button').forEach(x=>x.disabled=true);
          racha=gana?racha+1:0; repasar('w:'+p.en,gana); hecha('Game: Guess the word');
          if(racha>(P.records.guess||0)){P.records.guess=racha;guardar();}
          zona.replaceChildren(feedback(gana,(gana?'Well done! ':'Era: ')+p.en+' = '+p.es),el('button',{class:'main',onclick:ronda},'Siguiente palabra'));
          info.textContent='Racha: '+racha;
        }
      }},l);
      teclas.append(b);
    });
    pinta();
    ver(el('h1',{},'Guess the word'),el('div',{class:'card juego'},el('p',{},'Pista: ',el('b',{},p.es)),vista,info,teclas,zona),el('a',{href:'#games'},'Salir'));
  }
  ronda();
};

VISTAS.time = () => {
  let reloj=null; alSalir=()=>clearInterval(reloj);
  function empezar(){
    const todas=palabras(), fin=Date.now()+60000; let puntos=0;
    const marcador=el('p',{}), zona=el('div',{class:'card juego'}), aviso=el('p',{role:'status'});
    const pinta=()=>{marcador.textContent='⏱ '+Math.max(0,Math.ceil((fin-Date.now())/1000))+' s · Aciertos: '+puntos;};
    function pregunta(){
      const p=mezcla(todas,3,()=>0)[0];
      const ops=baraja([p,...baraja(todas.filter(x=>x.es!==p.es&&x.en!==p.en)).slice(0,2)]);
      zona.replaceChildren(el('h2',{},p.en),el('div',{class:'row'},ops.map(o=>el('button',{type:'button',onclick:()=>{
        if(Date.now()>=fin)return;
        const ok=o===p; if(ok)puntos++; repasar('w:'+p.en,ok); aviso.textContent=ok?'✓ Correct':'✗ '+p.en+' = '+p.es; pinta(); pregunta();
      }},o.es))));
    }
    pregunta(); pinta();
    clearInterval(reloj);
    reloj=setInterval(()=>{ pinta(); if(Date.now()>=fin){ clearInterval(reloj); hecha('Game: Against the clock');
      if(puntos>(P.records.time||0)){P.records.time=puntos;guardar();}
      zona.replaceChildren(feedback(true,'¡Tiempo! '+puntos+' aciertos.'),el('button',{class:'main',onclick:empezar},'Jugar otra vez')); } },250);
    ver(el('h1',{},'Against the clock'),marcador,zona,aviso,el('a',{href:'#games'},'Salir'));
  }
  ver(titulo('Against the clock','Elige la traducción. Tienes 60 segundos.'),el('button',{class:'main',onclick:empezar},'Empezar'),el('p'),el('a',{href:'#games'},'Volver'));
};
