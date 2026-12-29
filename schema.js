/* schema.js — sanitaar_sketch */

const MATERIAUX = ['Multicouche', 'PER', 'Cuivre', 'PVC', 'Tube électrozingué'];
const COL = { EF: '#2563eb', EC: '#dc2626', BOUC: '#d97706' };
const NAME = { EF: 'NOURRICE EAU FROIDE', EC: 'NOURRICE EAU CHAUDE', BOUC: 'BOUCLAGE ECS — RETOUR' };

const DIAM_BY_MAT = {
  'PER': [{ v: '10×12', u: 'Lavabo, WC, LM' }, { v: '13×16', u: 'Évier, douche, baignoire' }, { v: '16×20', u: 'Nourrice, ECS' }, { v: '20×25', u: 'Arrivée générale' }],
  'Multicouche': [{ v: '16×2', u: 'WC, lavabo, évier' }, { v: '20×2', u: 'Douche, baignoire, ECS' }, { v: '26×3', u: 'Nourrice, PAC' }, { v: '32×3', u: 'Arrivée principale' }, { v: '40×3', u: 'Gros réseaux' }],
  'PVC': [{ v: 'Ø16', u: 'Terminale (rare)' }, { v: 'Ø20', u: 'Lavabo, WC, douche' }, { v: 'Ø25', u: 'Baignoire, ECS' }, { v: 'Ø32', u: 'Arrivée / nourrice' }, { v: 'Ø40', u: 'Colonne' }, { v: 'Ø50', u: 'Collectif' }],
  'Cuivre': [{ v: '12×1', u: 'Lavabo, bidet' }, { v: '14×1', u: 'Évier, douche' }, { v: '16×1', u: 'Baignoire, nourrice' }, { v: '18×1', u: 'Arrivée appart, ECS' }, { v: '22×1', u: 'Arrivée maison' }, { v: '28×1', u: 'Collectif' }, { v: '35×1', u: 'Gros débit' }],
  'Tube électrozingué': [{ v: 'Ø12', u: 'DN10 chauffage' }, { v: 'Ø15', u: 'DN12 chauffage' }, { v: 'Ø18', u: 'DN15 radiateur' }, { v: 'Ø22', u: 'DN20 circuit' }, { v: 'Ø28', u: 'DN25 collecteur' }, { v: 'Ø35', u: 'DN32 PAC' }, { v: 'Ø42', u: 'DN40 colonne' }, { v: 'Ø54', u: 'DN50 chaufferie' }]
};
function diamListFor(mat, cur) { let a = (DIAM_BY_MAT[mat] || []).map(o => o.v); if (cur && !a.includes(cur)) a = [cur, ...a]; return a; }
function usageFor(mat, v) { const f = (DIAM_BY_MAT[mat] || []).find(o => o.v === v); return f ? f.u : ''; }

function buildSVG(state, mode = 'edit') {
  const P = mode === 'print';
  const byNet = k => state.circuits.filter(c => c.reseau === k);
  const order = state.options.order || 'ef-first';
  const nets = order === 'ec-first'
    ? ['EC', 'EF', ...(state.options.bouc ? ['BOUC'] : [])]
    : ['EF', 'EC', ...(state.options.bouc ? ['BOUC'] : [])];
  const dirOf = k => (k === 'EF') ? (state.options.efDir || 'ltr') : ((k === 'EC' || k === 'BOUC') ? (state.options.ecDir || 'ltr') : 'ltr');
  const N = Math.max(1, ...nets.map(k => byNet(k).length));

  const colW = 195, cardW = 172, cardH = 134, x0 = 255, y0 = 270, rowGap = 320, boxW = 165, secW = 160;

  let W = Math.max(1220, x0 + N * colW + 130);
  nets.forEach(k => {
    const bw = Math.max(180, byNet(k).length * colW - 22);
    const isRtl = dirOf(k) === 'rtl';
    const sec = state.second && state.second[k] && state.second[k].on;
    if (isRtl) W = Math.max(W, x0 + bw + boxW + 115);
    else if (sec) W = Math.max(W, x0 + bw + secW + 70);
  });
  const H = y0 + nets.length * rowGap + 140;
  const M = state.meta, O = state.options;

  const edi = (x, y, w, h, inner) => P ? '' : `<foreignObject class="edi" x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="height:100%">${inner}</div></foreignObject>`;
  const exp = (x, y, txt, a, id) => `<text class="exp" ${id ? `id="${id}"` : ''} x="${x}" y="${y}" ${a}>${txt}</text>`;

  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial,Helvetica,sans-serif">`;
  s += `<defs><linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3b53f"/><stop offset=".5" stop-color="#b8860b"/><stop offset="1" stop-color="#8a6508"/></linearGradient><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#475569"/></marker></defs>`;
  s += `<rect width="${W}" height="${H}" fill="#fff"/>`;

  s += `<rect width="${W}" height="100" fill="#0f172a"/>`;
  const titreComplet = M.compteur ? `${esc(M.titre) || 'Schéma de distribution sanitaire'} | N° ${esc(M.compteur)}` : (esc(M.titre) || 'Schéma de distribution sanitaire');
  s += `<text x="36" y="44" fill="#fff" font-size="22" font-weight="bold">${titreComplet}</text>`;
  s += `<text x="36" y="70" fill="#94a3b8" font-size="13">${esc([M.client, M.adresse].filter(Boolean).join('  —  '))}</text>`;
  s += `<text x="${W - 36}" y="44" fill="#e2e8f0" font-size="13" text-anchor="end">Édité le ${M.date ? new Date(M.date).toLocaleDateString('fr-FR') : ''} — ${esc(M.auteur)}</text>`;
  s += `<text x="${W - 36}" y="70" fill="#94a3b8" font-size="12" text-anchor="end">${esc(M.contact)}${O.ref ? '  •  Réf. ' + esc(O.ref) : ''}</text>`;

  const ly = 132;
  s += `<line x1="36" y1="${ly}" x2="70" y2="${ly}" stroke="${COL.EF}" stroke-width="5"/><text x="78" y="${ly + 4}" font-size="12" fill="#334155">Eau froide</text>`;
  s += `<line x1="170" y1="${ly}" x2="204" y2="${ly}" stroke="${COL.EC}" stroke-width="5"/><text x="212" y="${ly + 4}" font-size="12" fill="#334155">Eau chaude</text>`;
  s += `<line x1="300" y1="${ly}" x2="334" y2="${ly}" stroke="${COL.BOUC}" stroke-width="5" stroke-dasharray="8 5"/><text x="342" y="${ly + 4}" font-size="12" fill="#334155">Bouclage ECS</text>`;
  const ly2 = ly + 22;
  s += `<rect x="36" y="${ly2 - 11}" width="48" height="20" rx="10" fill="#fff" stroke="#334155"/><text x="60" y="${ly2 + 3}" font-size="11" text-anchor="middle" fill="#334155">Ø 16×2</text>`;
  s += `<text x="92" y="${ly2 + 3}" font-size="12" fill="#334155">= Ø tube (int×ext)</text>`;
  s += `<text x="250" y="${ly2 + 3}" font-size="12" fill="#334155">REP = n° étiquette tube</text>`;

  nets.forEach((k, i) => {
    const y = y0 + i * rowGap, list = byNet(k), col = COL[k];
    const dash = k === 'BOUC' ? 'stroke-dasharray="8 5"' : '';
    const barW = Math.max(180, list.length * colW - 22);
    const isRtl = dirOf(k) === 'rtl';
    const boxX = isRtl ? (W - 40 - boxW) : 40;
    const arrowFromX = isRtl ? boxX : (boxX + boxW);
    const arrowToX = isRtl ? (x0 + barW) : x0;
    const arrivee = k === 'EC' ? O.arriveeEC : (k === 'EF' ? O.arriveeEF : '');
    const sec = state.second && state.second[k];
    const secOn = sec && sec.on;

    s += `<text x="${x0}" y="${y - 78}" font-size="14" font-weight="bold" fill="${col}">${NAME[k]}</text>`;
    const infoAnchor = isRtl ? 'end' : 'start';
    const infoX = isRtl ? (x0 + barW) : x0;
    s += `<text x="${infoX}" y="${y - 34}" font-size="12" fill="#64748b" text-anchor="${infoAnchor}">${list.length} circuit(s) — nourrice ${list.length} voies — ${O.mat}</text>`;

    const srcLabel = k === 'EF' ? 'Alimentation / Compteur' : k === 'EC' ? 'Ballon ECS' : '';
    if (srcLabel) {
      s += `<rect x="${boxX}" y="${y - 14}" width="${boxW}" height="28" rx="6" fill="#f1f5f9" stroke="#475569"/>`;
      s += `<text x="${boxX + boxW / 2}" y="${y + 5}" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f172a">${srcLabel}</text>`;
      s += `<line x1="${arrowFromX}" y1="${y}" x2="${arrowToX}" y2="${y}" stroke="${col}" stroke-width="4" marker-end="url(#arr)"/>`;
      if (arrivee) {
        const midX = (arrowFromX + arrowToX) / 2;
        s += `<rect x="${midX - 25}" y="${y - 33}" width="50" height="18" rx="9" fill="#fff" stroke="${col}" stroke-width="1.4"/>`;
        s += `<text x="${midX}" y="${y - 20}" font-size="11" font-weight="bold" text-anchor="middle" fill="${col}">Ø ${esc(arrivee)}</text>`;
      }
    }

    if (k === 'BOUC') {
      const boucY = y + 13;
      const ecIdx = nets.indexOf('EC');
      const prevY = y0 + ecIdx * rowGap + 13;
      const anchorX = isRtl ? (x0 + barW + 2) : (x0 - 2), off = isRtl ? 95 : -95;
      s += `<path d="M ${anchorX} ${boucY} C ${anchorX + off} ${boucY}, ${anchorX + off} ${prevY}, ${anchorX} ${prevY}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="8 5" marker-end="url(#arr)"/>`;
    }

    if (secOn) {
      let flx1, flx2, cartX, txtX, txtAnchor;
      if (isRtl) { flx1 = x0; flx2 = x0 - 45; cartX = x0 - 45 - secW; txtX = cartX + 8; txtAnchor = 'start'; }
      else { flx1 = x0 + barW; flx2 = x0 + barW + 45; cartX = x0 + barW + 45; txtX = cartX + 8; txtAnchor = 'start'; }
      const cartY = y - 20, cartH = 40;
      s += `<line x1="${flx1}" y1="${y}" x2="${flx2}" y2="${y}" stroke="${col}" stroke-width="4" marker-end="url(#arr)"/>`;
      s += `<rect x="${cartX}" y="${cartY}" width="${secW}" height="${cartH}" rx="8" fill="#fff" stroke="${col}" stroke-width="1.6"/>`;
      s += exp(txtX, cartY + 15, esc(tr(sec.label || 'Vers nourrice secondaire', 22)), `font-size="11" font-weight="bold" fill="#0f172a" text-anchor="${txtAnchor}"`, `exp-sec-label-${k}`);
      s += exp(txtX, cartY + 32, 'Ø ' + esc(sec.diam), `font-size="11" font-weight="bold" fill="${col}" text-anchor="${txtAnchor}"`, `exp-sec-diam-${k}`);
      s += edi(cartX + 4, cartY + 2, secW - 8, 18, `<input class="svg-input tiny" style="font-weight:bold;font-size:11px" value="${esc(sec.label)}" placeholder="Destination" oninput="window._updateSecond('${k}','label',this.value)"/>`);
      s += edi(cartX + 4, cartY + 21, secW - 8, 17, `<input class="svg-input tiny" style="font-weight:bold;font-size:10px;color:${col}" value="${esc(sec.diam)}" placeholder="Ø ex: 20×25" oninput="window._updateSecond('${k}','diam',this.value)"/>`);
    }

    s += `<rect x="${x0}" y="${y}" width="${barW}" height="26" rx="13" fill="url(#brass)" stroke="#6b4e04" stroke-width="1.5"/>`;

    const tbX = isRtl ? (x0 - 214) : (x0 + barW - 214);
    const tbY = y - 56;
    s += edi(tbX, tbY, 104, 26, `<button class="svg-btn extend" onclick="window._extendNet('${k}')">+ Prolonger</button>`);
    s += edi(tbX + 110, tbY, 104, 26, secOn
      ? `<button class="svg-btn extend" style="border-color:#ef4444;color:#ef4444" onclick="window._toggleSecond('${k}')">✕ 2ᵉ dir.</button>`
      : `<button class="svg-btn extend" style="border-color:${col};color:${col}" onclick="window._toggleSecond('${k}')">+ 2ᵉ direction</button>`);

    list.forEach((c, j) => {
      const cx = x0 + j * colW + colW / 2;
      const cMat = c.mat || O.mat, cDiam = c.diam || '16×2';
      const dList = diamListFor(cMat, cDiam);

      s += `<circle cx="${cx}" cy="${y + 13}" r="9" fill="#fff" stroke="${col}" stroke-width="3"/><line x1="${cx - 6}" y1="${y + 13}" x2="${cx + 6}" y2="${y + 13}" stroke="${col}" stroke-width="3"/>`;
      s += `<line x1="${cx}" y1="${y + 26}" x2="${cx}" y2="${y + 80}" stroke="${col}" stroke-width="6" ${dash}/>`;

      s += `<rect x="${cx - 45}" y="${y + 32}" width="90" height="20" rx="6" fill="#fff" stroke="${col}" stroke-width="1.2"/>`;
      s += edi(cx - 45, y + 32, 90, 22, `<select class="svg-input tiny" style="text-align:center;font-size:9px;color:${col};border-color:${col}" onchange="window._updateCircuit('${c.id}','mat',this.value)">${MATERIAUX.map(m => `<option ${m === cMat ? 'selected' : ''}>${m}</option>`).join('')}</select>`);
      s += exp(cx, y + 46, esc(cMat), `font-size="9" text-anchor="middle" fill="${col}"`, `exp-mat-${c.id}`);

      s += `<rect x="${cx - 32}" y="${y + 54}" width="64" height="20" rx="6" fill="#fff" stroke="${col}" stroke-width="1.4"/>`;
      s += edi(cx - 32, y + 54, 64, 22, `<select class="svg-input tiny" style="text-align:center;font-weight:bold;color:${col};border-color:${col}" onchange="window._updateCircuit('${c.id}','diam',this.value)">${dList.map(d => `<option value="${d}" ${d === cDiam ? 'selected' : ''} title="${esc(usageFor(cMat, d))}">${d}</option>`).join('')}</select>`);
      s += exp(cx, y + 68, esc(cDiam), `font-size="11" font-weight="bold" text-anchor="middle" fill="${col}"`, `exp-diam-${c.id}`);

      const cy2 = y + 80;
      s += `<rect x="${cx - cardW / 2}" y="${cy2}" width="${cardW}" height="${cardH}" rx="10" fill="#f8fafc" stroke="${col}" stroke-width="1.6"/>`;
      s += `<circle cx="${cx - cardW / 2 + 17}" cy="${cy2 + 17}" r="11" fill="${col}"/><text x="${cx - cardW / 2 + 17}" y="${cy2 + 21}" font-size="11" font-weight="bold" fill="#fff" text-anchor="middle">${j + 1}</text>`;
      s += edi(cx + cardW / 2 - 28, cy2 + 4, 24, 24, `<button class="svg-btn del" onclick="window._delCircuit('${c.id}')" title="Supprimer">✕</button>`);

      s += edi(cx - cardW / 2 + 32, cy2 + 6, cardW - 68, 22, `<input class="svg-input" style="font-weight:bold;font-size:12px" value="${esc(c.piece)}" placeholder="Pièce" list="dl-piece" oninput="window._updateCircuit('${c.id}','piece',this.value)"/>`);
      s += exp(cx - cardW / 2 + 32, cy2 + 21, esc(c.piece), `font-size="12" font-weight="bold" fill="#0f172a"`, `exp-piece-${c.id}`);

      s += edi(cx - cardW / 2 + 12, cy2 + 32, cardW - 24, 22, `<input class="svg-input" value="${esc(c.equip)}" placeholder="Équipement" list="dl-equip" oninput="window._updateCircuit('${c.id}','equip',this.value)"/>`);
      s += exp(cx - cardW / 2 + 12, cy2 + 47, esc(c.equip), `font-size="12" fill="#334155"`, `exp-equip-${c.id}`);

      const matDiff = cMat !== O.mat;
      s += `<text x="${cx - cardW / 2 + 12}" y="${cy2 + 66}" font-size="11" fill="#64748b"><tspan ${matDiff ? `font-weight="bold" fill="${col}"` : 'fill="#475569"'}>${esc(cMat)}</tspan> • Ø ${esc(cDiam)}</text>`;

      s += edi(cx - cardW / 2 + 12, cy2 + 72, cardW - 24, 20, `<input class="svg-input tiny" style="font-style:italic;color:${col}" value="${esc(c.note)}" placeholder="Remarque technicien" oninput="window._updateCircuit('${c.id}','note',this.value)"/>`);
      s += exp(cx - cardW / 2 + 12, cy2 + 87, esc(c.note), `font-size="10" font-style="italic" fill="${col}"`, `exp-note-${c.id}`);

      s += `<rect x="${cx - cardW / 2 + 12}" y="${cy2 + 100}" width="106" height="17" rx="4" fill="${col}"/><text x="${cx - cardW / 2 + 65}" y="${cy2 + 112}" font-size="10" font-weight="bold" fill="#fff" text-anchor="middle">REP ${k}-${String(j + 1).padStart(2, '0')}</text>`;
    });

    if (list.length > 0) {
      const addX = x0 + (list.length - 1) * colW + colW / 2 + colW / 2 + 5;
      s += edi(addX, y + 80, 36, 36, `<div style="display:flex;justify-content:center;align-items:center;height:100%"><button class="svg-btn add-depart" onclick="window._addCircuit('${k}')" title="Ajouter un départ">+</button></div>`);
    }
  });

  s += `<line x1="36" y1="${H - 62}" x2="${W - 36}" y2="${H - 62}" stroke="#e2e8f0"/>`;
  const voies = `EF ${byNet('EF').length} / EC ${byNet('EC').length}${O.bouc ? ' / Bouclage ' + byNet('BOUC').length : ''}`;
  s += `<text x="36" y="${H - 40}" font-size="11" fill="#64748b">Voies utilisées : ${voies} • Arrivée EF Ø ${esc(O.arriveeEF || '—')} • Arrivée EC Ø ${esc(O.arriveeEC || '—')} • Pression : ${esc(O.press)} • Matériau projet : ${O.mat} • Bouclage : ${O.bouc ? 'OUI' : 'NON'}</text>`;
  s += `<text x="${W - 36}" y="${H - 40}" font-size="11" fill="#64748b" text-anchor="end">Document à afficher près de la nourrice • ${new Date().toLocaleDateString('fr-FR')}</text>`;
  s += `</svg>`;
  return s;
}
function tr(s, n) { s = (s || '').toString(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function esc(s) { return (s || '').toString().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
