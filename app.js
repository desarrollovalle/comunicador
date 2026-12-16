/* Comunicador gráfico ValleScout — dibuja cada pieza en un canvas a resolución de publicación. */
{
const $ = s => document.querySelector(s);
const C = $('#c'), X = C.getContext('2d');
const FF = '"Futura VS", Jost, "Century Gothic", sans-serif';
const F = (w, s, it) => `${it ? 'italic ' : ''}${w} ${Math.round(s)}px ${FF}`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cl = v => Math.min(1, Math.max(0, v));
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

/* Paleta: Manual de Marca Scouts de Colombia + Manual ValleScout 2025 */
const TH = {
  morado: {n:'Morado institucional', bg:'#4d006e', bg2:'#2e0045', acc:'#ffcd00', sub:'#ffcd00', dk:'#4d006e', hi:'#00afef'},
  cian:   {n:'Cian ValleScout',      bg:'#00a9e8', bg2:'#0062ad', acc:'#ffcd00', sub:'#ffffff', dk:'#0062ad', hi:'#4d006e'},
  azul:   {n:'Azul Nómadas',         bg:'#003087', bg2:'#001a52', acc:'#00afef', sub:'#7fd8ff', dk:'#003087', hi:'#ffcd00'},
  rojo:   {n:'Rojo Rovers',          bg:'#c40f2f', bg2:'#7e0a1f', acc:'#ffcd00', sub:'#ffe27a', dk:'#a50d28', hi:'#ffcd00'},
  verde:  {n:'Verde Scouts',         bg:'#00733d', bg2:'#004225', acc:'#ffcd00', sub:'#b7f08f', dk:'#00733d', hi:'#5cc31c'},
};
const FMT = {historia:[1080,1920,'Historia 9:16 · 1080×1920'], post:[1080,1350,'Post 4:5 · 1080×1350'], cuadrado:[1080,1080,'Cuadrado 1:1 · 1080×1080']};
const FMT_FOTO = {original:'Tamaño original de la foto', horizontal:'Horizontal 5:4 · 1350×1080', vertical:'Vertical 4:5 · 1080×1350', cuadrado:'Cuadrado 1:1 · 1080×1080', historia:'Historia 9:16 · 1080×1920'};
const FMT_FOTO_PX = {horizontal:[1350,1080], vertical:[1080,1350], cuadrado:[1080,1080], historia:[1080,1920]};
const RAMAS = [['','Ninguna'],['cachorros','Cachorros'],['lobatos','Lobatos'],['scouts','Scouts'],['nomadas','Nómadas'],['rovers','Rovers'],['adultos','Adultos en el Movimiento']];

/* Plantillas: [id, etiqueta, tipo, valor inicial, opciones] */
const T = {
  evento: {n:'Evento', title:'Evento o invitación', h:'Invitaciones, encuentros, talleres, salidas y actividades.', foto:true, color:'morado', fields:[
    ['kicker','Etiqueta superior','text','Invitación'],
    ['titulo','Título','text','Encuentro Regional de Dirigentes'],
    ['sub','Subtítulo','text','Un espacio para compartir, aprender y crecer juntos'],
    ['fecha','Fecha','text','Sábado 13 de febrero de 2027'],
    ['hora','Hora','text','8:00 a.m. a 5:00 p.m.'],
    ['lugar','Lugar','text','Auditorio Regional, Cali'],
    ['valor','Valor','text','$45.000 por persona'],
    ['dirigido','Dirigido a','text','Jefes de Grupo, dirigentes y equipo regional'],
    ['cta','Inscripciones o enlace','text','Inscríbete en www.vallescout.org.co'],
  ]},
  convocatoria: {n:'Convocatoria', title:'Convocatoria', h:'Búsqueda de voluntarios, comisiones, cargos y postulaciones.', foto:true, color:'cian', fields:[
    ['kicker','Etiqueta superior','text','Convocatoria abierta'],
    ['titulo','Título','text','Comisión Regional de Comunicaciones'],
    ['desc','Descripción','area','Buscamos voluntarios con ganas de contar las historias de la región.'],
    ['req','Requisitos (uno por línea)','area','Inscripción vigente en la ASC\nConocimientos en diseño, fotografía o redes sociales\nDisponibilidad de 4 horas semanales'],
    ['ab','Fecha de apertura','text','Lunes 11 de enero de 2027'],
    ['ci','Fecha de cierre','text','Viernes 29 de enero de 2027'],
    ['cta','Cómo postularse','text','Postúlate en www.vallescout.org.co'],
  ]},
  mensaje: {n:'Mensaje', title:'Mensaje o fecha especial', h:'Celebraciones, fechas conmemorativas, saludos y frases.', foto:true, color:'morado', fields:[
    ['top','Texto superior','text','Hoy 24 de diciembre'],
    ['frase','Frase principal','text','Feliz Navidad'],
    ['linea','Segunda línea','text','Familia scout del Valle'],
    ['texto','Texto de apoyo','area','Que esta temporada nos encuentre unidos, sirviendo y listos para la vida.'],
    ['over','Intensidad del color sobre la foto','range',0.62,[0.2,0.92,0.01]],
  ]},
  comunicado: {n:'Comunicado', title:'Comunicado', h:'Comunicados oficiales, avisos institucionales y mensajes de condolencia.', foto:false, color:'morado', rama:false, fields:[
    ['tono','Tono','select','institucional',[['institucional','Institucional (con color)'],['duelo','Sobrio / condolencias (grises)']]],
    ['encabezado','Encabezado','text','Asociación Scouts de Colombia · Región Valle del Cauca'],
    ['titulo','Título','text','Comunicado'],
    ['cuerpo','Texto','area','La Jefatura Regional informa a todos los grupos, dirigentes y familias que la oficina regional permanecerá cerrada del 21 de diciembre de 2026 al 8 de enero de 2027 por vacaciones colectivas.\n\nCualquier inquietud urgente puede enviarse al correo oficial de la región. Agradecemos su comprensión y les deseamos unas felices fiestas.'],
    ['cierre','Despedida','text','Siempre listos para servir.'],
    ['firma','Firma','text','Jefatura Regional ValleScout'],
  ]},
  fotos: {n:'Fotos con logos', title:'Fotos con logos', h:'Pon la tira de logos oficial a tus fotos, una o muchas a la vez.'},
};

/* Estado */
const KEY = 'vs-comunicador-v1';
const S = {t:'evento', v:{}, ph:{}, fotos:[], sel:0};
for (const t in T) {
  S.ph[t] = {img:null, z:1, x:.5, y:.5};
  if (t === 'fotos') { S.v.fotos = {formato:'original', estilo:'pildora', tam:0.66, pos:'centro'}; continue; }
  S.v[t] = {formato:'historia', color:T[t].color, rama:'', deco:true};
  for (const f of T[t].fields) S.v[t][f[0]] = f[3];
}
try {
  const d = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (d.t && T[d.t]) S.t = d.t;
  for (const t in d.v || {}) if (S.v[t]) Object.assign(S.v[t], d.v[t]);
} catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({t:S.t, v:S.v})); } catch (e) {} };

/* Imágenes de marca */
const IMG = {};
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

/* ---------- utilidades de dibujo ---------- */
function rr(x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
function wrap(t, w) {
  const out = [];
  for (const p of String(t).split('\n')) {
    const ws = p.split(/\s+/).filter(Boolean);
    if (!ws.length) { out.push(''); continue; }
    let l = ws[0];
    for (const x of ws.slice(1)) { const tt = l + ' ' + x; if (X.measureText(tt).width <= w) l = tt; else { out.push(l); l = x; } }
    out.push(l);
  }
  return out;
}
function cover(img, ph, x, y, w, h) {
  const k = Math.max(w / img.width, h / img.height) * (ph.z || 1);
  const dw = img.width * k, dh = img.height * k, ox = dw - w, oy = dh - h;
  X.drawImage(img, x - ox * ph.x, y - oy * ph.y, dw, dh);
  return {ox, oy};
}
function bgFill(W, H, th) { const g = X.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, th.bg); g.addColorStop(1, th.bg2); X.fillStyle = g; X.fillRect(0, 0, W, H); }

/* Formas orgánicas del manual nacional (elementos secundarios) */
const SH = {
  destello(x, y, r) { X.beginPath(); X.moveTo(x, y - r); X.quadraticCurveTo(x, y, x + r, y); X.quadraticCurveTo(x, y, x, y + r); X.quadraticCurveTo(x, y, x - r, y); X.quadraticCurveTo(x, y, x, y - r); X.fill(); },
  espiral(x, y, r) { X.lineWidth = r * .17; X.lineCap = 'round'; X.beginPath(); for (let a = 0; a < 6 * Math.PI; a += .15) { const q = r * a / (6 * Math.PI); X.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } X.stroke(); },
  arcoiris(x, y, r) { X.lineWidth = r * .16; X.lineCap = 'round'; for (const k of [1, .7, .4]) { X.beginPath(); X.arc(x, y + r * .4, r * k, Math.PI, 2 * Math.PI); X.stroke(); } },
  dona(x, y, r) { X.beginPath(); X.arc(x, y, r, 0, 7); X.arc(x, y, r * .34, 0, 7, true); X.fill('evenodd'); },
  zigzag(x, y, r) { X.lineWidth = r * .2; X.lineCap = X.lineJoin = 'round'; X.beginPath(); for (let i = 0; i <= 6; i++) X.lineTo(x - r + i * r / 3, y + (i % 2 ? -r * .4 : r * .4)); X.stroke(); },
  media(x, y, r) { X.beginPath(); X.arc(x, y - r * .3, r, 0, Math.PI); X.fill(); },
};
const DECO = [[.07,.06,'espiral'],[.5,.035,'zigzag'],[.93,.1,'destello'],[.12,.3,'dona'],[.9,.36,'arcoiris'],[.06,.55,'destello'],[.94,.6,'espiral'],[.1,.78,'arcoiris'],[.88,.83,'dona'],[.5,.5,'media']];
function deco(W, H, a = .09) {
  X.save(); X.fillStyle = X.strokeStyle = `rgba(255,255,255,${a})`;
  const r = W * .055;
  for (const [fx, fy, k] of DECO) SH[k](fx * W, fy * H, r);
  X.restore();
}

/* Píldora blanca con la tira de logos (orden fijo: Scouts de Colombia · Unidos Somos Más · ValleScout) */
function pillLogos(x, y, pw, ph, o = {}) {
  X.save(); X.shadowColor = 'rgba(0,0,0,.2)'; X.shadowBlur = ph * .25; X.shadowOffsetY = ph * .05;
  X.fillStyle = '#fff'; rr(x, y, pw, ph, ph / 2); X.fill(); X.restore();
  if (o.stroke) { X.strokeStyle = o.stroke; X.lineWidth = 2; rr(x, y, pw, ph, ph / 2); X.stroke(); }
  const L = IMG.tira; if (!L) return;
  const ar = L.width / L.height; let lh = ph * .64, lw = lh * ar;
  if (lw > pw - ph * .9) { lw = pw - ph * .9; lh = lw / ar; }
  X.drawImage(L, x + (pw - lw) / 2, y + (ph - lh) / 2, lw, lh);
}
function footer(W, H, o = {}) {
  const ph = Math.round(W * .1), pw = Math.round(W * .84), uh = W * .045;
  const y = H - W * .03 - uh - ph;
  pillLogos((W - pw) / 2, y, pw, ph, o);
  X.fillStyle = o.url || 'rgba(255,255,255,.92)'; X.font = F(500, W * .03); X.textAlign = 'center'; X.textBaseline = 'alphabetic';
  X.fillText('www.vallescout.org.co', W / 2, y + ph + uh * .85);
  return y;
}
function rama(v, W, M) {
  const im = v.rama && IMG['r_' + v.rama]; if (!im) return 0;
  const w = W * .16, h = w * im.height / im.width;
  X.save(); X.shadowColor = 'rgba(0,0,0,.25)'; X.shadowBlur = 18; X.drawImage(im, W - M - w, M * .7, w, h); X.restore();
  return M * .7 + h;
}

/* ---------- bloques que se acomodan solos ---------- */
const B = {
  text: (txt, o) => txt && ((s, w) => {
    const fs = o.size * s, lh = o.lh || 1.15; X.font = F(o.w8 || 400, fs, o.it);
    const t = o.upper ? txt.toUpperCase() : txt; const L = wrap(t, w);
    const over = L.some(l => X.measureText(l).width > w + 1);
    return {h: over ? 1e9 : L.length * fs * lh, d: (x, y) => {
      X.font = F(o.w8 || 400, fs, o.it); X.fillStyle = o.color; X.textAlign = o.align || 'left'; X.textBaseline = 'alphabetic';
      const ax = o.align === 'center' ? x + w / 2 : x;
      L.forEach((l, i) => X.fillText(l, ax, y + i * fs * lh + fs * (lh - 1) / 2 + fs * .8));
    }};
  }),
  pill: (txt, o) => txt && ((s, w) => {
    let fs = (o.size || 30) * s; const w8 = o.w8 || 800, t = o.upper === false ? txt : txt.toUpperCase();
    X.font = F(w8, fs); let tw = X.measureText(t).width; const pad = fs * .95;
    if (tw + 2 * pad > w) { fs *= (w - 2 * pad) / tw; X.font = F(w8, fs); tw = X.measureText(t).width; }
    const h = fs * 1.95, pw = tw + 2 * pad;
    return {h, d: (x, y) => {
      const px = o.align === 'center' ? x + (w - pw) / 2 : x;
      X.fillStyle = o.bg; rr(px, y, pw, h, h / 2); X.fill();
      X.font = F(w8, fs); X.fillStyle = o.color; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(t, px + pw / 2, y + h / 2 + fs * .05);
    }};
  }),
  card: (rows, th) => { rows = rows.filter(r => r[1]); if (!rows.length) return null; return (s, w) => {
    const p = 34 * s, lf = 22 * s, vf = 33 * s, vl = 1.16, g = 22 * s;
    X.font = F(800, lf); const lw = Math.max(...rows.map(r => X.measureText(r[0].toUpperCase()).width)) + 26 * s;
    X.font = F(800, vf);
    const R = rows.map(r => { const L = wrap(r[1], w - 2 * p - lw); return {l:r[0].toUpperCase(), L, h:L.length * vf * vl}; });
    const h = 2 * p + R.reduce((a, r) => a + r.h, 0) + g * (R.length - 1);
    return {h, d: (x, y) => {
      X.fillStyle = '#fff'; rr(x, y, w, h, 30 * s); X.fill();
      let yy = y + p; X.textAlign = 'left'; X.textBaseline = 'alphabetic';
      R.forEach((r, i) => {
        if (i) { X.strokeStyle = '#ece8f1'; X.lineWidth = 2; X.beginPath(); X.moveTo(x + p, yy - g / 2); X.lineTo(x + w - p, yy - g / 2); X.stroke(); }
        X.font = F(800, lf); X.fillStyle = th.dk; X.fillText(r.l, x + p, yy + vf * .8);
        X.font = F(800, vf); X.fillStyle = '#1f1830'; r.L.forEach((l, j) => X.fillText(l, x + p + lw, yy + vf * .8 + j * vf * vl));
        yy += r.h + g;
      });
    }};
  }; },
  list: (title, items, th) => { items = String(items || '').split('\n').map(x => x.trim()).filter(Boolean); if (!items.length) return null; return (s, w) => {
    const p = 34 * s, tf = 26 * s, f = 31 * s, lh = 1.22, g = 14 * s, ind = 40 * s;
    X.font = F(500, f); const R = items.map(t => wrap(t, w - 2 * p - ind));
    const h = 2 * p + tf * 1.7 + R.reduce((a, L) => a + L.length * f * lh, 0) + g * (R.length - 1);
    return {h, d: (x, y) => {
      X.fillStyle = '#fff'; rr(x, y, w, h, 30 * s); X.fill();
      X.textAlign = 'left'; X.textBaseline = 'alphabetic';
      X.font = F(900, tf); X.fillStyle = th.dk; X.fillText(title.toUpperCase(), x + p, y + p + tf * .8);
      let yy = y + p + tf * 1.7;
      R.forEach(L => {
        X.fillStyle = th.dk; X.beginPath(); X.arc(x + p + 11 * s, yy + f * .5, 10 * s, 0, 7); X.fill();
        X.font = F(500, f); X.fillStyle = '#1f1830'; L.forEach((l, j) => X.fillText(l, x + p + ind, yy + f * .82 + j * f * lh));
        yy += L.length * f * lh + g;
      });
    }};
  }; },
  dates: (pairs, th) => { pairs = pairs.filter(q => q[1]); if (!pairs.length) return null; return (s, w) => {
    const gp = 18 * s, bw = (w - gp * (pairs.length - 1)) / pairs.length, p = 26 * s, lf = 22 * s, vf = 31 * s;
    X.font = F(800, vf); const R = pairs.map(q => wrap(q[1], bw - 2 * p));
    const h = 2 * p + lf * 1.5 + Math.max(...R.map(L => L.length)) * vf * 1.15;
    return {h, d: (x, y) => pairs.forEach((q, i) => {
      const bx = x + i * (bw + gp);
      X.fillStyle = i ? '#fff' : th.acc; rr(bx, y, bw, h, 26 * s); X.fill();
      X.textAlign = 'left'; X.textBaseline = 'alphabetic';
      X.font = F(800, lf); X.fillStyle = th.dk; X.fillText(q[0].toUpperCase(), bx + p, y + p + lf * .8);
      X.font = F(800, vf); X.fillStyle = '#1f1830'; R[i].forEach((l, j) => X.fillText(l, bx + p, y + p + lf * 1.5 + vf * .82 + j * vf * 1.15));
    })};
  }; },
  circle: (ph, D, th) => ph.img && ((s) => { const d = D * s; return {h: d + 40 * s, d: (x, y, w) => {
    const r = d / 2, cx = x + w / 2, cy = y + 20 * s + r;
    X.fillStyle = '#fff'; X.beginPath(); X.arc(cx, cy, r + 14 * s, 0, 7); X.fill();
    X.save(); X.beginPath(); X.arc(cx, cy, r, 0, 7); X.clip(); slot = {ph, ...cover(ph.img, ph, cx - r, cy - r, d, d)}; X.restore();
    X.strokeStyle = th.acc; X.lineWidth = 14 * s; X.lineCap = 'round'; X.beginPath(); X.arc(cx, cy, r + 36 * s, Math.PI * .1, Math.PI * .7); X.stroke();
  }}; }),
};
/* Busca la escala que hace caber todo entre y0 y y1 */
function flow(blocks, x, w, y0, y1, bias = .5) {
  blocks = blocks.filter(Boolean);
  let s = 1.5, items = [], tot = 0;
  for (; s > .38; s -= .02) {
    items = blocks.map(b => b(s, w)); tot = items.reduce((a, b) => a + b.h, 0) + 30 * s * (items.length - 1);
    if (tot <= y1 - y0) break;
  }
  let y = y0 + Math.max(0, y1 - y0 - tot) * bias;
  for (const it of items) { it.d(x, y, w); y += it.h + 30 * s; }
}

/* ---------- plantillas ---------- */
let slot = null;
const R = {};
function wave(W, h) { X.beginPath(); X.moveTo(0, 0); X.lineTo(W, 0); X.lineTo(W, h - 70); X.bezierCurveTo(W * .68, h + 40, W * .36, h - 110, 0, h - 20); X.closePath(); }

R.evento = (v, W, H, th) => {
  const M = W * .075, ph = S.ph.evento; let top = M;
  bgFill(W, H, th); if (v.deco) deco(W, H);
  if (ph.img) {
    const fh = H * {historia:.4, post:.36, cuadrado:.33}[v.formato];
    X.fillStyle = th.hi; wave(W, fh + 22); X.fill();
    X.save(); wave(W, fh); X.clip(); slot = {ph, ...cover(ph.img, ph, 0, 0, W, fh + 40)};
    const g = X.createLinearGradient(0, fh * .5, 0, fh); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, hexA(th.bg2, .45)); X.fillStyle = g; X.fillRect(0, 0, W, fh + 40);
    X.restore(); top = fh + M * .5;
  }
  const rb = rama(v, W, M); if (!ph.img && rb) top = rb + M * .4;
  const fy = footer(W, H);
  flow([
    B.pill(v.kicker, {bg:th.acc, color:th.bg2, size:28}),
    B.text(v.titulo, {size:104, w8:900, upper:true, color:'#fff', lh:1.02}),
    B.text(v.sub, {size:42, w8:500, color:th.sub, lh:1.15}),
    B.card([['Fecha', v.fecha], ['Hora', v.hora], ['Lugar', v.lugar], ['Valor', v.valor], ['Dirigido a', v.dirigido]], th),
    B.pill(v.cta, {bg:th.acc, color:th.bg2, size:30, upper:false, w8:800}),
  ], M, W - 2 * M, top, fy - M * .5, .4);
};
R.convocatoria = (v, W, H, th) => {
  const M = W * .075, ph = S.ph.convocatoria;
  bgFill(W, H, th); if (v.deco) deco(W, H);
  const rb = rama(v, W, M), fy = footer(W, H);
  flow([
    B.circle(ph, W * {historia:.5, post:.36, cuadrado:.3}[v.formato], th),
    B.pill(v.kicker, {bg:th.acc, color:th.bg2, size:28}),
    B.text(v.titulo, {size:96, w8:900, upper:true, color:'#fff', lh:1.02}),
    B.text(v.desc, {size:36, w8:400, color:'#fff', lh:1.3}),
    B.list('Requisitos', v.req, th),
    B.dates([['Apertura', v.ab], ['Cierre', v.ci]], th),
    B.pill(v.cta, {bg:th.acc, color:th.bg2, size:30, upper:false}),
  ], M, W - 2 * M, Math.max(M, ph.img ? M : rb + M * .3), fy - M * .5, .4);
};
R.mensaje = (v, W, H, th) => {
  const M = W * .08, ph = S.ph.mensaje;
  if (ph.img) {
    slot = {ph, ...cover(ph.img, ph, 0, 0, W, H)};
    X.fillStyle = hexA(th.bg, +v.over); X.fillRect(0, 0, W, H);
    const g = X.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, hexA(th.bg2, .6)); X.fillStyle = g; X.fillRect(0, 0, W, H);
  } else { bgFill(W, H, th); if (v.deco) deco(W, H); }
  const rb = rama(v, W, M), fy = footer(W, H);
  flow([
    B.pill(v.top, {bg:th.acc, color:th.bg2, size:30, align:'center'}),
    B.text(v.frase, {size:150, w8:900, upper:true, color:'#fff', lh:1, align:'center'}),
    B.text(v.linea, {size:56, w8:800, color:th.sub, lh:1.1, align:'center'}),
    B.text(v.texto, {size:36, w8:400, color:'#fff', lh:1.32, align:'center'}),
  ], M, W - 2 * M, Math.max(M, rb + M * .3), fy - M * .5, .5);
};
R.comunicado = (v, W, H, th) => {
  const M = W * .09, duelo = v.tono === 'duelo', ink = duelo ? '#4a4855' : th.dk;
  X.fillStyle = '#fff'; X.fillRect(0, 0, W, H);
  if (duelo) {
    X.fillStyle = 'rgba(110,108,125,.07)';
    for (const [x, y, r] of [[0, 0, .34], [W, H * .78, .4], [W * .95, H * .05, .12], [W * .05, H * .7, .08]]) { X.beginPath(); X.arc(x, y, W * r, 0, 7); X.fill(); }
    X.strokeStyle = '#dcd9e2'; X.lineWidth = 3; rr(M * .45, M * .45, W - M * .9, H - M * .9, 34); X.stroke();
  } else {
    const tri = (pts, c) => { X.fillStyle = c; X.beginPath(); pts.forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b)); X.fill(); };
    tri([[W * .55, 0], [W, 0], [W, H * .1]], th.dk);
    tri([[W * .8, 0], [W, 0], [W, H * .17]], hexA(th.dk, .6));
    tri([[0, H * .78], [0, H], [W * .14, H]], th.dk);
    tri([[0, H * .7], [0, H * .9], [W * .05, H]], hexA(th.dk, .45));
  }
  const fy = footer(W, H, {stroke:'#e6e2ec', url:duelo ? '#77738a' : th.dk});
  flow([
    B.text(v.encabezado, {size:28, w8:700, color:ink, align:'center', lh:1.25}),
    B.text(v.titulo, {size:78, w8:900, upper:true, color:ink, align:'center', lh:1.04}),
    (s, w) => ({h: 6 * s, d: (x, y) => { X.fillStyle = duelo ? '#c9c6d1' : th.acc; rr(x + w / 2 - 60 * s, y, 120 * s, 6 * s, 3 * s); X.fill(); }}),
    B.text(v.cuerpo, {size:33, w8:400, color:'#2b2836', lh:1.42}),
    B.text(v.cierre, {size:33, w8:700, color:ink, lh:1.3}),
    B.text(v.firma, {size:29, w8:500, color:'#6d6880', lh:1.3}),
  ], M, W - 2 * M, M * 1.5, fy - M * .6, .3);
};

/* Fotos con la tira de logos */
function renderFotos() {
  const v = S.v.fotos, f = S.fotos[S.sel];
  if (!f) {
    size(1080, 1080); X.fillStyle = '#efeaf4'; X.fillRect(0, 0, 1080, 1080);
    X.fillStyle = '#4d006e'; X.font = F(900, 54); X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillText('Sube tus fotos', 540, 500);
    X.font = F(400, 32); X.fillStyle = '#655d74'; X.fillText('Les ponemos la tira de logos oficial', 540, 560);
    pillLogos(540 - 340, 880, 680, 90); slot = null; return;
  }
  let W, H;
  if (v.formato === 'original') { const k = Math.min(1, 2400 / Math.max(f.img.width, f.img.height)); W = Math.round(f.img.width * k); H = Math.round(f.img.height * k); }
  else [W, H] = FMT_FOTO_PX[v.formato];
  size(W, H);
  slot = {ph:f, ...cover(f.img, f, 0, 0, W, H)};
  const base = Math.min(W, H * 1.25), pw = base * v.tam, ph = pw * .125, m = Math.min(W, H) * .035;
  const x = v.pos === 'derecha' ? W - pw - m : (W - pw) / 2, y = H - ph - m;
  if (v.estilo === 'blanco' && IMG.tiraB) {
    const L = IMG.tiraB, lw = pw * .92, lh = lw * L.height / L.width;
    X.save(); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = ph * .3; X.drawImage(L, x + (pw - lw) / 2, y + ph - lh, lw, lh); X.restore();
  } else pillLogos(x, y, pw, ph);
}

/* ---------- interfaz ---------- */
function size(W, H) { if (C.width !== W) C.width = W; if (C.height !== H) C.height = H; }
function render() {
  slot = null;
  const t = S.t;
  if (t === 'fotos') renderFotos();
  else { const v = S.v[t], [W, H] = FMT[v.formato] || FMT.historia; size(W, H); R[t](v, W, H, TH[v.color] || TH.morado); }
  C.classList.toggle('foto', !!slot);
  $('#meta').textContent =`${C.width} × ${C.height} px` + (slot ? ' · arrastra la foto en la vista previa para encuadrarla' : '');
}
let q = 0; const schedule = () => { if (!q) q = requestAnimationFrame(() => { q = 0; render(); }); };

const opt = (list, cur) => list.map(([k, n]) => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(n)}</option>`).join('');
function fieldHTML(t, [id, lab, type, , o]) {
  const k = `${t}-${id}`, v = S.v[t][id];
  if (type === 'area') return `<label for="${k}">${esc(lab)}<textarea id="${k}" data-k="${id}">${esc(v)}</textarea></label>`;
  if (type === 'select') return `<label for="${k}">${esc(lab)}<select id="${k}" data-k="${id}">${opt(o, v)}</select></label>`;
  if (type === 'range') return `<label for="${k}">${esc(lab)}<input type="range" id="${k}" data-k="${id}" min="${o[0]}" max="${o[1]}" step="${o[2]}" value="${esc(v)}"></label>`;
  return `<label for="${k}">${esc(lab)}<input type="text" id="${k}" data-k="${id}" value="${esc(v)}"></label>`;
}
function photoHTML(t) {
  const p = S.ph[t];
  return `<fieldset><legend>Foto</legend>
    <div class="file"><label class="btn" for="${t}-file">${p.img ? 'Cambiar foto' : 'Subir foto'}</label><input type="file" id="${t}-file" accept="image/*">
    ${p.img ? `<button type="button" class="btn alt" data-act="quitar">Quitar foto</button>` : ''}</div>
    ${p.img ? `<label for="${t}-zoom">Zoom<input type="range" id="${t}-zoom" data-ph="z" min="1" max="3" step="0.01" value="${p.z}"></label>` : `<p class="hint">Opcional. Usa fotos reales de la región, con buena luz y gente en acción.</p>`}
  </fieldset>`;
}
function buildForm() {
  const t = S.t, d = T[t], fm = $('#form');
  if (t === 'fotos') {
    const v = S.v.fotos, f = S.fotos[S.sel];
    fm.innerHTML = `<h2>${d.title}</h2><p class="hint">${d.h}</p>
    <fieldset><legend>Fotos</legend>
      <div class="file"><label class="btn" for="fotos-file">Subir fotos</label><input type="file" id="fotos-file" accept="image/*" multiple>
      ${S.fotos.length ? `<button type="button" class="btn alt" data-act="vaciar">Quitar todas</button>` : ''}</div>
      <div id="thumbs">${S.fotos.map((p, i) => `<button type="button" data-sel="${i}" aria-pressed="${i === S.sel}" aria-label="Foto ${i + 1}"><img src="${p.url}" alt=""><span class="x" data-del="${i}" aria-label="Quitar">×</span></button>`).join('')}</div>
      ${f ? `<label for="fotos-zoom">Zoom de la foto seleccionada<input type="range" id="fotos-zoom" data-ph="z" min="1" max="3" step="0.01" value="${f.z}"></label>` : ''}
    </fieldset>
    <fieldset><legend>Diseño</legend>
      <label for="fotos-formato">Formato<select id="fotos-formato" data-k="formato">${opt(Object.entries(FMT_FOTO), v.formato)}</select></label>
      <label for="fotos-estilo">Estilo de los logos<select id="fotos-estilo" data-k="estilo">${opt([['pildora','Píldora blanca (como en las publicaciones)'],['blanco','Logos en blanco, sin píldora']], v.estilo)}</select></label>
      <label for="fotos-tam">Tamaño de los logos<input type="range" id="fotos-tam" data-k="tam" min="0.4" max="0.92" step="0.01" value="${v.tam}"></label>
      <label for="fotos-pos">Posición<select id="fotos-pos" data-k="pos">${opt([['centro','Abajo al centro'],['derecha','Abajo a la derecha']], v.pos)}</select></label>
    </fieldset>
    <button type="button" class="btn big" data-act="dl1"${f ? '' : ' disabled'}>Descargar esta foto (JPG)</button>
    ${S.fotos.length > 1 ? `<button type="button" class="btn alt" data-act="dlall">Descargar las ${S.fotos.length} fotos</button>` : ''}`;
    return;
  }
  const v = S.v[t];
  fm.innerHTML = `<h2>${d.title}</h2><p class="hint">${d.h}</p>
  <fieldset><legend>Diseño</legend>
    <label for="${t}-formato">Formato<select id="${t}-formato" data-k="formato">${opt(Object.entries(FMT).map(([k, a]) => [k, a[2]]), v.formato)}</select></label>
    <div><span style="font-size:14px;color:var(--mute);font-weight:500">Color</span>
    <div class="swatches" role="group" aria-label="Color">${Object.entries(TH).map(([k, th]) => `<button type="button" data-color="${k}" title="${th.n}" aria-label="${th.n}" aria-pressed="${v.color === k}" style="background:${th.bg}"></button>`).join('')}</div></div>
    ${d.rama === false ? '' : `<label for="${t}-rama">Logo de rama<select id="${t}-rama" data-k="rama">${opt(RAMAS, v.rama)}</select></label>
    <label class="check" for="${t}-deco"><input type="checkbox" id="${t}-deco" data-k="deco"${v.deco ? ' checked' : ''}>Formas decorativas del manual</label>`}
  </fieldset>
  ${d.foto ? photoHTML(t) : ''}
  <fieldset><legend>Textos</legend>
    <p class="hint" style="margin:0">Los textos iniciales son de ejemplo: reemplázalos. Deja un campo vacío para ocultarlo.</p>
    ${d.fields.map(f => fieldHTML(t, f)).join('')}
  </fieldset>
  <button type="button" class="btn big" data-act="dl">Descargar imagen (PNG)</button>
  <button type="button" class="btn alt" data-act="reset">Restaurar textos de ejemplo</button>`;
}
function buildTabs() {
  $('#tabs').innerHTML = Object.entries(T).map(([k, d]) => `<button type="button" data-tab="${k}" aria-pressed="${k === S.t}">${d.n}</button>`).join('');
}

function toast(m) { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }
const slug = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
function save(name, type = 'image/png', qq) {
  return new Promise(res => C.toBlob(b => {
    if (!b) { toast('No se pudo generar la imagen'); return res(); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); res(); }, 500);
  }, type, qq));
}
function readImg(file) { return new Promise(r => { const url = URL.createObjectURL(file); const i = new Image(); i.onload = () => r({img:i, url, name:file.name}); i.onerror = () => { toast(`No se pudo abrir ${file.name}`); r(null); }; i.src = url; }); }

const fm = $('#form');
fm.addEventListener('submit', e => e.preventDefault());
fm.addEventListener('input', e => {
  const el = e.target;
  if (el.type === 'file') return;
  if (el.dataset.ph) { const p = S.t === 'fotos' ? S.fotos[S.sel] : S.ph[S.t]; if (p) p.z = +el.value; schedule(); return; }
  const k = el.dataset.k; if (!k) return;
  S.v[S.t][k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
  persist(); schedule();
});
fm.addEventListener('change', async e => {
  const el = e.target; if (el.type !== 'file' || !el.files.length) return;
  const files = [...el.files];
  if (S.t === 'fotos') {
    const got = (await Promise.all(files.map(readImg))).filter(Boolean);
    S.fotos.push(...got.map(g => ({...g, z:1, x:.5, y:.5})));
    S.sel = S.fotos.length - got.length; if (S.sel < 0) S.sel = 0;
  } else {
    const g = await readImg(files[0]); if (g) Object.assign(S.ph[S.t], {img:g.img, z:1, x:.5, y:.5});
  }
  buildForm(); render();
});
fm.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const t = S.t;
  if (b.dataset.color) { S.v[t].color = b.dataset.color; persist(); fm.querySelectorAll('[data-color]').forEach(x => x.setAttribute('aria-pressed', x === b)); schedule(); return; }
  const del = e.target.closest('[data-del]');
  if (del) { S.fotos.splice(+del.dataset.del, 1); S.sel = Math.min(S.sel, Math.max(0, S.fotos.length - 1)); buildForm(); render(); return; }
  if (b.dataset.sel) { S.sel = +b.dataset.sel; buildForm(); render(); return; }
  const act = b.dataset.act;
  if (act === 'quitar') { S.ph[t].img = null; buildForm(); render(); }
  if (act === 'vaciar') { S.fotos = []; S.sel = 0; buildForm(); render(); }
  if (act === 'reset') { for (const f of T[t].fields) S.v[t][f[0]] = f[3]; persist(); buildForm(); render(); toast('Textos de ejemplo restaurados'); }
  if (act === 'dl') { render(); const v = S.v[t]; await save(`vallescout-${t}-${slug(v.titulo || v.frase) || 'pieza'}-${v.formato}.png`); toast('Imagen descargada'); }
  if (act === 'dl1') { render(); const f = S.fotos[S.sel]; await save(`vallescout-${slug(f.name.replace(/\.[^.]+$/, ''))}.jpg`, 'image/jpeg', .92); toast('Foto descargada'); }
  if (act === 'dlall') {
    const keep = S.sel;
    for (let i = 0; i < S.fotos.length; i++) { S.sel = i; render(); toast(`Descargando ${i + 1} de ${S.fotos.length}`); await save(`vallescout-${String(i + 1).padStart(2, '0')}-${slug(S.fotos[i].name.replace(/\.[^.]+$/, ''))}.jpg`, 'image/jpeg', .92); }
    S.sel = keep; render(); toast('Listo: todas las fotos descargadas');
  }
});
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  S.t = b.dataset.tab; persist();
  document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
  buildForm(); render();
});

/* Arrastrar para encuadrar la foto */
let drag = null;
C.addEventListener('pointerdown', e => { if (!slot) return; drag = {x:e.clientX, y:e.clientY}; C.setPointerCapture(e.pointerId); C.classList.add('drag'); });
C.addEventListener('pointermove', e => {
  if (!drag || !slot) return;
  const k = C.width / C.getBoundingClientRect().width, dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k;
  drag = {x:e.clientX, y:e.clientY};
  const p = slot.ph; if (slot.ox > 0) p.x = cl(p.x - dx / slot.ox); if (slot.oy > 0) p.y = cl(p.y - dy / slot.oy);
  schedule();
});
const end = () => { drag = null; C.classList.remove('drag'); };
C.addEventListener('pointerup', end); C.addEventListener('pointercancel', end);

/* Arranque */
(async () => {
  buildTabs(); buildForm();
  const list = [['tira', 'assets/logos/tira-color.png'], ['tiraB', 'assets/logos/tira-blanco.png'], ...RAMAS.filter(r => r[0]).map(([k]) => ['r_' + k, `assets/ramas/${k}.png`])];
  const imgs = await Promise.all(list.map(([, src]) => load(src)));
  list.forEach(([k], i) => { IMG[k] = imgs[i]; });
  try { await Promise.all([400, 500, 700, 800, 900].flatMap(w => [document.fonts.load(`${w} 40px "Futura VS"`), document.fonts.load(`${w} 40px Jost`)])); } catch (e) {}
  render();
  document.fonts.ready.then(schedule);
})();
}
