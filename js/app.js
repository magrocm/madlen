import { CARRETERAS, DESTINOS, PRUEBAS, MALETA, SECRETAS, VIAJE } from './datos.js';
import * as M from './motor.js';
import * as A from './almacen.js';
import * as D from './dibujos.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const app = $('#app'), CLAVE_ORGA = '1601';
const INICIO = new Date(2027, 0, 16, 0, 0);
const copia = x => structuredClone(x);
const semilla = () => [...crypto.getRandomValues(new Uint32Array(2))].map(n => n.toString(36)).join('');
const google = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const ruta = (a, b) => `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(a)}&destination=${encodeURIComponent(b)}&travelmode=driving`;
const fuera = (href, texto, clase = 'gris') => `<a class="boton ${clase}" href="${esc(href)}" target="_blank" rel="noopener">${texto}</a>`;

let ajustes = A.ajustesSanos(A.lee('ajustes')?.x);
const viajes = { real: A.viajeSano(A.lee('viaje')?.x), prueba: A.viajeSano(A.lee('prueba')?.x) };
let modo = 'real', vista = 'portada', previo = null, ver = {}, reloj = null, girando = false;
// Web propia (GitHub Pages) frente a artefacto de Claude: solo la primera se instala y funciona sin conexión.
const WEB = window.top === window && 'serviceWorker' in navigator && isSecureContext;
const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const sinRed = { lista: false, fallo: false, invita: null, nueva: null };
const orga = { pest: 'ejemplo', num: 1 + Math.floor(Math.random() * 999), forzado: '', abierta: false };
try { orga.abierta = localStorage.getItem('madlen.orga') === '1'; } catch { /* da igual */ }

const v = () => viajes[modo];
const nom = (i, aj = v()?.ajustes ?? ajustes) => esc(aj.nombres[i]?.trim() || `Amigo ${i + 1}`);
const guarda = () => A.guarda(modo === 'real' ? 'viaje' : 'prueba', v(), modo === 'real');
const etapa = () => M.ETAPAS[v().etapa];
const reg = (id = etapa().id) => (v().r[id] ??= {});
function avisa(t) { const e = $('#aviso'); e.textContent = t; e.classList.add('on'); clearTimeout(avisa.t); avisa.t = setTimeout(() => e.classList.remove('on'), 3200); }

// ——————————————————————————— Portada
function portada() {
  const abierto = Date.now() >= INICIO.getTime(), hay = viajes.real;
  return `<main class="portada"><h1 class="sr">Madlen</h1>${D.portada}
  <div class="cuerpo centro pila" style="gap:24px">
    ${hay ? `<button class="blanco lleno" data-a="jugar">Seguir el viaje: ${M.ETAPAS[hay.etapa].n.toLowerCase()}</button>`
      : abierto ? '<button class="blanco lleno" data-a="arrancar">Arrancar el viaje</button>'
      : `<div class="cuenta" id="cuenta"></div><p style="text-align:center">Se desbloquea el sábado 16 de enero. Hasta entonces, nadie sabe a dónde vais. Ni la app.</p>`}
    <section class="placa"><h2>Cómo va esto</h2><ul class="reglas" style="margin-top:12px">
      <li>${D.icono('coche')}<div><b>La glorieta decide la carretera.</b> Seis salidas desde Madrid, de la A-1 a la A-6. Sale una y arrancáis.</div></li>
      <li>${D.icono('castillo')}<div><b>El resto se gana.</b> Desayuno, destino, cama, comidas y planes se destapan al superar pruebas.</div></li>
      <li>${D.icono('mesa')}<div><b>La suerte se trabaja.</b> Cuantas más pruebas de grupo superéis, más fácil es que toque chuletón y no bocadillo.</div></li>
      <li>${D.icono('luna')}<div><b>Un solo móvil.</b> Lo lleva el copiloto. Los demás, en el bolsillo. Quien conduce no lo toca nunca.</div></li></ul></section>
    <section class="placa lisa"><h2>Maleta a ciegas</h2><p class="suave" style="margin:8px 0 10px">Una noche, a no más de 3 h 20 de Madrid, en pleno enero.</p><ul class="maleta">${MALETA.map(x => `<li>${x}</li>`).join('')}</ul></section>
    ${WEB ? `<section class="placa lisa" id="sinred">${panelSinRed()}</section>` : ''}
    <button class="hueco lleno" data-a="orga">Organización</button>
  </div></main>`;
}
function panelSinRed() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  return `<h2>Jugar sin cobertura</h2><p class="lista-ok ${sinRed.lista ? 'si' : ''}" style="margin:12px 0"><i></i>${sinRed.lista ? 'Guardada en este móvil. Ya funciona sin conexión.' : sinRed.fallo ? 'No se ha podido guardar. Abridla otra vez con buena conexión.' : 'Guardando la app en este móvil…'}</p>
  ${sinRed.nueva ? '<button style="margin-bottom:14px" data-a="actualizar">Hay una versión nueva: actualizar</button>' : ''}${instalada ? '<p>La tenéis instalada. Solo los mapas y las reservas necesitan internet.</p>' : `<p><b>Instaladla en el móvil del copiloto</b> y jugad siempre desde el icono, no desde el navegador: cada uno guarda su propia partida.</p>
  ${sinRed.invita ? '<button style="margin-top:14px" data-a="instalar">Instalar Madlen</button>' : ios ? '<ol class="pasos"><li>Abrid esta página en Safari.</li><li>Pulsad Compartir y luego «Añadir a pantalla de inicio».</li><li>Abridla desde el icono una vez, con conexión, y mirad que aquí ponga que está guardada.</li></ol>' : '<ol class="pasos"><li>Abrid esta página en Chrome.</li><li>En el menú, pulsad «Instalar app» o «Añadir a pantalla de inicio».</li><li>Abridla desde el icono una vez, con conexión.</li></ol>'}`}`;
}
const refrescaSinRed = () => { const e = $('#sinred'); if (e) e.innerHTML = panelSinRed(); };
function cuentaAtras() {
  const e = $('#cuenta'); if (!e) return;
  let s = Math.floor((INICIO - Date.now()) / 1000); if (s <= 0) return pinta();
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
  e.innerHTML = [[d, d === 1 ? 'día' : 'días'], [h, 'horas'], [m, 'min'], [s % 60, 'seg']].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');
}

// ——————————————————————————— Juego
const suerteSVG = s => { const a = Math.PI * (1 - s / 10), x = 60 + Math.cos(a) * 36, y = 56 - Math.sin(a) * 36;
  return `<svg viewBox="0 0 120 74" role="img" aria-label="Suerte: ${s} de 10"><path d="M14 56a46 46 0 0 1 92 0" fill="none" stroke="#ffffff40" stroke-width="9"/><path d="M14 56a46 46 0 0 1 92 0" fill="none" stroke="#fff" stroke-width="9" pathLength="10" stroke-dasharray="${s} 20"/><path d="M60 56 ${x} ${y}" stroke="#ffcd00" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="56" r="6" fill="#ffcd00"/><text x="60" y="73" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="inherit">Suerte ${s}/10</text></svg>`; };
const papelesHTML = (tramo, claves = ['conduce', 'copiloto', 'dj', 'tesorero']) => { const p = M.papeles(v(), tramo), n = { conduce: 'Conduce', copiloto: 'Copiloto (lleva este móvil)', dj: 'Música', tesorero: 'Lleva el bote' };
  return `<dl class="papeles" style="margin:0">${claves.map(k => `<div><dt>${n[k]}</dt><dd>${nom(p[k])}</dd></div>`).join('')}</dl>`; };

function juego() {
  const x = v(), e = etapa();
  return `<main class="juego">${modo === 'prueba' ? `<div class="obra"><div class="ancho fila"><b>Modo prueba</b><span class="fila"><button data-a="saltar">Saltar</button><button data-a="orga">Salir</button></span></div></div>` : ''}
  <div class="centro" style="padding:8px 0 64px"><h1 class="sr">Madlen: ${e.n}</h1>
    <div class="panel">${suerteSVG(x.suerte)}<ul class="puntos">${x.puntos.map((p, i) => `<li><span>${nom(i)}</span><b>${p}</b></li>`).join('')}</ul></div>
    <ol class="km" aria-label="Etapa ${x.etapa + 1} de ${M.ETAPAS.length}">${M.ETAPAS.map((_, i) => `<li class="${i < x.etapa ? 'ya' : i === x.etapa ? 'aqui' : ''}"></li>`).join('')}</ol>
    <p class="momento"><span>${e.momento}</span><span>${x.vetos ? `${x.vetos} ${x.vetos === 1 ? 'veto' : 'vetos'}` : 'Sin vetos'}</span></p>
    <div class="pila" id="escena">${(PANTALLAS[e.id] || generica)()}</div>
    <div class="pila" style="margin-top:32px">${bitacora()}
      <div class="fila">${previo ? '<button class="enlace" data-a="deshacer">Deshacer</button>' : ''}${x.via ? '<button class="enlace" data-a="recordar">Recordar mi misión</button>' : ''}<button class="enlace" data-a="portada">Portada</button></div>
      ${ver.recuerda ? recuerda() : ''}</div>
  </div></main>`;
}
function bitacora() {
  const x = v(), l = [];
  if (x.via) l.push(['coche', x.via, `Dirección ${M.carretera(x.via).rumbo}`]);
  if (x.etapa > 1) l.push(['cafe', M.carretera(x.via).parada, 'Desayuno']);
  if (x.destino) l.push(['castillo', M.destino(x.destino).n, 'Destino']);
  for (const e of M.ETAPAS.filter(e => e.mazo)) { const c = x.r[e.id]?.carta && M.ETAPAS.indexOf(e) < x.etapa && M.carta(x, e.id); if (c) l.push([D.DE_ETAPA[e.id], c.n, e.n]); }
  if (x.etapa < 2) return '';
  return `<section class="bitacora"><h3>Hasta ahora</h3><ul>${l.map(([i, a, b]) => `<li>${D.icono(i)}<div><b>${esc(a)}</b><span class="peq">${b}</span></div></li>`).join('')}</ul></section>`;
}
const recuerda = () => `<section class="placa">${ver.recuerda === true ? `<h3>¿Quién eres?</h3><p style="margin:6px 0 14px">Que no mire nadie más.</p><div class="nombres">${[0, 1, 2, 3].map(i => `<button data-a="soy" data-v="${i}">${nom(i)}</button>`).join('')}</div>`
  : `<p style="font-size:20px;font-weight:700">${SECRETAS.find(s => s.id === v().secretas[ver.recuerda - 1]).d}</p><button style="margin-top:14px" data-a="ocultar">Ocultar</button>`}</section>`;

function pantallaPrueba() {
  const e = etapa(), r = reg(), x = v();
  if (!r.pr) { r.n = 0; r.pr = M.tiraPrueba(x, e.id); guarda(); }
  const p = M.prueba(r.pr);
  return `<section class="placa prueba"><div class="cab">${D.peligro}<div><h2>${p.n}</h2><p class="suave">${p.t === 'duelo' ? 'Duelo: gana uno y se lleva 2 puntos' : 'En grupo: 1 punto para cada uno y sube la suerte'}</p></div></div>
    <p style="margin:18px 0;font-size:19px">${p.d}</p>${p.min ? crono(p, r) : ''}
    ${ver.fallo ? '' : p.t === 'duelo' ? `<p style="font-weight:700;margin:18px 0 8px">¿Quién ha ganado?</p><div class="nombres">${[0, 1, 2, 3].map(i => `<button data-a="gana" data-v="${i}">${nom(i)}</button>`).join('')}</div>`
      : `<div class="nombres" style="margin-top:18px"><button data-a="ok">Superada</button><button class="rojo" data-a="fallo">Fallada</button></div>`}
    ${r.n < 2 ? `<button class="enlace" data-a="otra">Aquí no se puede hacer: cambiadla</button>` : ''}</section>
    <p style="text-align:center">Al terminar se destapa ${e.premio}.</p>
    ${e.id === 'parada' ? `<p style="text-align:center">Id ya por la ${x.via}. Tenéis hasta el kilómetro ${M.carretera(x.via).km - 20} para resolverla.</p>` : ''}`;
}
const crono = (p, r) => r.fin ? `<div class="crono" id="crono" role="timer"></div>` : `<button class="gris" data-a="crono" data-v="${p.min}">Poner ${p.min} minutos en marcha</button>`;
const castigo = r => r.ok === false ? `<section class="placa"><h3>Prueba fallada: hay castigo</h3><p style="margin-top:8px">${M.tiraCastigo(v(), etapa().id)}</p></section>` : '';
const siguiente = t => `<button class="blanco lleno" data-a="siguiente">${t}</button>`;

function generica() {
  const e = etapa(), r = reg(), x = v();
  if (r.ok === undefined) return pantallaPrueba();
  if (!r.carta) return castigo(r) + pantallaMazo(e);
  const c = M.carta(x, e.id), d = M.destino(x.destino), marron = ['tarde', 'noche', 'manana'].includes(e.id);
  const cama = e.id === 'cama' && fuera(`https://www.booking.com/searchresults.es.html?ss=${encodeURIComponent(d.n + ', España')}&checkin=${VIAJE.sabado}&checkout=${VIAJE.domingo}&group_adults=4&no_rooms=2&group_children=0`, 'Ver camas libres', 'blanco');
  const manda = M.ETAPAS[x.etapa + 1];
  return `${c.fijo ? `<section class="fiesta cae">${D.icono('fuego')}<div><h2>${c.n}</h2><p style="margin-top:8px">${c.d}</p><p style="margin-top:8px"><b>Confirmad hora y sitio en el Ayuntamiento o preguntando en un bar.</b></p></div></section>`
    : `<section class="placa ${marron ? 'marron' : 'azul'} cae"><div class="fila" style="flex-wrap:nowrap;align-items:flex-start;gap:16px"><span class="picto">${D.icono(D.DE_ETAPA[e.id])}</span><h2 style="padding-top:8px">${esc(c.n)}</h2></div>${c.d ? `<p style="margin-top:16px;font-size:19px">${esc(c.d)}</p>` : ''}
      <div class="fila" style="margin-top:18px">${cama || ''}${c.busca ? fuera(google(`${c.busca} ${d.n}`), 'Buscar en el mapa', cama ? 'hueco' : 'blanco') : ''}</div></section>`}
    ${c.premio && r.premio === undefined ? `<section class="placa"><h3>¿Quién ganó la partida?</h3><div class="nombres" style="margin-top:12px">${[0, 1, 2, 3].map(i => `<button data-a="premio" data-v="${i}">${nom(i)}</button>`).join('')}</div></section>` : ''}
    ${e.id === 'noche' ? `<section class="placa">${papelesHTML(2, ['conduce'])}<p class="suave" style="margin-top:6px">Si hay que mover el coche esta noche, conduce y no bebe.</p></section>` : ''}
    ${!c.fijo && x.vetos ? `<button class="hueco lleno" data-a="vetar">Gastar un veto y volver a sacar carta</button>` : ''}
    ${siguiente(manda ? `Hecho. Siguiente: ${manda.n.toLowerCase()}` : 'Hecho')}`;
}
function pantallaMazo(e) {
  const m = M.mazo(v(), e.id);
  if (m.length === 1) return `<section class="placa"><h2>Aquí no hay sorteo</h2><p style="margin:10px 0 18px">Habéis caído en un sitio con plan propio para este momento.</p><button data-a="fija">Destapar</button></section>`;
  return `<section class="pila"><h2 style="text-align:center">Elegid una carta</h2><div class="mazo" id="mazo">${[0, 1, 2].map(i => `<button data-a="carta" data-v="${i}" aria-label="Carta ${i + 1}">${D.concha}</button>`).join('')}</div></section>`;
}

const PANTALLAS = {
  salida() {
    const x = v(), r = reg(), i = r.leidas ?? 0;
    if (i < 4) return `<section class="placa"><h2>${ver.mision ? 'Tu misión secreta' : `Pasadle el móvil a ${nom(i)}`}</h2>
      ${ver.mision ? `<p style="font-size:21px;font-weight:700;margin:16px 0">${SECRETAS.find(s => s.id === x.secretas[i]).d}</p><p class="suave" style="margin-bottom:18px">Tienes hasta el domingo a mediodía. Cumplirla sin que te pillen: 3 puntos. Se destapan todas en la vuelta.</p><button data-a="leida">Memorizada, ocultar</button>`
        : `<p style="margin:12px 0 18px">Cada uno lleva una misión para todo el fin de semana. Solo la puede ver su dueño.</p><button data-a="mision">Soy ${nom(i)}, enséñamela</button>`}</section>`;
    if (!x.via) return `<h2 style="text-align:center">¿Por qué carretera salimos?</h2>${D.glorieta()}
      <div id="dedos" role="button" tabindex="0"><div class="huellas"><i></i><i></i><i></i><i></i></div><p><b>Un dedo de cada uno aquí, los cuatro a la vez.</b><br>Aguantad dos segundos.</p></div>
      <button class="enlace" style="justify-self:center" data-a="girar">No nos caben los dedos: girar con un botón</button>`;
    const c = M.carretera(x.via);
    return `<section class="placa azul cae"><p style="font-size:clamp(70px,22vw,130px);font-weight:900;line-height:1;padding-top:10px">${c.id}</p><h2>Dirección ${c.rumbo}</h2><p style="margin-top:10px">Coged la ${c.id} y no paréis. La primera parada se desbloquea en marcha.</p></section>
      <section class="placa">${papelesHTML(0)}</section>${siguiente('Ya estamos en marcha')}`;
  },
  parada() {
    const r = reg(), c = M.carretera(v().via);
    if (r.ok === undefined) return pantallaPrueba();
    return `${castigo(r)}<section class="entrada placa cae"><h2>${c.parada}</h2><p style="margin-top:10px">Kilómetro ${c.km} de vuestra ruta, más o menos</p></section>
      <section class="placa azul"><div class="fila" style="flex-wrap:nowrap;align-items:flex-start;gap:16px"><span class="picto">${D.icono('cafe')}</span><p>${c.nota}</p></div><div class="fila" style="margin-top:16px">${fuera(ruta('Madrid', c.parada), 'Cómo llegar', 'blanco')}${fuera(google(`cafetería ${c.parada}`), 'Desayunar aquí', 'hueco')}</div></section>${siguiente('Ya estamos sentados')}`;
  },
  destino() {
    const r = reg(), x = v();
    if (r.ok === undefined) return pantallaPrueba();
    if (!r.listo) {
      const d = M.destino(r.id), n = r.vistas;
      return `${castigo(r)}<section class="placa"><h2>¿A dónde vamos?</h2><ul class="pistas" style="margin-top:8px">${d.pistas.slice(0, n).map(p => `<li>${p}</li>`).join('')}</ul>
        <p class="suave" style="margin:8px 0 16px">${n === 1 ? 'Si acertáis ahora: suerte +2 y un veto extra.' : 'Si acertáis ahora: suerte +1.'} Poneos de acuerdo en una respuesta y decidla en voz alta.</p>
        ${ver.abre ? `<p style="font-weight:700;font-size:22px;margin-bottom:12px">Era ${d.n}. ¿Lo habíais dicho?</p><div class="nombres"><button data-a="acierto" data-v="1">Sí</button><button class="gris" data-a="acierto" data-v="0">No</button></div>`
          : `<div class="fila"><button data-a="abre">Tenemos respuesta</button>${n < 3 ? '<button class="gris" data-a="pista">Otra pista</button>' : ''}</div>`}</section>`;
    }
    const d = M.destino(x.destino), c = M.carretera(x.via), nav = M.carta(x, 'navegar', x.r.navegar.carta);
    return `<section class="entrada placa cae"><h2>${d.n}</h2><p style="margin-top:10px">A unos ${d.km} km de Madrid. Os queda ${M.duracion(Math.max(20, d.min - c.min))}, más o menos.</p></section>
      <section class="placa marron"><p style="font-size:20px;font-weight:700">${d.por}</p></section>
      ${d.ev ? `<section class="fiesta">${D.icono('fuego')}<div><h3>${d.ev.n}</h3><p style="margin-top:6px">${d.ev.d}</p></div></section>` : ''}
      <section class="placa azul"><h2>${nav.n}</h2><p style="margin:10px 0 16px">${nav.d}</p>${fuera(ruta(c.parada, d.n + ', España'), 'Abrir la ruta', 'blanco')}</section>
      <section class="placa">${papelesHTML(1, ['conduce', 'copiloto', 'dj'])}<p class="suave" style="margin-top:12px">Antes de arrancar: mirad el tiempo y el estado de la carretera. Si hay nieve o hielo serio, cambiad de destino.</p><button class="enlace" data-a="cortada">Carretera peligrosa o cortada: otro destino, sin gastar veto</button></section>
      ${x.vetos ? '<button class="hueco lleno" data-a="vetadestino">Gastar un veto: otro destino de esta carretera</button>' : ''}${siguiente('Volvemos al coche')}`;
  },
  tarde() {
    const r = reg(), m = M.destino(v().destino).mis;
    if (r.ok !== undefined) return generica();
    return `<section class="placa prueba"><div class="cab">${D.peligro}<div><h2>Misterio local</h2><p class="suave">Preguntad, buscad, andad. Internet es el último recurso.</p></div></div><p style="margin:18px 0;font-size:20px;font-weight:600">${m.q}</p>
      ${ver.abre ? `<p style="margin-bottom:16px"><b>Solución:</b> ${m.a}</p><p style="font-weight:700;margin-bottom:8px">¿Lo teníais?</p><div class="nombres"><button data-a="ok">Sí</button><button class="rojo" data-a="fallo">No</button></div>` : '<button data-a="abre">Ver la solución</button>'}</section><p style="text-align:center">Al terminar se destapa el plan de la tarde.</p>`;
  },
  vuelta() {
    const x = v(), r = reg(); r.mis ??= [0, 1, 2, 3].map(() => ({}));
    if (!r.listo) return `<section class="placa"><h2>Misiones al descubierto</h2><p class="suave" style="margin:8px 0">Cada uno confiesa la suya. El grupo decide.</p>${[0, 1, 2, 3].map(i => `<div class="mision"><b>${nom(i)}</b><p>${SECRETAS.find(s => s.id === x.secretas[i]).d}</p><div class="fila"><label class="tic"><input type="checkbox" id="cum${i}" data-c="hecha" data-v="${i}" ${r.mis[i].hecha ? 'checked' : ''}>Cumplida</label><label class="tic"><input type="checkbox" id="pil${i}" data-c="pillado" data-v="${i}" ${r.mis[i].pillado ? 'checked' : ''}>Le pillaron</label></div></div>`).join('')}<button class="lleno" data-a="veredicto">Dar el veredicto</button></section>`;
    const o = M.clasificacion(x), d = M.destino(x.destino);
    return `<section class="placa cae"><h2>Veredicto</h2><ol class="podio" style="margin-top:12px">${o.map(i => `<li><span>${nom(i)}</span><span>${x.puntos[i]}</span></li>`).join('')}</ol><p style="margin-top:16px">${nom(o[0])} elige la música hasta Madrid. ${nom(o[3])} paga los cafés de la vuelta y organiza el próximo.</p></section>
      <section class="placa azul"><h2>A casa: ${M.duracion(d.min)}</h2><div style="margin:14px 0 16px">${papelesHTML(3, ['conduce', 'copiloto'])}</div><p style="margin-bottom:16px">Si quien conduce ha bebido en la comida, cambio de conductor o café largo y paseo.</p>${fuera(ruta(d.n + ', España', 'Madrid'), 'Ruta de vuelta', 'blanco')}</section>
      <button class="blanco lleno" data-a="resumen">Copiar el resumen para el grupo</button>`;
  },
};

// ——————————————————————————— Organización
function organizacion() {
  if (!orga.abierta) return `<main class="orga"><div class="centro" style="padding:14vh 0"><form class="placa pila" id="puerta"><h1 style="font-size:34px">Organización</h1><p>Aquí se ve lo que puede salir. Si solo vienes a jugar, mejor no mires.</p><label class="campo">Clave<input type="password" id="clave" inputmode="numeric" autocomplete="off"></label><div class="fila"><button>Entrar</button><button type="button" class="gris" data-a="portada">Volver</button></div></form></div></main>`;
  const p = [['ejemplo', 'Ejemplo'], ['probar', 'Probar'], ['ajustes', 'Ajustes'], ['destinos', 'Destinos'], ['pruebas', 'Pruebas']];
  return `<main class="orga"><header class="ancho fila" style="justify-content:space-between"><h1>Organización</h1><span class="fila"><claude-share></claude-share><button class="hueco" data-a="portada">Portada</button></span></header>
    <nav class="ancho" aria-label="Secciones">${p.map(([id, n]) => `<button data-a="pest" data-v="${id}" aria-current="${orga.pest === id}">${n}</button>`).join('')}</nav>
    <div class="hoja"><div class="ancho" id="hoja">${PESTANAS[orga.pest]()}</div></div></main>`;
}
const ganaste = p => p.t === 'duelo' ? `Gana ${nom(p.gana, ajustes)}.` : p.ok ? `Superada: la suerte queda en ${p.ahora}.` : `Fallada: la suerte baja a ${p.ahora}. Castigo: ${p.castigo}`;
const PESTANAS = {
  ejemplo() {
    const s = M.simula(orga.num, ajustes, orga.forzado || null);
    return `<h2>Así podría salir</h2><p class="suave" style="margin:8px 0 20px;max-width:62ch">Un viaje inventado de principio a fin, con el motivo de cada decisión. No gasta ni condiciona nada del viaje real. Con el mismo número y los mismos ajustes, tu amigo ve el mismo ejemplo.</p>
    <div class="mandos"><button data-a="otro">Otro ejemplo</button><label class="campo">Ejemplo número<input type="number" id="num" min="1" max="99999" value="${orga.num}"></label>
    <label class="campo">Destino<select id="forzado"><option value="">Al azar</option>${CARRETERAS.map(c => `<optgroup label="${c.id}">${DESTINOS.filter(d => d.c === c.id).map(d => `<option value="${d.id}" ${orga.forzado === d.id ? 'selected' : ''}>${d.n}</option>`).join('')}</optgroup>`).join('')}</select></label></div>
    <section class="azul cartelon"><span class="via">${s.via.id}</span><h2>${s.d.n}</h2><p>${s.d.km} km, unas ${M.duracion(s.d.min)} desde Madrid. Llegada sobre las ${s.llega}.</p></section>
    <ol class="ruta">${s.pasos.map((p, i) => { const e = M.ETAPAS[i]; return `<li><time>${p.hora}</time><div class="cuerpo"><div class="tit"><span class="que">${D.icono(D.DE_ETAPA[e.id])}${e.n}</span><h3>${p.titulo}</h3></div>
      <div class="pila" style="gap:8px">${p.texto ? `<p>${p.texto}</p>` : ''}${p.papeles ? `<p>Conduce ${nom(p.papeles.conduce, ajustes)}, de copiloto ${nom(p.papeles.copiloto, ajustes)}.</p>` : ''}${p.pistas ? `<p>Pistas: ${p.pistas.map(q => `«${q}»`).join(' ')}</p>` : ''}${p.orden ? `<p>Clasificación: ${p.orden.map(j => `${nom(j, ajustes)} (${s.v.puntos[j]})`).join(', ')}.</p>` : ''}
      ${p.prueba ? `<p><b>Antes, prueba: ${p.prueba.n}.</b> ${p.prueba.d} <span class="suave">${ganaste(p.prueba)}</span></p>` : ''}</div><p class="porque"><b>Por qué:</b> ${p.porque}</p></div></li>`; }).join('')}</ol>`;
  },
  probar() {
    const r = viajes.real;
    return `<div class="pila" style="gap:36px;max-width:680px"><section class="pila"><h2>Jugar en modo prueba</h2><p>El juego completo, tal y como lo veréis el día 16, pero con su propia partida. Puedes saltar etapas y empezar de cero las veces que quieras.</p><div class="fila"><button data-a="probar">Empezar una prueba</button>${viajes.prueba ? '<button class="gris" data-a="seguirprueba">Seguir la que tenía</button>' : ''}</div></section>
    <section class="pila"><h2>El viaje real</h2><p>${r ? `En marcha: etapa ${r.etapa + 1} de ${M.ETAPAS.length}, ${M.ETAPAS[r.etapa].n.toLowerCase()}.` : 'Sin empezar. El sorteo se hace al arrancar, el sábado 16 de enero: ahora mismo no hay nada decidido que se pueda mirar.'}</p>
    ${r ? (ver.borra ? '<p><b>Se pierde todo lo del viaje real y no se puede recuperar.</b></p><div class="fila"><button class="rojo" data-a="borrarsi">Sí, borrar el viaje</button><button class="gris" data-a="borrarno">No</button></div>' : '<div class="fila"><button class="gris" data-a="codigo">Copiar la partida</button><button class="gris" data-a="borrar">Borrar y empezar de cero</button></div>') : ''}</section>
    <section class="pila"><h2>Pasar cosas a otro móvil</h2><p>Los ajustes (nombres, gasto, destinos y pruebas quitadas) tienen que estar en el móvil con el que juguéis. La partida, solo si cambiáis de móvil a mitad de viaje.</p><div><button data-a="copiaajustes">Copiar mis ajustes</button></div><label class="campo">Ajustes o partida que te han pasado<textarea id="pega" spellcheck="false"></textarea></label><div><button class="gris" data-a="pegar">Cargar</button></div></section>
    <p class="suave">${{ si: 'Los ajustes y el viaje se guardan en esta página: los ve cualquiera que la tenga compartida.', lectura: 'Con tu cuenta puedes ver, pero no guardar en la página compartida. Lo que hagas se queda en este móvil.', no: 'Aquí todo se guarda solo en este móvil.' }[A.estado.nube]}</p></div>`;
  },
  ajustes: () => `<div class="pila" style="gap:32px;max-width:680px"><section class="pila"><h2>Los cuatro</h2>${[0, 1, 2, 3].map(i => `<div class="fila" style="flex-wrap:nowrap"><label class="campo" style="flex:1">Amigo ${i + 1}<input type="text" id="nom${i}" maxlength="18" autocomplete="off" value="${esc(ajustes.nombres[i])}"></label><label class="tic" style="padding-top:26px"><input type="checkbox" id="con${i}" ${ajustes.conduce[i] ? 'checked' : ''}>Conduce</label></div>`).join('')}</section>
    <section class="pila"><h2>Bolsillo</h2><label class="campo">Cuánto queréis gastar<select id="gasto">${['Apretado: más bar del pueblo', 'Normal: que decida la suerte', 'Alegre: más chuletón y más parador'].map((t, i) => `<option value="${i}" ${ajustes.gasto === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label><p class="suave">Mueve las probabilidades de comidas y cama. Con cualquier opción puede tocar de todo.</p></section><p class="suave">Se guarda solo. Los cambios valen para el viaje real mientras no haya empezado.</p></div>`,
  destinos() {
    const ps = Object.fromEntries(M.probabilidades(ajustes).flatMap(x => x.destinos).map(d => [d.id, d.p])), max = Math.max(...Object.values(ps));
    return `<h2>Qué puede salir</h2><p class="suave" style="margin:8px 0 24px;max-width:64ch">Las seis carreteras tienen la misma probabilidad. Dentro de cada una, los sitios con fiesta ese fin de semana llevan papeletas extra (en rojo) y los que están a más de tres horas, alguna menos. Desmarca los que ya tengáis muy vistos.</p>
    <div class="tabla">${CARRETERAS.map(c => `<section><h3 style="margin-bottom:8px">${c.id}, desayuno en ${c.parada}</h3>${DESTINOS.filter(d => d.c === c.id).map(d => { const no = ajustes.fuera.includes(d.id), p = ps[d.id] || 0; return `<label class="dest${d.ev ? ' ev' : ''}${no ? ' no' : ''}"><input type="checkbox" id="d-${d.id}" data-c="destino" data-v="${d.id}" ${no ? '' : 'checked'}><span><b>${d.n}</b> <span class="suave peq">${M.duracion(d.min)}${d.ev ? `. ${d.ev.n}` : ''}</span></span><span class="p">${no ? '0' : (p * 100).toFixed(1).replace('.', ',')} %</span><span class="barra"><i style="width:${(p / max) * 100}%"></i></span></label>`; }).join('')}</section>`).join('')}</div>
    <p class="suave" style="margin-top:28px;max-width:64ch">Los tiempos son aproximados, sin tráfico. Las fiestas se basan en la tradición del 16 y 17 de enero y en ediciones anteriores: confirmad programa y horarios con cada Ayuntamiento.</p>`;
  },
  pruebas() {
    const g = [['coche', 'En el coche'], ['bar', 'En el desayuno'], ['llegada', 'Al llegar'], ['atardecer', 'Antes de cenar'], ['mesa', 'En la cena'], ['manana', 'Domingo por la mañana'], ['final', 'Antes de la última comida']];
    return `<h2>Las ${PRUEBAS.length} pruebas</h2><p class="suave" style="margin:8px 0 24px;max-width:64ch">Quita las que no os peguen. Aparte hay un misterio propio en cada destino, que siempre toca el sábado por la tarde.</p><div class="tabla lista">${g.map(([k, n]) => `<section><h3 style="margin-bottom:8px">${n}</h3>${PRUEBAS.filter(p => p.donde === k).map(p => `<label class="tic"><input type="checkbox" id="p-${p.id}" data-c="prueba" data-v="${p.id}" ${ajustes.sinPruebas.includes(p.id) ? '' : 'checked'}><span><b>${p.n}</b> <span class="suave peq">${p.t === 'duelo' ? 'Duelo' : 'Grupo'}${p.min ? `, ${p.min} min` : ''}</span><br>${p.d}</span></label>`).join('')}</section>`).join('')}</div>`;
  },
};

// ——————————————————————————— Pintar
function pinta(arriba = false) {
  if (vista === 'juego' && !v()) vista = 'portada';
  app.innerHTML = { portada, juego, orga: organizacion }[vista]();
  clearInterval(reloj); reloj = null;
  if (vista === 'portada') { cuentaAtras(); reloj = setInterval(cuentaAtras, 1000); }
  if (vista === 'juego') { if ($('#glorieta')) D.ponCoche(90); if ($('#dedos')) escuchaDedos(); if ($('#crono')) { tic(); reloj = setInterval(tic, 500); } }
  if (vista === 'orga') { const n = $('nav'), b = $('nav [aria-current=true]'); if (b) n.scrollLeft = b.offsetLeft - n.offsetLeft - 60; }
  if (arriba) scrollTo(0, 0);
}
function tic() {
  const e = $('#crono'), r = reg(); if (!e) return;
  const s = Math.ceil((r.fin - Date.now()) / 1000);
  if (s <= 0) { e.textContent = 'Tiempo'; e.classList.add('fin'); clearInterval(reloj); if (s > -3) pita(); return; }
  e.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
let audio = null;
function pita() {
  navigator.vibrate?.([300, 120, 300]);
  if (!audio) return;
  [0, .3, .6].forEach(t => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.value = .2; o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .18); });
}
function escuchaDedos() {
  const caja = $('#dedos'), dedos = new Set(); let t0 = null, raf = null;
  const luz = () => caja.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i < dedos.size));
  const llena = t => { if (dedos.size < 4) { t0 = null; caja.style.setProperty('--p', 0); return; } t0 ??= t; const p = Math.min(1, (t - t0) / 2000); caja.style.setProperty('--p', p); if (p >= 1) return gira(); raf = requestAnimationFrame(llena); };
  caja.addEventListener('pointerdown', e => { e.preventDefault(); dedos.add(e.pointerId); luz(); if (dedos.size === 4) { cancelAnimationFrame(raf); raf = requestAnimationFrame(llena); } });
  for (const x of ['pointerup', 'pointercancel', 'pointerleave']) caja.addEventListener(x, e => { dedos.delete(e.pointerId); luz(); });
  caja.addEventListener('contextmenu', e => e.preventDefault());
  caja.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
}
function gira() {
  if (girando) return; girando = true;
  const x = v(), via = M.tiraCarretera(x), m = modo;
  $('#dedos')?.remove(); $('[data-a=girar]')?.remove(); $('#glorieta').scrollIntoView({ block: 'center' });
  D.gira(via, () => { $(`[data-via="${via}"]`)?.classList.add('on'); setTimeout(() => { girando = false; if (viajes[m] !== x) return; x.via = via; previo = null; A.guarda(m === 'real' ? 'viaje' : 'prueba', x, m === 'real'); if (vista === 'juego' && modo === m) pinta(true); }, 700); });
}

// ——————————————————————————— Acciones
function resultado(ok, gana = -1) {
  previo = copia(v()); const r = reg(), e = etapa();
  const p = e.id === 'tarde' ? { t: 'grupo' } : M.prueba(r.pr);
  if (e.id === 'tarde') r.pr = 'misterio';
  r.ok = ok; r.gana = gana; delete r.fin; M.puntua(v(), { ok, t: p.t, gana });
  if (e.id === 'destino') { r.vistas = 1; r.id = M.tiraDestino(v()); }
  ver = {}; guarda(); pinta(true);
}
function avanza() { v().etapa = Math.min(M.ETAPAS.length - 1, v().etapa + 1); previo = null; ver = {}; guarda(); pinta(true); }
function saltar() {
  const x = v(), e = etapa(), r = reg(), az = Math.random;
  if (girando) return;
  if (e.id === 'salida') { r.leidas = 4; x.via ??= M.tiraCarretera(x); }
  else if (e.id === 'vuelta') { if (r.listo) return avisa('Esta es la última etapa'); r.listo = true; }
  else {
    if (r.ok === undefined) { r.pr ??= e.id === 'tarde' ? 'misterio' : M.tiraPrueba(x, e.id); const t = e.id === 'tarde' ? 'grupo' : M.prueba(r.pr).t; r.ok = t === 'duelo' || az() < .7; r.gana = t === 'duelo' ? Math.floor(az() * 4) : -1; M.puntua(x, { ok: r.ok, t, gana: r.gana }); }
    if (e.id === 'destino' && !r.listo) { x.destino = r.id ?? M.tiraDestino(x); r.id = x.destino; r.listo = true; x.r.navegar = { carta: M.tiraNavegar(x) }; }
    if (e.mazo && !r.carta) r.carta = M.tiraCarta(x, e.id, Math.floor(az() * 3));
  }
  avanza();
}
const cambiaAjustes = () => A.guarda('ajustes', ajustes);
async function copiaTexto(t, ok) { try { await navigator.clipboard.writeText(t); avisa(ok); } catch { avisa('Este navegador no deja copiar'); } }

const ACCIONES = {
  portada() { vista = 'portada'; location.hash = ''; }, orga() { vista = 'orga'; modo = 'real'; ver = {}; previo = null; location.hash = 'organizacion'; },
  arrancar() { if (Date.now() < INICIO.getTime()) return; modo = 'real'; viajes.real ??= M.nuevoViaje(semilla(), ajustes); guarda(); vista = 'juego'; },
  jugar() { modo = 'real'; vista = 'juego'; ver = {}; previo = null; }, probar() { modo = 'prueba'; viajes.prueba = M.nuevoViaje(semilla(), ajustes); guarda(); vista = 'juego'; ver = {}; previo = null; }, seguirprueba() { modo = 'prueba'; vista = 'juego'; ver = {}; previo = null; },
  mision() { ver.mision = true; }, leida() { reg().leidas = (reg().leidas ?? 0) + 1; ver = {}; guarda(); },
  recordar() { ver.recuerda = ver.recuerda ? false : true; return 'quieto'; }, soy(i) { ver.recuerda = +i + 1; return 'quieto'; }, ocultar() { ver.recuerda = false; return 'quieto'; },
  girar() { gira(); return 'nada'; },
  crono(m) { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.(); } catch { /* sin sonido */ } reg().fin = Date.now() + m * 60000; guarda(); return 'quieto'; },
  otra() { const r = reg(); r.n += 1; r.pr = M.tiraPrueba(v(), etapa().id, r.n); delete r.fin; guarda(); },
  ok() { resultado(true); return 'nada'; }, fallo() { resultado(false); return 'nada'; }, gana(i) { resultado(true, +i); return 'nada'; },
  premio(i) { v().puntos[+i] += 2; reg().premio = +i; guarda(); return 'quieto'; },
  carta(h, b) { const m = $('#mazo'); if (m.classList.contains('abre')) return 'nada'; m.classList.add('abre'); b.classList.add('on'); const r = reg(), e = etapa(), x = v(); setTimeout(() => { r.carta = M.tiraCarta(x, e.id, +h, r.v ?? 0, r.vetada); previo = null; if (v() === x) { guarda(); if (vista === 'juego') pinta(true); } }, 650); return 'nada'; },
  fija() { reg().carta = M.tiraCarta(v(), etapa().id); previo = null; guarda(); },
  vetar() { const r = reg(); if (!v().vetos || r.premio !== undefined) return avisa('Ya no se puede vetar'), 'nada'; v().vetos -= 1; r.v = (r.v ?? 0) + 1; r.vetada = r.carta; delete r.carta; previo = null; guarda(); },
  abre() { ver.abre = true; return 'quieto'; }, pista() { reg().vistas += 1; guarda(); return 'quieto'; },
  acierto(s) { const r = reg(), x = v(); M.premiaPistas(x, r.vistas, s === '1'); r.listo = true; x.destino = r.id; x.r.navegar = { carta: M.tiraNavegar(x) }; previo = null; ver = {}; guarda(); },
  cortada() { v().vetos += 1; const q = ACCIONES.vetadestino(); if (q === 'nada') v().vetos -= 1; return q; },
  vetadestino() { const x = v(); const ds = M.probabilidades(x.ajustes).find(p => p.id === x.via).destinos.filter(d => d.id !== x.destino); if (!ds.length || !x.vetos) return avisa('No queda otro destino en esta carretera'), 'nada'; x.vetos -= 1; const r = reg(); r.v = (r.v ?? 0) + 1; x.destino = r.id = M.elige(ds, d => d.enVia, M.dado(x.semilla, `veto-destino${r.v}`)).id; guarda(); },
  siguiente() { avanza(); return 'nada'; }, deshacer() { if (previo) { viajes[modo] = previo; previo = null; ver = {}; guarda(); } }, saltar() { saltar(); return 'nada'; },
  veredicto() { const x = v(), r = reg(); r.mis.forEach((m, i) => { if (m.hecha) x.puntos[i] += m.pillado ? 1 : 3; }); r.listo = true; previo = null; guarda(); },
  resumen() { const x = v(), n = i => x.ajustes.nombres[i].trim() || `Amigo ${i + 1}`, l = M.ETAPAS.filter(e => e.mazo && x.r[e.id]?.carta).map(e => `${e.n}: ${M.carta(x, e.id).n}`); copiaTexto([`Madlen: ${x.via}, ${M.destino(x.destino).n}`, ...l, `Clasificación: ${M.clasificacion(x).map(i => `${n(i)} ${x.puntos[i]}`).join(', ')}`].join('\n'), 'Resumen copiado'); return 'nada'; },
  pest(p) { orga.pest = p; ver = {}; return 'quieto'; }, otro() { let n; do n = 1 + Math.floor(Math.random() * 999); while (n === orga.num); orga.num = n; return 'quieto'; },
  borrar() { ver.borra = true; return 'quieto'; }, borrarno() { ver = {}; return 'quieto'; }, borrarsi() { viajes.real = null; A.guarda('viaje', null); ver = {}; avisa('Viaje borrado'); return 'quieto'; },
  codigo() { copiaTexto(A.aCodigo(viajes.real), 'Partida copiada'); return 'nada'; },
  copiaajustes() { const c = A.aCodigo(ajustes); copiaTexto(WEB ? `${location.href.split('#')[0]}#ajustes-${c}` : c, 'Ajustes copiados: pégalos en el otro móvil'); return 'nada'; },
  actualizar(_, b) { b.disabled = true; navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); sinRed.nueva.postMessage('ya'); return 'nada'; },
  instalar() { sinRed.invita?.prompt(); sinRed.invita = null; return 'nada'; },
  pegar() { const q = A.deCodigo($('#pega').value); if (!q) return avisa('Eso no se puede leer. Copiadlo entero.'), 'nada'; if (q.ajustes) { ajustes = q.ajustes; cambiaAjustes(); avisa('Ajustes cargados'); return 'quieto'; } const x = q.viaje; if (viajes.real) return avisa('Ya hay un viaje aquí. Borradlo antes.'), 'nada'; viajes.real = x; A.guarda('viaje', x); avisa('Partida cargada'); return 'quieto'; },
};
app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const q = ACCIONES[b.dataset.a](b.dataset.v, b);
  if (q !== 'nada') pinta(q !== 'quieto');
});
app.addEventListener('submit', e => { e.preventDefault(); if ($('#clave').value.trim() !== CLAVE_ORGA) return avisa('Esa no es la clave'); orga.abierta = true; try { localStorage.setItem('madlen.orga', '1'); } catch { /* da igual */ } pinta(true); });
const vuelveAlFoco = id => document.getElementById(id)?.focus({ preventScroll: true });
app.addEventListener('change', e => {
  const t = e.target, c = t.dataset.c, val = t.dataset.v;
  const alterna = (l, id, dentro) => (dentro ? [...new Set([...l, id])] : l.filter(x => x !== id));
  if (c === 'hecha' || c === 'pillado') { reg().mis[+val][c] = t.checked; guarda(); }
  else if (c === 'destino') { const f = alterna(ajustes.fuera, val, !t.checked); if (f.length === DESTINOS.length) { t.checked = true; return avisa('Dejad al menos un destino'); } ajustes.fuera = f; cambiaAjustes(); pinta(); vuelveAlFoco(t.id); }
  else if (c === 'prueba') { const p = M.prueba(val), s = alterna(ajustes.sinPruebas, val, !t.checked); const min = p.donde === 'coche' ? 2 : 1; if (PRUEBAS.filter(q => q.donde === p.donde && !s.includes(q.id)).length < min) { t.checked = true; return avisa('En ese momento hace falta alguna prueba más'); } ajustes.sinPruebas = s; cambiaAjustes(); }
  else if (t.id === 'forzado') { orga.forzado = t.value; pinta(); vuelveAlFoco(t.id); }
  else if (t.id === 'num') { orga.num = Math.min(99999, Math.max(1, Math.round(+t.value) || 1)); pinta(); }
  else if (t.id === 'gasto') { ajustes.gasto = +t.value; cambiaAjustes(); }
  else if (/^con\d$/.test(t.id)) { const i = +t.id[3]; if (!t.checked && ajustes.conduce.filter(Boolean).length === 1) { t.checked = true; return avisa('Alguien tiene que conducir'); } ajustes.conduce[i] = t.checked; cambiaAjustes(); }
});
app.addEventListener('input', e => { if (/^nom\d$/.test(e.target.id)) { ajustes.nombres[+e.target.id[3]] = e.target.value; clearTimeout(cambiaAjustes.t); cambiaAjustes.t = setTimeout(cambiaAjustes, 400); } });
function ajustesDelEnlace() {
  if (!location.hash.startsWith('#ajustes-')) return false;
  const q = A.deCodigo(location.hash); history.replaceState(null, '', location.pathname);
  if (q?.ajustes) { ajustes = q.ajustes; cambiaAjustes(); }
  setTimeout(avisa, 300, q?.ajustes ? 'Ajustes cargados en este móvil' : 'El enlace de ajustes está incompleto');
  return true;
}
addEventListener('hashchange', () => { if (ajustesDelEnlace()) return pinta(); const o = location.hash === '#organizacion'; if (o !== (vista === 'orga') && !(vista === 'juego' && !o)) { vista = o ? 'orga' : 'portada'; pinta(true); } });

ajustesDelEnlace();
if (location.hash === '#organizacion') vista = 'orga';
else if (viajes.real && viajes.real.etapa < M.ETAPAS.length - 1) vista = 'juego';
pinta();
A.conecta(['ajustes', 'viaje'], k => {
  if (k === 'ajustes') ajustes = A.ajustesSanos(A.lee('ajustes').x); else { viajes.real = A.viajeSano(A.lee('viaje').x); if (modo === 'real') { ver = {}; previo = null; } }
  const escribiendo = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName);
  if (!escribiendo && !girando && !(modo === 'prueba' && vista === 'juego')) pinta();
});
if (WEB) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); sinRed.invita = e; refrescaSinRed(); });
  // «Guardada» solo se dice cuando los archivos están de verdad en el móvil.
  const falla = setTimeout(() => { sinRed.fallo = true; refrescaSinRed(); }, 20000);
  navigator.serviceWorker.register('sw.js').then(reg => {
    const mira = () => { sinRed.nueva = navigator.serviceWorker.controller ? reg.waiting : null; refrescaSinRed(); };
    mira(); reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', mira));
  }).catch(() => {});
  navigator.serviceWorker.ready.then(async () => {
    const cajas = (await caches.keys()).filter(k => k.startsWith('madlen-'));
    for (const k of cajas) if (await (await caches.open(k)).match('index.html')) sinRed.lista = true;
    clearTimeout(falla); sinRed.fallo = !sinRed.lista; refrescaSinRed();
  }).catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
}
