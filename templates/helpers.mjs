// Fonctions de rendu partagées par tous les gabarits.

export const CATEGORIES = {
  formation: { label: 'En cours de formation', court: 'Formation' },
  pro_1A: { label: 'Milieu professionnel, 1re année', court: 'Stage 1re année' },
  pro_2A: { label: 'Milieu professionnel, 2e année', court: 'Stage 2e année' },
  perso: { label: 'Activité professionnelle hors stage (catégorie à valider)', court: 'Micro-entreprise' },
};

const PH = /\[À (?:COMPLÉTER|RÉDIGER)[^\]]*\]/g;
const TBD = 'en cours de documentation';

// Mode de rendu : en développement, les placeholders sont visibles et surlignés ;
// en production, ils disparaissent ou deviennent une mention sobre.
let DEV = false;
export function setDev(v) { DEV = !!v; }
export function isDev() { return DEV; }

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function hasPlaceholder(value) {
  return typeof value === 'string' && /\[À (?:COMPLÉTER|RÉDIGER)/.test(value);
}

/** Vrai si la chaîne n'est faite que de placeholders (et de ponctuation). */
export function onlyPlaceholder(value) {
  if (typeof value !== 'string') return false;
  return hasPlaceholder(value) && value.replace(PH, '').replace(/[\s.,;:–—-]/g, '') === '';
}

/** Texte échappé. Dev : placeholders surlignés. Prod : placeholders retirés, ou mention sobre si rien d'autre. */
export function txt(value, fallback = TBD) {
  const s = String(value ?? '');
  if (DEV) return esc(s).replace(PH, (m) => `<span class="ph">${esc(m)}</span>`);
  if (!hasPlaceholder(s)) return esc(s);
  if (onlyPlaceholder(s)) return fallback ? `<span class="tbd">${esc(fallback)}</span>` : '';
  return esc(s.replace(PH, '').replace(/\s+([.,;:])/g, '$1').replace(/\s{2,}/g, ' ').trim());
}

/** Filtre une liste : en production, les éléments qui ne sont qu'un placeholder disparaissent. */
export function items(arr) {
  if (!Array.isArray(arr)) return [];
  return DEV ? arr : arr.filter((x) => !(typeof x === 'string' && onlyPlaceholder(x)));
}

export function isEmpty(value) {
  if (value == null) return true;
  if (Array.isArray(value)) return items(value).length === 0;
  if (typeof value === 'string') return value.trim() === '' || (!DEV && onlyPlaceholder(value));
  return false;
}

/** Marqueur « à confirmer » (dev uniquement). */
export function flag(ctx, obj, key, html) {
  const statut = obj?.statut_faits?.[key];
  if (!ctx.dev || statut !== 'a_confirmer') return html;
  const note = obj?.notes_statut?.[key] || 'Fait à confirmer';
  return `<mark class="tbc" title="À confirmer : ${esc(note)}">${html}</mark>`;
}

export function root(ctx) { return ctx.depth > 0 ? '../'.repeat(ctx.depth) : ''; }
export function href(ctx, path) { return root(ctx) + path; }

/** Titre avec le point du template. */
export function dot(text) { return `${esc(text)}<span class="m-dot" aria-hidden="true"></span>`; }

/** Badge de compétence B1.x : intitulé officiel au survol et au focus. */
export function badge(ctx, code, opts = {}) {
  const c = ctx.competencesByCode[code];
  if (!c) return '';
  const tag = opts.link === false ? 'span' : 'a';
  const attrs = tag === 'a' ? ` href="${href(ctx, `realisations.html?c=${code}`)}"` : ' tabindex="0"';
  const tip = opts.tip === false ? '' : `<span class="badge-tip" role="tooltip"><strong>${esc(c.code)} : ${esc(c.titre)}</strong>${c.sous.map((s) => `<span>${esc(s)}</span>`).join('')}</span>`;
  const label = `${c.code} : ${c.titre}${opts.tbc ? ' (à confirmer)' : ''}`;
  return `<${tag} class="badge${opts.tbc ? ' badge-tbc' : ''}"${attrs} aria-label="${esc(label)}">${esc(c.code)}${opts.tbc ? '<span class="badge-q" aria-hidden="true">?</span>' : ''}${tip}</${tag}>`;
}
export function badges(ctx, codes, opts) {
  return `<span class="badges">${codes.map((c) => badge(ctx, c, opts)).join('')}</span>`;
}
export function realBadges(ctx, r, opts = {}) {
  return `<span class="badges">${r.competences.map((c) => badge(ctx, c.code, { ...opts, tbc: (r._tbcComps || []).includes(c.code) })).join('')}</span>`;
}

/** Période lisible, sans placeholder en production. */
export function periode(p) {
  if (!p) return '';
  if (hasPlaceholder(p.debut)) return DEV ? `${p.debut} → ${p.fin}` : 'période à préciser';
  let fin = p.fin;
  if (!fin || hasPlaceholder(fin)) fin = p.statut === 'en_cours' ? 'en cours' : (DEV ? fin : 'à préciser');
  return `${p.debut} → ${fin}`;
}

export function statutPill(statut) {
  if (statut === 'en_cours') return '<span class="pill pill-live">En cours</span>';
  if (statut === 'termine') return '<span class="pill">Terminé</span>';
  return '';
}

const ICONS = {
  arrow: '<path d="M2 8h11M9 3.5 13.5 8 9 12.5"/>',
  back: '<path d="M14 8H3M7 3.5 2.5 8 7 12.5"/>',
  external: '<path d="M9 3h4v4M13 3 7 9M12 9.5V13H3V4h3.5"/>',
  download: '<path d="M8 2v8M4.5 7 8 10.5 11.5 7M3 13.5h10"/>',
  close: '<path d="M3 3l10 10M13 3 3 13"/>',
  projector: '<rect x="1.5" y="4.5" width="13" height="7" rx="1.5"/><circle cx="10.5" cy="8" r="1.6"/>',
  image: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><circle cx="6" cy="6.5" r="1"/><path d="M14 11 10.5 7.5 4 13"/>',
  diagram: '<rect x="2" y="2" width="4" height="3" rx=".6"/><rect x="10" y="2" width="4" height="3" rx=".6"/><rect x="6" y="11" width="4" height="3" rx=".6"/><path d="M4 5v2.5h8V5M8 7.5V11"/>',
  file: '<path d="M4 1.5h5.5L12.5 4.5v10h-8.5zM9.5 1.5v3h3"/>',
  code: '<path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/>',
  link: '<path d="M7 9a2.8 2.8 0 0 0 4 0l2-2a2.8 2.8 0 0 0-4-4l-.7.7M9 7a2.8 2.8 0 0 0-4 0L3 9a2.8 2.8 0 0 0 4 4l.7-.7"/>',
  lock: '<rect x="3.5" y="7" width="9" height="7" rx="1.2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>',
};
export function icon(name, cls = 'm-link__arrow') {
  return `<svg class="${cls}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}
export function arrowLink(hrefValue, label, extra = '') {
  return `<a class="m-link" href="${hrefValue}"${extra}><span class="m-link__label">${label}</span>${icon('arrow')}</a>`;
}

/** Bouton vers un document de /docs ; s'il manque, un bouton inactif « bientôt ». */
export function docLink(ctx, path, label, opts = {}) {
  if (path && ctx.docExists(path)) {
    const ext = path.split('.').pop().toUpperCase();
    return `<a class="${opts.cls || 'm-btn-3'}" href="${href(ctx, path)}" download><span class="m-btn__label">${esc(label)}</span><span class="btn-meta">${ext}</span></a>`;
  }
  return `<span class="m-btn-off" aria-disabled="true" title="Document pas encore disponible">${esc(label)}<span class="btn-meta">${ctx.dev ? '<span class="ph">à fournir</span>' : 'bientôt'}</span></span>`;
}
