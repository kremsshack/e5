// Schémas SVG générés à partir des données : topologie des compétences, PARCUS, IFIDE.
// Les couleurs passent par des classes (d-*) définies dans le CSS du site ; STANDALONE_STYLE
// sert aux fichiers .svg autonomes (ouverture directe, impression).
import { esc } from './helpers.mjs';

export const STANDALONE_STYLE = `<style>
.d-bg{fill:#0B0F17}.d-zone{fill:#111723;stroke:#1F2836}.d-zone-hi{fill:#0f1d26;stroke:#22D3EE}
.d-node{fill:#151c2a;stroke:#2a3547}.d-node-hi{fill:#10232c;stroke:#22D3EE}
.d-line{stroke:#3a475c;fill:none}.d-line-hi{stroke:#22D3EE;fill:none}.d-dash{stroke-dasharray:5 5}
.d-t{fill:#E6E9EF;font:500 14px Inter,system-ui,sans-serif}.d-s{fill:#98A2B3;font:400 12px Inter,system-ui,sans-serif}
.d-m{fill:#E6E9EF;font:500 13px 'JetBrains Mono',ui-monospace,monospace}.d-ms{fill:#98A2B3;font:400 11.5px 'JetBrains Mono',ui-monospace,monospace}
.d-acc{fill:#22D3EE}.d-acc-t{fill:#22D3EE}.d-dot{fill:#3a475c}.d-dot-hi{fill:#22D3EE}.d-ok{fill:#4ADE80}
</style>`;

function wrapStandalone(svgInner, vb, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${STANDALONE_STYLE}<rect class="d-bg" x="0" y="0" width="100%" height="100%"/>${svgInner}</svg>`;
}

function node(x, y, w, h, hi = false, r = 6) {
  return `<rect class="${hi ? 'd-node-hi' : 'd-node'}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
}
function t(x, y, s, cls = 'd-t', anchor = 'start') {
  return `<text class="${cls}" x="${x}" y="${y}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;
}

/* ---------------------------------------------------------------- Topologie */
/**
 * Graphe biparti réalisations ↔ compétences. Chaque nœud de compétence est un lien
 * vers la liste filtrée. Le graphe est un raccourci visuel : la grille accessible des
 * compétences se trouve juste en dessous sur l'accueil.
 */
export function topology(ctx) {
  const rows = ctx.matrix;
  const comps = ctx.competences;
  const W = 600;
  const rowH = 44;
  const top = 34;
  const H = Math.max(top + rows.length * rowH + 10, top + comps.length * 62 + 10);
  const lx = 16;
  const lineStart = 214;
  const cx = 440;
  const compGap = (H - top - 20) / comps.length;
  const ry = (i) => top + i * rowH + rowH / 2;
  const cy = (i) => top + 10 + i * compGap + compGap / 2 - 6;

  const edges = [];
  rows.forEach((r, i) => {
    r.comps.forEach((code) => {
      const j = comps.findIndex((c) => c.code === code);
      if (j < 0) return;
      const y1 = ry(i);
      const y2 = cy(j);
      const tbc = r.tbcComps.includes(code);
      edges.push(`<path class="te${tbc ? ' te-tbc' : ''}" data-c="${code}" data-r="${r.id}" d="M${lineStart} ${y1} C ${lineStart + 120} ${y1}, ${cx - 130} ${y2}, ${cx - 8} ${y2}"/>`);
    });
  });

  const rowNodes = rows.map((r, i) => {
    const y = ry(i);
    return `<a class="tr" data-r="${r.id}" href="${r.href}" tabindex="-1" aria-hidden="true"><rect class="tr-hit" x="${lx - 6}" y="${y - rowH / 2 + 4}" width="${lineStart - lx + 10}" height="${rowH - 8}" rx="6"/>${t(lx, y + 1, r.court, 'tr-t')}${t(lx, y + 16, r.catCourt, 'tr-s')}<circle class="tr-dot" cx="${lineStart}" cy="${y}" r="3.5"/></a>`;
  }).join('');

  const compNodes = comps.map((c, j) => {
    const y = cy(j);
    const n = ctx.coverage[c.code] || 0;
    return `<a class="tc" data-c="${c.code}" href="${ctx.rootPrefix}realisations.html?c=${c.code}" tabindex="-1" aria-hidden="true"><rect class="tc-box" x="${cx - 8}" y="${y - 21}" width="${W - cx}" height="42" rx="8"/><text class="tc-code" x="${cx + 8}" y="${y - 2}">${c.code}</text><text class="tc-lbl" x="${cx + 8}" y="${y + 14}">${esc(c.court)}</text><text class="tc-n" x="${W - 14}" y="${y + 5}" text-anchor="end">${n}</text></a>`;
  }).join('');

  return `<svg class="topo" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="topo-t topo-d" focusable="false">
<title id="topo-t">Topologie des compétences</title>
<desc id="topo-d">Chaque réalisation est reliée aux compétences du bloc 1 qu'elle mobilise. La liste accessible des compétences se trouve plus bas sur la page.</desc>
${t(lx, 14, 'Réalisations', 'topo-h')}${t(W - 6, 14, 'Compétences du bloc 1', 'topo-h', 'end')}
<g class="te-g">${edges.join('')}</g>
<g>${rowNodes}</g>
<g>${compNodes}</g>
</svg>`;
}

/* ---------------------------------------------------------------- PARCUS */
export function parcusSvg(real, { standalone = false } = {}) {
  const srv = real.architecture.tableau_serveurs;
  const ad = srv[0];
  const lx = srv[1];
  const cl = srv[2];
  const W = 780;
  const H = 470;
  let s = '';
  // Zone LAN
  s += `<rect class="d-zone" x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12"/>`;
  s += t(36, 44, 'LAN 192.168.100.0/24', 'd-m') + t(W - 36, 44, 'PARCUS · 83 collaborateurs', 'd-s', 'end');
  // Dorsale
  const by = 214;
  s += `<line class="d-line-hi" x1="60" y1="${by}" x2="${W - 60}" y2="${by}" stroke-width="2"/>`;
  s += t(W - 60, by - 8, 'réseau local', 'd-ms', 'end');
  // Serveurs
  const card = (x, y, d, hi) => {
    const roles = d.roles.split(', ');
    let c = node(x, y, 300, 116, hi);
    c += t(x + 16, y + 26, d.nom, 'd-m') + t(x + 284, y + 26, d.ip, 'd-ms', 'end');
    c += t(x + 16, y + 46, d.os, 'd-s');
    // rôles sur 2 lignes
    const half = Math.ceil(roles.length / 2);
    c += t(x + 16, y + 76, roles.slice(0, half).join(' · '), 'd-s');
    c += t(x + 16, y + 96, roles.slice(half).join(' · '), 'd-s');
    c += `<line class="d-line" x1="${x + 150}" y1="${y + 116}" x2="${x + 150}" y2="${by}"/><circle class="d-acc" cx="${x + 150}" cy="${by}" r="4"/>`;
    return c;
  };
  s += card(60, 70, ad, true);
  s += card(W - 360, 70, lx, false);
  // Postes clients : 83 carrés
  const gx = 60;
  const gy = 262;
  const cols = 28;
  let dots = '';
  for (let i = 0; i < 83; i++) {
    const x = gx + (i % cols) * 14;
    const y = gy + 36 + Math.floor(i / cols) * 14;
    dots += `<rect class="d-dot-hi" x="${x}" y="${y}" width="9" height="9" rx="2" opacity="0.75"/>`;
  }
  s += t(gx, gy + 20, `${cl.nom} · ${cl.os}`, 'd-t') + t(gx + 392, gy + 20, cl.ip, 'd-ms');
  s += dots;
  s += `<line class="d-line" x1="${W / 2}" y1="${by}" x2="${W / 2}" y2="${gy}"/><circle class="d-acc" cx="${W / 2}" cy="${by}" r="4"/>`;
  // Flux
  const fy = gy + 96;
  const flows = [
    ['GPO', 'stratégies de sécurité, BitLocker, déploiement de l\'agent GLPI'],
    ['GLPI', 'inventaire automatique et tickets du helpdesk'],
    ['RustDesk', 'assistance à distance auto-hébergée (RGPD art. 32)'],
  ];
  flows.forEach(([k, v], i) => {
    s += t(gx, fy + 24 + i * 20, k, 'd-ms') + t(gx + 84, fy + 24 + i * 20, v, 'd-s');
  });
  s += t(W - 36, H - 30, 'Schéma de synthèse', 'd-ms', 'end');

  const title = 'Schéma de synthèse de l\'architecture PARCUS';
  if (standalone) return wrapStandalone(s, `0 0 ${W} ${H}`, title);
  return `<svg class="diagram" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)} : ${esc(ad.nom)} (${esc(ad.ip)}), ${esc(lx.nom)} (${esc(lx.ip)}) et 83 postes Windows 11 Pro de .101 à .183." focusable="false">${s}</svg>`;
}

/* ---------------------------------------------------------------- IFIDE */
export function ifideSvg(real, { standalone = false } = {}) {
  const W = 840;
  const H = 520;
  const col = real.architecture.tableau_serveurs[0];
  const client = real.architecture.tableau_serveurs[1];
  let s = '';
  // Colonne des sites, du nord au sud
  const sites = [
    { nom: 'Strasbourg', mine: false },
    { nom: 'Colmar', mine: true },
    { nom: 'Mulhouse', mine: false },
  ];
  const sx = 24;
  const sw = 300;
  const sh = 128;
  const gap = 34;
  const spine = sx + sw + 70;
  s += t(spine, 22, 'VPN IPsec site-à-site', 'd-ms', 'middle');
  s += `<line class="d-line-hi d-dash" x1="${spine}" y1="34" x2="${spine}" y2="${24 + 3 * sh + 2 * gap}" stroke-width="2"/>`;
  sites.forEach((site, i) => {
    const y = 34 + i * (sh + gap);
    s += `<rect class="${site.mine ? 'd-zone-hi' : 'd-zone'}" x="${sx}" y="${y}" width="${sw}" height="${sh}" rx="10"/>`;
    s += t(sx + 16, y + 26, `Site de ${site.nom}`, 'd-t');
    if (site.mine) s += t(sx + sw - 16, y + 26, 'mon site', 'd-acc-t d-ms', 'end');
    // pfSense
    s += node(sx + 16, y + 44, 124, 66, site.mine);
    s += t(sx + 30, y + 70, 'pfSense', 'd-m') + t(sx + 30, y + 92, 'filtrage, IPsec', 'd-s');
    // DC
    s += node(sx + 158, y + 44, 126, 66, site.mine);
    s += t(sx + 172, y + 70, site.mine ? col.nom : 'Serveurs', 'd-m') + t(sx + 172, y + 92, 'AD DS, DNS, DHCP', 'd-s');
    // Lien vers la dorsale VPN
    s += `<line class="d-line" x1="${sx + sw}" y1="${y + 77}" x2="${spine}" y2="${y + 77}"/><circle class="d-acc" cx="${spine}" cy="${y + 77}" r="4.5"/>`;
  });
  // Réplication AD (côté gauche)
  const ry1 = 34 + 77;
  const ry2 = 34 + 2 * (sh + gap) + 77;
  s += `<path class="d-line d-dash" d="M${sx + 221} ${34 + 110} L${sx + 221} ${34 + sh + gap + 44} M${sx + 221} ${34 + sh + gap + 110} L${sx + 221} ${34 + 2 * (sh + gap) + 44}"/>`;
  s += t(sx + 230, 34 + sh + gap / 2 + 4, 'réplication AD', 'd-ms');
  s += t(sx + 230, 34 + 2 * sh + gap + gap / 2 + 4, 'réplication AD', 'd-ms');
  void ry1; void ry2;
  // Panneau de détail : Colmar
  const px = spine + 40;
  const py = 34 + sh + gap - 104;
  const pw = W - px - 20;
  const ph = 340;
  s += `<rect class="d-zone-hi" x="${px}" y="${py}" width="${pw}" height="${ph}" rx="10"/>`;
  s += `<line class="d-line-hi" x1="${spine}" y1="${34 + sh + gap + 77}" x2="${px}" y2="${34 + sh + gap + 77}"/>`;
  s += t(px + 18, py + 28, `${col.nom} · Windows Server`, 'd-m');
  s += t(px + 18, py + 48, `${col.ip} · VMnet2 (Host-Only)`, 'd-ms');
  s += t(px + 18, py + 82, 'Volume E: NTFS « datas05 » (≈ 60,4 Go)', 'd-t');
  (real.arborescence || []).forEach((p, i) => {
    const yy = py + 108 + i * 22;
    s += `<path class="d-line" d="M${px + 26} ${yy - 14} V${yy - 4} H${px + 38}"/>`;
    s += t(px + 44, yy, p, 'd-ms');
  });
  const ay = py + 108 + (real.arborescence || []).length * 22 + 14;
  s += node(px + 18, ay, pw - 36, 44, false);
  s += t(px + 32, ay + 27, 'SMB EncryptData=True · ACL NTFS', 'd-m');
  s += t(px + 18, ay + 80, `Client de test : ${client.ip}`, 'd-ms');
  s += t(W - 20, H - 12, 'Schéma de synthèse', 'd-ms', 'end');

  const title = 'Schéma de synthèse de l\'infrastructure multisite IFIDE';
  if (standalone) return wrapStandalone(s, `0 0 ${W} ${H}`, title);
  return `<svg class="diagram" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)} : trois sites (Strasbourg, Colmar, Mulhouse) reliés par VPN IPsec via pfSense ; détail du site de Colmar avec ${esc(col.nom)} et ses partages chiffrés." focusable="false">${s}</svg>`;
}

export const DIAGRAMS = {
  'parcus.svg': { id: 'ap2-parcus', render: parcusSvg },
  'ifide.svg': { id: 'ap3-ifide', render: ifideSvg },
};
