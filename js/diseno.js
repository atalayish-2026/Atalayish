// Iconos e ilustraciones originales
const T = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const ICONOS = {
grammar:T('<path d="M3 7h11M3 12h8M3 17h6"/><path d="M14 19l1-4 5-5 3 3-5 5z"/>'),
vocab:T('<path d="M3 5h12a2 2 0 0 1 2 2v12H5a2 2 0 0 1-2-2z"/><path d="M7 3h12a2 2 0 0 1 2 2v11"/><path d="M7 14l3-6 3 6M8 12h4"/>'),
verbs:T('<path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4"/><path d="M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/>'),
reading:T('<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>'),
writing:T('<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4M13 20h8"/>'),
games:T('<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7 10.5v4M5 12.500h4"/><circle cx="16" cy="11" r=".8"/><circle cx="18" cy="14" r=".8"/>'),
progress:T('<path d="M4 20V11M10 20V5M16 20v-7M22 20H2"/>'),
home:T('<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>'),
memory:T('<rect x="3" y="3" width="11" height="14" rx="2"/><path d="M17 7h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2"/>'),
guess:T('<path d="M8 9a4 4 0 1 1 6 3.500c-1.500 1-2 1.500-2 3"/><path d="M12 19.500v.5"/>'),
time:T('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>')
};
const icono = n => el('span',{class:'ico',html:ICONOS[n]||ICONOS.home});

const PAISAJE = '<svg class="paisaje" viewBox="0 0 360 120" aria-hidden="true"><circle cx="292" cy="34" r="17" fill="#F5EED7"/>'+
'<g fill="#fff" opacity=".35"><path d="M40 36h44a10 10 0 0 0-10-12 14 14 0 0 0-26 2 8 8 0 0 0-8 10z"/><path d="M190 22h32a8 8 0 0 0-8-9 11 11 0 0 0-19 2 6 6 0 0 0-5 7z"/></g>'+
'<path d="M0 90Q70 55 150 82T360 68V120H0z" fill="#DFEDE4" opacity=".55"/><path d="M0 108Q100 72 210 100T360 94V120H0z" fill="#DFEDE4"/>'+
'<path d="M222 98V44h-7V24h11v8h8v-8h12v8h8v-8h11v20h-7v54z" fill="#F9E8D8"/><path d="M234 98V84a8 8 0 0 1 16 0v14z" fill="#8967A6"/><rect x="237" y="52" width="10" height="13" rx="5" fill="#5279AA"/>'+
'<g fill="#57846A"><circle cx="188" cy="94" r="10"/><circle cx="201" cy="98" r="8"/><circle cx="312" cy="92" r="12"/></g></svg>';

function cabecera(t,s,sec){
  return el('div',{class:'banner'},icono(sec),el('div',{},el('h1',{},t),s&&el('p',{},s)));
}
function avance(i,n){
  return el('div',{},el('p',{class:'paso'},i+' / '+n),el('div',{class:'barra','aria-hidden':'true'},el('i',{style:'width:'+(i/n*100)+'%'})));
}
const COPA = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="#F5EED7"/><path d="M40 32h40v18a20 20 0 0 1-40 0zM55 68h10v14h12v9H43v-9h12z" fill="#94772F"/><path d="M40 38H28c0 12 6 18 14 18M80 38h12c0 12-6 18-14 18" fill="none" stroke="#94772F" stroke-width="5"/><g fill="#8967A6"><circle cx="22" cy="28" r="4"/><circle cx="98" cy="78" r="5"/></g><g fill="#508A91"><circle cx="96" cy="26" r="5"/><circle cx="24" cy="84" r="4"/></g></svg>';
const fiesta = () => el('div',{class:'fiesta',html:COPA});
