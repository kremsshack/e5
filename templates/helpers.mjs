// Fonctions de rendu partagées par tous les gabarits.
// Le contexte (ctx) est construit par build.mjs : contenu, mode dev, profondeur de la page, etc.

export const CATEGORIES = {
  formation: { label: 'En cours de formation', court: 'Formation' },
  pro_1A: { label: 'Milieu professionnel, 1re année', court: 'Stage 1re année' },
  pro_2A: { label: 'Milieu professionnel, 2e année', court: 'Stage 2e année' },
  perso: { label: 'Activité personnelle (catégorie à valider)', court: 'Activité perso' },
};

export const STATUTS = {
  termine: 'Terminé',
  en_cours: 'En cours',
};

const PLACEHOLDER_RE = /\[À (?:COMPLÉTER|RÉDIGER)[^\]]*\]/g;

/** Échappe le HTML. */
export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Texte échappé ; les placeholders [À COMPLÉTER …] sont balisés (surlignés en mode dev). */
export function txt(value) {
  return esc(value).replace(PLACEHOLDER_RE, (m) => `<span class="ph">${m}</span>`);
}

export function hasPlaceholder(value) {
  return typeof value === 'string' && /\[À (?:COMPLÉTER|RÉDIGER)/.test(value);
}

/** Vrai si la chaîne est vide ou n'est qu'un placeholder. */
export function isEmpty(value) {
  if (value == null) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'string') return value.trim() === '';
  return false;
}

/**
 * Entoure un fragment HTML d'un marqueur « à confirmer » si le champ a ce statut.
 * En production, le fragment est rendu tel quel.
 */
export function flag(ctx, obj, key, html) {
  const statut = obj?.statut_faits?.[key];
  if (!ctx.dev || statut !== 'a_confirmer') return html;
  const note = obj?.notes_statut?.[key] || 'Fait à confirmer';
  return `<mark class="tbc" title="À confirmer : ${esc(note)}">${html}</mark>`;
}

export function isTbc(obj, key) {
  return obj?.statut_faits?.[key] === 'a_confirmer';
}

/** Préfixe relatif vers la racine du site selon la profondeur de la page. */
export function root(ctx) {
  return ctx.depth > 0 ? '../'.repeat(ctx.depth) : '';
}

export function href(ctx, path) {
  return root(ctx) + path;
}

/** Badge de compétence B1.x, avec l'intitulé officiel au survol et au focus. */
export function badge(ctx, code, opts = {}) {
  const c = ctx.competencesByCode[code];
  if (!c) return '';
  const tag = opts.link === false ? 'span' : 'a';
  const attrs = tag === 'a' ? ` href="${href(ctx, `realisations.html?c=${code}`)}"` : ' tabindex="0"';
  const tip = `<span class="badge-tip" role="tooltip"><strong>${esc(c.code)} · ${esc(c.titre)}</strong><span>${c.sous.map(esc).join('</span><span>')}</span></span>`;
  return `<${tag} class="badge${opts.tbc ? ' badge-tbc' : ''}"${attrs} aria-label="${esc(`${c.code} : ${c.titre}`)}${opts.tbc ? ' (à confirmer)' : ''}">${esc(c.code)}${opts.tbc ? '<span class="badge-q" aria-hidden="true">?</span>' : ''}${tip}</${tag}>`;
}

export function badges(ctx, codes, opts) {
  return `<span class="badges">${codes.map((c) => badge(ctx, c, opts)).join('')}</span>`;
}

/** Badges d'une réalisation, en signalant les compétences à confirmer. */
export function realBadges(ctx, r, opts = {}) {
  return `<span class="badges">${r.competences.map((c) => badge(ctx, c.code, { ...opts, tbc: (r._tbcComps || []).includes(c.code) })).join('')}</span>`;
}

/** Période lisible. */
export function periode(p) {
  if (!p) return '';
  if (hasPlaceholder(p.debut)) return p.debut.includes('COMPLÉTER]') ? '[À COMPLÉTER : période]' : p.debut;
  const fin = p.fin && !hasPlaceholder(p.fin) ? p.fin : (p.statut === 'en_cours' ? 'en cours' : p.fin);
  return `${p.debut} → ${fin}`;
}

export function statutPill(statut) {
  if (statut === 'en_cours') return '<span class="pill pill-live"><span class="pulse" aria-hidden="true"></span>En cours</span>';
  if (statut === 'termine') return '<span class="pill pill-done">Terminé</span>';
  return '';
}

/** Icônes SVG inline (trait 1.5px, currentColor). */
const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  external: '<path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 19h14"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
  diagram: '<rect x="3" y="3" width="6" height="5" rx="1"/><rect x="15" y="3" width="6" height="5" rx="1"/><rect x="9" y="16" width="6" height="5" rx="1"/><path d="M6 8v3h12V8M12 11v5"/>',
  code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 7l9 6 9-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  projector: '<rect x="2" y="7" width="20" height="10" rx="2"/><circle cx="16" cy="12" r="2.5"/><path d="M6 17v2M18 17v2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M7 9l3 3-3 3M13 15h4"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
  github: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.3c3-.3 6-1.5 6-6.5a5 5 0 0 0-1.4-3.5 4.7 4.7 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.3 12.3 0 0 0-6.4 0C6.1 1.4 5 1.7 5 1.7a4.7 4.7 0 0 0-.1 3.5A5 5 0 0 0 3.5 8.7c0 5 3 6.2 6 6.5a3 3 0 0 0-.9 2.3V21"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  dot: '<circle cx="12" cy="12" r="3"/>',
};

export function icon(name, size = 18) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

/** Lien vers un document de /docs : si le fichier n'existe pas encore, affiche un état « à venir ». */
export function docLink(ctx, path, label, opts = {}) {
  if (path && ctx.docExists(path)) {
    const ext = path.split('.').pop().toUpperCase();
    return `<a class="btn ${opts.cls || 'btn-ghost'}" href="${href(ctx, path)}"${opts.download === false ? '' : ' download'}>${icon('download', 16)}<span>${esc(label)}</span><span class="btn-meta">${ext}</span></a>`;
  }
  return `<span class="btn btn-disabled ${opts.cls || ''}" aria-disabled="true" title="Document pas encore disponible">${icon('file', 16)}<span>${esc(label)}</span><span class="btn-meta">${ctx.dev ? '<span class="ph">à fournir</span>' : 'bientôt'}</span></span>`;
}
