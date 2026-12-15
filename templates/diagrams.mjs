// Schémas SVG générés à partir des données, dans le style du site (fond clair, connecteurs
// orthogonaux, accent sur un ou deux éléments). Les couleurs passent par les classes d-* du CSS ;
// la version autonome (.svg) embarque les mêmes couleurs en dur.
import { esc } from './helpers.mjs';

let ACCENT = '#6c3cff';
let ACCENT_INK = '#ffffff';
export function setDiagramAccent(accent, ink) { ACCENT = accent || ACCENT; ACCENT_INK = ink || ACCENT_INK; }

function standaloneStyle() {
  return `<style>
.d-zone{fill:#efeef4}.d-zone-hi{fill:#f3efff;stroke:${ACCENT};stroke-width:1.5}
.d-node{fill:#fff;stroke:#0d0c11;stroke-width:1.5}.d-node-hi{fill:#fff;stroke:${ACCENT};stroke-width:2.5}
.d-line{stroke:rgba(13,12,17,.45);fill:none;stroke-width:1.5}.d-line-hi{stroke:${ACCENT};fill:none;stroke-width:2.5}.d-dash{stroke-dasharray:6 5}
.d-t{fill:#0d0c11;font:700 16px Gabarito,Arial,sans-serif}.d-s{fill:#5d5a67;font:400 13px Onest,Arial,sans-serif}
.d-m{fill:#0d0c11;font:600 13.5px 'JetBrains Mono',Consolas,monospace}.d-ms{fill:#5d5a67;font:400 12px 'JetBrains Mono',Consolas,monospace}
.d-acc{fill:${ACCENT}}.d-acc-t{fill:${ACCENT}}.d-tag{fill:${ACCENT}}.d-tag-t{fill:${ACCENT_INK};font:600 11px Onest,Arial,sans-serif}
.d-mask{fill:#fff}.d-mask-pale{fill:#efeef4}
</style>`;
}

function wrap(inner, { slug, w, h, title, desc, standalone, cls = 'diagram' }) {
  const head = `<title id="${slug}-title">${esc(title)}</title><desc id="${slug}-desc">${esc(desc)}</desc>`;
  if (standalone) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${slug}-title ${slug}-desc">${head}${standaloneStyle()}<rect width="100%" height="100%" fill="#fff"/>${inner}</svg>`;
  }
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${slug}-title ${slug}-desc" focusable="false">${head}${inner}</svg>`;
}

const t = (x, y, s, cls = 'd-t', anchor = 'start') => `<text class="${cls}" x="${x}" y="${y}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;
const rect = (x, y, w, h, cls, r = 10) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
/** Étiquette de connecteur posée sur un masque opaque, avec un écart visible. */
const label = (x, y, s, mask = 'd-mask') => {
  const w = s.length * 7.6 + 14;
  return `<rect class="${mask}" x="${x - w / 2}" y="${y - 12}" width="${w}" height="18" rx="3"/>${t(x, y + 1, s, 'd-ms', 'middle')}`;
};
const tag = (x, y, s) => { const w = s.length * 6.6 + 16; return `<rect class="d-tag" x="${x}" y="${y}" width="${w}" height="20" rx="2"/>${t(x + 8, y + 14, s, 'd-tag-t')}`; };

/* ------------------------------------------------------------------ PARCUS */
export function parcusSvg(real, { standalone = false, slug = 'parcus' } = {}) {
  const [ad, lx, cl] = real.architecture.tableau_serveurs;
  const W = 880, H = 540;
  let s = '';
  s += rect(16, 16, W - 32, H - 76, 'd-zone', 18);
  s += t(40, 48, 'LAN 192.168.100.0/24 · domaine PARCUS.LOCAL', 'd-m');
  s += t(W - 40, 48, 'maquette virtualisée', 'd-ms', 'end');
  // Dorsale du réseau local
  const by = 300;
  s += `<line class="d-line" x1="64" y1="${by}" x2="${W - 64}" y2="${by}" stroke-width="2.5"/>`;
  // Liaisons verticales vers la dorsale (dessinées avant les boîtes)
  const adX = 64, lxX = W - 64 - 340, cw = 340, cy = 80, ch = 150;
  s += `<line class="d-line" x1="${adX + cw / 2}" y1="${cy + ch}" x2="${adX + cw / 2}" y2="${by}"/>`;
  s += `<line class="d-line-hi" x1="${lxX + cw / 2}" y1="${cy + ch}" x2="${lxX + cw / 2}" y2="${by}"/>`;
  // LDAPS entre les deux serveurs (même hauteur : ligne droite)
  s += `<line class="d-line-hi" x1="${adX + cw}" y1="${cy + 56}" x2="${lxX}" y2="${cy + 56}"/>`;
  s += label((adX + cw + lxX) / 2, cy + 40, 'LDAPS', 'd-mask-pale');
  // Postes clients
  const px = W / 2 - 230, py = 340, pw = 460, ph = 150;
  s += `<line class="d-line" x1="${W / 2}" y1="${by}" x2="${W / 2}" y2="${py}"/>`;
  s += label(W / 2 + 92, by + 22, 'AGENT GLPI · RUSTDESK', 'd-mask-pale');
  // Cartes serveurs
  const card = (x, d, hi, who) => {
    let c = rect(x, cy, cw, ch, hi ? 'd-node-hi' : 'd-node', 12);
    c += t(x + 18, cy + 32, d.nom, 'd-m') + t(x + cw - 18, cy + 32, d.ip, 'd-ms', 'end');
    c += t(x + 18, cy + 54, d.os, 'd-s');
    const roles = d.roles.split(', ');
    const lines = [];
    let cur = '';
    roles.forEach((r) => { if ((cur + r).length > 40) { lines.push(cur.replace(/, $/, '')); cur = ''; } cur += `${r}, `; });
    lines.push(cur.replace(/, $/, ''));
    lines.slice(0, 3).forEach((l, i) => { c += t(x + 18, cy + 86 + i * 19, l, 'd-s'); });
    c += tag(x + cw - 18 - (who.length * 6.6 + 16), cy + ch - 30, who);
    return c;
  };
  s += card(adX, ad, false, 'binôme');
  s += card(lxX, lx, true, 'ma brique');
  // Grille des 83 postes prévus : le premier est le poste de test validé en maquette
  s += rect(px, py, pw, ph, 'd-node', 12);
  s += t(px + 18, py + 30, `${cl.nom} · ${cl.os}`, 'd-m') + t(px + pw - 18, py + 30, cl.ip, 'd-ms', 'end');
  for (let i = 0; i < 83; i++) {
    const x = px + 18 + (i % 28) * 15, y = py + 48 + Math.floor(i / 28) * 15;
    s += i === 0 ? `<rect class="d-acc" x="${x}" y="${y}" width="10" height="10" rx="5"/>` : `<rect class="d-line" x="${x + .75}" y="${y + .75}" width="8.5" height="8.5" rx="4.25"/>`;
  }
  s += t(px + 18, py + 116, '83 postes prévus, validé sur un poste de test en maquette', 'd-s');
  s += t(px + 18, py + 134, '(rond plein : le poste de test)', 'd-ms');
  // Légende en bas, hors de la zone
  const ly = H - 30;
  s += `<rect class="d-node-hi" x="40" y="${ly - 12}" width="16" height="16" rx="3"/>${t(64, ly + 1, 'ma brique (serveur Linux, GLPI, LDAPS, RustDesk)', 'd-s')}`;
  s += `<rect class="d-node" x="440" y="${ly - 12}" width="16" height="16" rx="3"/>${t(464, ly + 1, 'binôme (AD, GPO, BitLocker)', 'd-s')}`;
  s += t(W - 40, ly + 1, 'Schéma de synthèse', 'd-ms', 'end');
  return wrap(s, {
    slug, w: W, h: H, standalone,
    title: 'Architecture PARCUS (schéma de synthèse)',
    desc: `${ad.nom} (${ad.ip}) réalisé par le binôme, ${lx.nom} (${lx.ip}) dont j'étais responsable, reliés en LDAPS ; ${cl.nom} : 83 postes prévus, validé sur un poste de test en maquette.`,
  });
}

/* ------------------------------------------------------------------ IFIDE */
export function ifideSvg(real, { standalone = false, slug = 'ifide' } = {}) {
  const [col, client] = real.architecture.tableau_serveurs;
  const W = 900, H = 580;
  const sites = [{ nom: 'Strasbourg' }, { nom: 'Colmar', mine: true }, { nom: 'Mulhouse' }];
  const sx = 24, sw = 360, sh = 136, gap = 32, top = 44;
  const spine = sx + sw + 56;
  let s = '';
  // Connecteurs d'abord : dorsale VPN, liaisons pfSense → dorsale, réplication AD
  const lastY = top + 2 * (sh + gap) + 82;
  s += `<line class="d-line-hi d-dash" x1="${spine}" y1="${top + 82}" x2="${spine}" y2="${lastY}"/>`;
  sites.forEach((site, i) => {
    const y = top + i * (sh + gap);
    s += `<line class="d-line${site.mine ? '-hi' : ''}" x1="${sx + sw - 20}" y1="${y + 82}" x2="${spine}" y2="${y + 82}"/>`;
  });
  const srvX = sx + 20 + 74;
  for (let i = 0; i < 2; i++) {
    const y1 = top + i * (sh + gap) + 116, y2 = top + (i + 1) * (sh + gap) + 48;
    s += `<line class="d-line d-dash" x1="${srvX}" y1="${y1}" x2="${srvX}" y2="${y2}"/>`;
    s += label(srvX + 72, (y1 + y2) / 2 + 4, 'RÉPLICATION AD');
  }
  s += t(spine, top - 16, 'VPN IPsec site-à-site', 'd-ms', 'middle');
  // Sites (serveurs à gauche, pfSense à droite, côté dorsale)
  sites.forEach((site, i) => {
    const y = top + i * (sh + gap);
    s += rect(sx, y, sw, sh, site.mine ? 'd-zone-hi' : 'd-zone', 16);
    s += t(sx + 20, y + 30, `Site de ${site.nom}`, 'd-t');
    if (site.mine) s += tag(sx + sw - 20 - (8 * 6.6 + 16), y + 14, 'mon site');
    s += rect(sx + 20, y + 48, 148, 68, site.mine ? 'd-node-hi' : 'd-node', 10);
    s += t(sx + 34, y + 76, site.mine ? col.nom : 'Serveurs', 'd-m') + t(sx + 34, y + 98, 'AD DS · DNS · DHCP', 'd-s');
    s += rect(sx + sw - 20 - 148, y + 48, 148, 68, site.mine ? 'd-node-hi' : 'd-node', 10);
    s += t(sx + sw - 154, y + 76, 'pfSense', 'd-m') + t(sx + sw - 154, y + 98, 'filtrage · IPsec', 'd-s');
  });
  // Zoom sur Colmar (relié par la couleur, sans connecteur)
  const px = spine + 40, py = top, pw = W - px - 24, ph = 3 * sh + 2 * gap;
  s += rect(px, py, pw, ph, 'd-zone-hi', 16);
  s += t(px + 22, py + 32, 'Zoom : site de Colmar', 'd-t');
  s += t(px + 22, py + 60, `${col.nom} · ${col.os}`, 'd-m');
  s += t(px + 22, py + 80, `${col.ip} · VMnet2 (Host-Only)`, 'd-ms');
  s += t(px + 22, py + 118, 'Volume E: NTFS « datas05 » (≈ 60,4 Go)', 'd-s');
  (real.arborescence || []).forEach((p, i) => {
    const yy = py + 146 + i * 24;
    s += `<path class="d-line" d="M${px + 30} ${yy - 16} V${yy - 4} H${px + 42}"/>`;
    s += t(px + 48, yy, p, 'd-ms');
  });
  const ay = py + 146 + (real.arborescence || []).length * 24 + 10;
  s += rect(px + 22, ay, pw - 44, 46, 'd-node-hi', 10);
  s += t(px + 36, ay + 28, 'SMB EncryptData=True · ACL NTFS', 'd-m');
  s += t(px + 22, ay + 82, `Client de test : ${client.ip}`, 'd-ms');
  // Légende
  const ly = H - 22;
  s += `<rect class="d-zone-hi" x="24" y="${ly - 12}" width="16" height="16" rx="3"/>${t(48, ly + 1, 'mon périmètre', 'd-s')}`;
  s += `<line class="d-line d-dash" x1="170" y1="${ly - 4}" x2="200" y2="${ly - 4}"/>${t(210, ly + 1, 'réplication', 'd-s')}`;
  s += t(W - 24, ly + 1, 'Schéma de synthèse', 'd-ms', 'end');
  return wrap(s, {
    slug, w: W, h: H, standalone,
    title: 'Infrastructure multisite IFIDE (schéma de synthèse)',
    desc: `Trois sites (Strasbourg, Colmar, Mulhouse) reliés par VPN IPsec via pfSense, AD répliqué entre sites ; zoom sur le site de Colmar dont je suis responsable : ${col.nom}, volume E: et partages SMB chiffrés.`,
  });
}

/* ------------------------------------------------------------------ Segmentation (Netz, Côte à Côte) */
export function segmentsSvg(segments, { slug, title, core = 'Firewall', isolated = 0, standalone = false } = {}) {
  const W = 640, H = 360, n = segments.length;
  const nx = W / 2 - 110, ny = 40, nw = 220, nh = 64;
  const bw = (W - 48 - (n - 1) * 20) / n, by = 200, bh = 112;
  let s = '';
  segments.forEach((seg, i) => {
    const ax = nx + (nw * (i + 1)) / (n + 1);
    const bx = 24 + i * (bw + 20) + bw / 2;
    const mid = 150;
    s += `<path class="${i === isolated ? 'd-line-hi' : 'd-line'}" d="M${ax} ${ny + nh} V${mid - 8} Q${ax} ${mid} ${ax + (bx > ax ? 8 : bx < ax ? -8 : 0)} ${mid} H${bx + (bx > ax ? -8 : bx < ax ? 8 : 0)} Q${bx} ${mid} ${bx} ${mid + 8} V${by}"/>`;
  });
  s += rect(nx, ny, nw, nh, 'd-node', 12);
  s += t(W / 2, ny + 30, core, 'd-t', 'middle') + t(W / 2, ny + 50, 'règles de filtrage entre segments', 'd-s', 'middle');
  segments.forEach((seg, i) => {
    const x = 24 + i * (bw + 20);
    s += rect(x, by, bw, bh, i === isolated ? 'd-node-hi' : 'd-node', 12);
    s += t(x + 16, by + 30, seg.nom, 'd-t');
    const words = String(seg.detail).split(' ');
    const lines = []; let cur = '';
    words.forEach((w) => { if ((cur + w).length > Math.floor(bw / 7.4)) { lines.push(cur.trim()); cur = ''; } cur += `${w} `; });
    lines.push(cur.trim());
    lines.slice(0, 3).forEach((l, k) => { s += t(x + 16, by + 56 + k * 18, l, 'd-s'); });
    if (i === isolated) s += tag(x + 16, by + bh - 6 - 20 + 6 - 6, 'isolé');
  });
  return wrap(s, { slug, w: W, h: H, standalone, title, desc: `Segments : ${segments.map((x) => x.nom).join(', ')}, séparés par des règles de filtrage.` });
}

/* ------------------------------------------------------------------ Graphe radial réalisations → compétences */
export function radialGraph(ctx, { slug = 'graphe', cls = 'hero__graph', size = 400 } = {}) {
  const c = size / 2, R = size * 0.4, r = size * 0.2;
  const comps = ctx.competences;
  const rows = ctx.matrix;
  const cp = comps.map((k, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / comps.length; return { code: k.code, x: c + R * Math.cos(a), y: c + R * Math.sin(a) }; });
  const rp = rows.map((m, i) => { const a = -Math.PI / 2 + Math.PI / rows.length + (i * 2 * Math.PI) / rows.length; return { m, x: c + r * Math.cos(a), y: c + r * Math.sin(a) }; });
  let s = `<circle class="rg-ring" cx="${c}" cy="${c}" r="${R}"/><circle class="rg-ring" cx="${c}" cy="${c}" r="${r}"/>`;
  rp.forEach((p) => p.m.comps.forEach((code) => {
    const q = cp.find((k) => k.code === code);
    if (q) s += `<line class="rg-edge${p.m.tbcComps.includes(code) ? ' rg-edge-tbc' : ''}" x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}"/>`;
  }));
  rp.forEach((p) => { s += `<circle class="rg-real" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${size * 0.018}"/>`; });
  cp.forEach((p) => { s += `<circle class="rg-comp" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${size * 0.07}"/><text class="rg-comp-t" x="${p.x.toFixed(1)}" y="${(p.y + size * 0.013).toFixed(1)}" text-anchor="middle">${p.code}</text>`; });
  s += `<text class="rg-center" x="${c}" y="${c + size * 0.04}" text-anchor="middle">${esc(ctx.profil.monogramme)}</text>`;
  const desc = rows.map((m) => `${m.titre} : ${m.comps.join(', ')}`).join(' ; ');
  return `<svg class="${cls}" viewBox="0 0 ${size} ${size}" role="img" aria-labelledby="${slug}-title ${slug}-desc" focusable="false"><title id="${slug}-title">Réalisations et compétences du bloc 1</title><desc id="${slug}-desc">${esc(desc)}</desc>${s}</svg>`;
}

export const DIAGRAMS = {
  'parcus.svg': { id: 'ap2-parcus', render: parcusSvg },
  'ifide.svg': { id: 'ap3-ifide', render: ifideSvg },
};
