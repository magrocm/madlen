// Ilustraciones en SVG: portada, glorieta, iconos y reverso de las cartas.
import { CARRETERAS } from './datos.js';

const I = {
  coche: '<path d="M5 11l1.6-4.3A2.6 2.6 0 0 1 9 5h6a2.6 2.6 0 0 1 2.4 1.7L19 11a2 2 0 0 1 2 2v4h-2v1.5a1.5 1.5 0 0 1-3 0V17H8v1.5a1.5 1.5 0 0 1-3 0V17H3v-4a2 2 0 0 1 2-2zm2.2 0h9.6l-1.2-3.4a.9.9 0 0 0-.8-.6H9.200a.9.9 0 0 0-.8.6zM7 15.200a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.400zm10 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.400z"/>',
  cafe: '<path d="M4 9h13v1h1.500a3 3 0 0 1 0 6h-1.700A6 6 0 0 1 11 20h-1a6 6 0 0 1-6-6zm13 3v2h1.400a1 1 0 0 0 0-2zM8 3c1.5 1.3-1 2.3.3 4H7C5.7 5.3 8.2 4.5 8 3zm4 0c1.5 1.3-1 2.3.3 4H11c-1.3-1.7 1.2-2.5 1-4z"/>',
  castillo: '<path d="M3 21V9h1.500v2h2V9h2v2h1V5h1.500v1.500h2V5H14.500v6h1V9h2v2h2V9H21v12h-6.500v-4a2.5 2.5 0 0 0-5 0v4z"/>',
  cama: '<path d="M2 6h2v7h16a2 2 0 0 1 2 2v5h-2v-2.500H4V20H2zm4 2h4.500A2.5 2.5 0 0 1 13 10.500V12H6z"/>',
  mesa: '<path d="M6 3h1.300v6H8.500V3h1.300v6.500A2.8 2.8 0 0 1 8.2 12v9H6.600v-9A2.8 2.8 0 0 1 4.7 9.500V3H6zm10 0c2 0 3.3 2.8 3.3 5.7 0 2-.8 3.5-2 4.100V21h-1.700v-8.200c-1.2-.6-2-2.1-2-4.100C13.6 5.8 14.5 3 16 3z"/>',
  senda: '<path d="M13.5 5.500a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.800zM10 9l3-2.300a1.6 1.6 0 0 1 2.3.500L17 10l3 1-.5 1.7-3.8-1.3-1.2-1.8-.9 3.6 2.6 3V22h-1.900v-4.900l-3.1-3.200L10 18l-3.5 4-1.5-1.3 3.3-3.800L9.5 11 7.5 12.500V16H5.800v-4.300z"/>',
  luna: '<path d="M20 14.500A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.500zM17 3l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.700z"/>',
  sol: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1.500h2v3.500h-2zm0 17.500h2v3.500h-2zM1.5 11H5v2H1.500zM19 11h3.500v2H19zM3.9 5.300l1.4-1.4 2.5 2.5-1.4 1.400zM16.2 17.600l1.4-1.4 2.5 2.5-1.4 1.400zM3.9 18.700l2.5-2.5 1.4 1.4-2.5 2.500zM16.2 6.400l2.5-2.5 1.4 1.4-2.5 2.500z"/>',
  vuelta: '<path d="M9 4 3 9.5 9 15v-3.700h6a3.5 3.5 0 0 1 0 7H7V21h8a6.2 6.2 0 0 0 0-12.400H9z"/>',
  fuego: '<path d="M12.5 2c1 3.5 5.5 5.5 5.5 11a6 6 0 0 1-12 .500c0-2.5 1.3-4 2.3-5.2.3 1.5 1 2.3 1.9 2.700C9.7 7.5 10.6 4.5 12.5 2zM12 13.500c-1.3 1.3-2 2.2-2 3.500a2.2 2.2 0 0 0 4.4 0c0-1.4-1.3-2-2.4-3.500z"/>',
  mapa: '<path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.500a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/>',
};
export const DE_ETAPA = { salida: 'coche', parada: 'cafe', destino: 'castillo', cama: 'cama', comida: 'mesa', tarde: 'senda', cena: 'mesa', noche: 'luna', manana: 'sol', final: 'mesa', vuelta: 'vuelta' };
export const icono = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
export const peligro = `<svg class="tri" viewBox="0 0 64 58" aria-hidden="true"><path d="M32 3 61 54H3z" fill="#fff" stroke="#d3202a" stroke-width="6.5" stroke-linejoin="round"/><path d="M29 20h6l-1 17h-4z" fill="#111"/><circle cx="32" cy="43.5" r="3.2" fill="#111"/></svg>`;

export const concha = `<svg viewBox="0 0 84 110" aria-hidden="true"><path d="M33 99C15 86 3 62 6 40c1-9 7-13 13-11 1-11 9-16 16-12 3-6 11-6 14 0 7-4 15 1 16 12 6-2 12 2 13 11 3 22-13 46-31 59q-7 5-14 0z" fill="#f3b562"/><path d="M42 101q3 0 5-2c18-13 34-37 31-59-1-9-7-13-13-11 0 30-8 54-23 72z" fill="#d98f3a"/><g fill="none" stroke="#a8621d" stroke-width="2.4" stroke-linecap="round"><path d="M38 95C28 74 21 52 19 31M40 94C37 70 35 44 35 19M43 94c3-24 6-50 6-75M46 95c10-21 17-43 19-64M36 97C24 84 13 66 9 48M48 97c12-13 23-31 27-49"/></g></svg>`;

export function glorieta(via = null) {
  const C = 200, brazos = CARRETERAS.map(c => {
    const a = (c.ang * Math.PI) / 180, x = r => (C + Math.cos(a) * r).toFixed(1), y = r => (C + Math.sin(a) * r).toFixed(1);
    const on = via === c.id;
    return { calle: `<path d="M${x(80)} ${y(80)}L${x(290)} ${y(290)}" stroke="#4b5057" stroke-width="42"/><path d="M${x(118)} ${y(118)}L${x(290)} ${y(290)}" stroke="#fff" stroke-width="2.5" stroke-dasharray="11 9"/>`,
      placa: `<g class="salida${on ? ' on' : ''}" data-via="${c.id}" transform="translate(${x(160)} ${y(160)})"><rect x="-31" y="-18" width="62" height="36" rx="7" fill="#fff"/><rect x="-28.5" y="-15.5" width="57" height="31" rx="5" fill="#0a4da2"/><text y="8" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${c.id}</text></g>` };
  });
  return `<svg id="glorieta" viewBox="0 0 400 400" role="img" aria-label="Glorieta con seis salidas, de la A-1 a la A-6">
  <rect width="400" height="400" rx="20" fill="#c9a968"/><path d="M0 60c70-30 110 20 190-10S330 20 400 50V20a20 20 0 0 0-20-20H20A20 20 0 0 0 0 20zM0 330c60-30 120 25 200 5s150-20 200 10v35a20 20 0 0 1-20 20H20a20 20 0 0 1-20-20z" fill="#b99653"/>
  ${brazos.map(b => b.calle).join('')}
  <circle cx="200" cy="200" r="104" fill="#4b5057"/><circle cx="200" cy="200" r="101" fill="none" stroke="#fff" stroke-width="2.5"/>
  ${brazos.map((b, i) => { const a = CARRETERAS[i].ang; return `<path transform="rotate(${a} 200 200)" d="M298 181h8v38h-8z" fill="#4b5057"/>`; }).join('')}
  <circle cx="200" cy="200" r="78" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="11 9"/>
  <circle cx="200" cy="200" r="55" fill="#fff"/><circle cx="200" cy="200" r="51" fill="#6f8f3e"/><path d="M149 200a51 51 0 0 0 102 0 60 40 0 0 1-102 0z" fill="#5b7831"/>
  <ellipse cx="204" cy="206" rx="27" ry="27" fill="#0003"/><circle cx="200" cy="200" r="27" fill="#e9e4d8"/><circle cx="200" cy="200" r="22" fill="#4aa3c7"/><path d="M178 200a22 22 0 0 1 44 0 24 18 0 0 0-44 0z" fill="#7cc3dd"/><circle cx="200" cy="200" r="9" fill="#e9e4d8"/><circle cx="200" cy="200" r="4" fill="#4aa3c7"/>
  ${brazos.map(b => b.placa).join('')}
  <g id="bolido"><g transform="scale(1.050)"><rect x="-19" y="-9" width="40" height="22" rx="7" fill="#0003"/><rect x="-20" y="-11" width="40" height="22" rx="7" fill="#d3202a"/><path d="M4-9h5c3 2 3 16 0 18H4z" fill="#1c2733"/><path d="M-14-8h3v16h-3c-2-2-2-14 0-16z" fill="#1c2733"/><rect x="-10" y="-8" width="13" height="16" rx="3" fill="#ec4650"/><path d="M17-9l3 1v4h-3zM17 9l3-1V4h-3z" fill="#ffe9a8"/></g></g></svg>`;
}
export function ponCoche(ang, radio = 78, rumbo = null) {
  const g = document.getElementById('bolido'); if (!g) return;
  const a = (ang * Math.PI) / 180;
  g.setAttribute('transform', `translate(${200 + Math.cos(a) * radio} ${200 + Math.sin(a) * radio}) rotate(${rumbo ?? ang - 90})`);
}
// En España las glorietas se toman en sentido contrario a las agujas del reloj.
export function gira(via, fin) {
  const destino = CARRETERAS.find(c => c.id === via).ang, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ini = 90, vueltas = quieto ? 0 : 4, total = 360 * vueltas + ((((ini - destino) % 360) + 360) % 360), T = quieto ? 1 : 5200, S = quieto ? 1 : 900;
  let t0 = null;
  const paso = t => {
    t0 ??= t; const p = Math.min(1, (t - t0) / T), e = 1 - (1 - p) ** 2.6;
    if (p < 1) { ponCoche(ini - total * e); return requestAnimationFrame(paso); }
    const q = Math.min(1, (t - t0 - T) / S), k = Math.min(1, q * 4);
    ponCoche(destino, 78 + q * q * 190, destino - 90 * (1 - k));
    if (q < 1) return requestAnimationFrame(paso);
    fin();
  };
  requestAnimationFrame(paso);
}

export const portada = `<svg class="escena" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Un coche rojo con cuatro amigos sale de Madrid al amanecer bajo un cartel de autovía que dice Madlen">
<defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a4da2"/><stop offset=".62" stop-color="#5c93cf"/><stop offset="1" stop-color="#ffc9a0"/></linearGradient><linearGradient id="asf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6d73"/><stop offset="1" stop-color="#34373d"/></linearGradient></defs>
<rect width="800" height="520" fill="url(#cielo)"/><circle cx="560" cy="322" r="46" fill="#ffe6bf"/>
<path d="M0 300l70-46 52 26 86-74 60 44 58-30 84 62 70-34 90 52 80-60 76 44 74-22v110H0z" fill="#8fb0d6"/><path d="M122 280l86-74 60 44-22-4-20 16-24-14-26 20-16-8zM326 220l84 62-34-14-18 8-24-26-30-6zM570 240l76 44-30-6-18 10-22-20-26 2z" fill="#fff"/>
<path d="M0 346c90-34 180-20 280-28s180-6 260 2 190-8 260 10v60H0z" fill="#c08a4a"/>
<g fill="#7a4a22"><path d="M96 322v-46h8v7h8v-7h8v7h9v-28h8v7h9v-7h8v7h9v-7h8v28h9v-7h8v7h8v-7h8v46z"/><path d="M204 322v-20l14-9 14 9v20zM232 322v-15l12-8 12 8v15zM66 324v-16l12-8 12 8v16z"/></g><path d="M151 262h6v10h-6zM163 262h6v10h-6zM216 306h5v7h-5z" fill="#ffd98a"/>
<path d="M0 372c120-30 260-22 400-24s280-10 400 20v152H0z" fill="#dcae62"/><path d="M0 420c110-26 200-30 330-34L190 520H0zM800 414c-120-26-220-28-330-28l150 134h180z" fill="#c99548"/>
<path d="M380 350h40l240 170H140z" fill="url(#asf)"/><path d="M380 350h3L166 520h-14zM417 350h3l228 170h-14z" fill="#fff"/><path d="M399 356h2l1 10h-4zM397.5 376h5l1.5 16h-8zM395 406h10l3 26h-16zM391 450h18l5 40h-28z" fill="#fff"/>
<g><path d="M142 104h12v330h-12zM646 104h12v330h-12z" fill="#aab2ba"/><path d="M150 104h4v330h-4zM654 104h4v330h-4z" fill="#7f8993"/><path d="M142 100h516v9H142zM142 134h516v7H142z" fill="#aab2ba"/><path d="M160 109l24 25 24-25 24 25 24-25 24 25 24-25 24 25 24-25 24 25 24-25 24 25 24-25 24 25 24-25 24 25 24-25 24 25 24-25 24 25" fill="none" stroke="#aab2ba" stroke-width="4"/></g>
<g transform="translate(44 17) scale(.89)"><rect x="196" y="68" width="408" height="166" rx="16" fill="#fff"/><rect x="203" y="75" width="394" height="152" rx="11" fill="#0a4da2"/><text x="400" y="166" text-anchor="middle" font-size="92" font-weight="800" fill="#fff" textLength="340" lengthAdjust="spacingAndGlyphs">Madlen</text><text x="226" y="210" font-size="27" font-weight="700" fill="#fff">Destino desconocido</text><path d="M560 184v22h9l-14 16-14-16h9v-22z" fill="#fff"/></g>
<g transform="translate(470 416)"><ellipse cx="2" cy="64" rx="74" ry="9" fill="#0004"/><path d="M-62 60v-30c0-10 6-14 14-16l12-24c3-6 8-8 14-8h46c6 0 11 2 14 8l12 24c8 2 14 6 14 16v30z" fill="#d3202a"/><path d="M30-18c6 0 5 2 8 8l12 24c8 2 14 6 14 16v30H46c8-20 0-60-16-78z" fill="#a8141d"/><path d="M-28-10h58l11 23h-80z" fill="#22303f"/><g fill="#0e1722"><circle cx="-21" cy="2" r="7"/><circle cx="-5" cy="3" r="6.5"/><circle cx="10" cy="3" r="6.5"/><circle cx="25" cy="2" r="7"/><path d="M-31 13a10 9 0 0 1 20 0zM-14 13a9 8 0 0 1 18 0zM1 13a9 8 0 0 1 18 0zM15 13a10 9 0 0 1 20 0z"/></g><path d="M-58 28h20v9h-20zM42 28h20v9H42z" fill="#ffb3a8"/><rect x="-19" y="36" width="42" height="13" rx="2" fill="#fff"/><text x="2" y="46.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#111">4 MDL</text><path d="M-56 58h18v11h-18zM42 58h18v11H42z" fill="#15181c"/></g></svg>`;
