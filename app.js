/* app.js — sanitaar_sketch */
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const uid = () => Math.random().toString(36).slice(2, 9);

const DEFAULT_STATE = {
  meta: {
    titre: 'Schéma de distribution sanitaire',
    compteur: '',
    client: '', adresse: '', auteur: '', contact: '',
    date: new Date().toISOString().slice(0, 10)
  },
  options: {
    mat: 'Multicouche', press: '3 bars', ref: '', bouc: true,
    efDir: 'ltr', ecDir: 'ltr', order: 'ef-first',
    matDefaut: 'Multicouche', diamDefaut: '16×2',
    arriveeEF: '20×25', arriveeEC: '16×20'
  },
  second: {
    EF:   { on: false, label: 'Vers nourrice secondaire', diam: '20×25' },
    EC:   { on: false, label: 'Vers nourrice secondaire', diam: '16×20' },
    BOUC: { on: false, label: 'Vers nourrice secondaire', diam: '16×20' }
  },
  circuits: [
    { id: uid(), reseau: 'EF', piece: 'Cuisine', equip: 'Évier', diam: '13×16', mat: 'PER', note: '' },
    { id: uid(), reseau: 'EF', piece: 'Salle de bain', equip: 'Lavabo', diam: '10×12', mat: 'PER', note: '' },
    { id: uid(), reseau: 'EF', piece: 'Buanderie', equip: 'Lave-linge', diam: '10×12', mat: 'PER', note: '' },
    { id: uid(), reseau: 'EF', piece: 'WC', equip: 'Robinet', diam: '10×12', mat: 'PER', note: '' },
    { id: uid(), reseau: 'EC', piece: 'Cuisine', equip: 'Évier', diam: '13×16', mat: 'Multicouche', note: '' },
    { id: uid(), reseau: 'EC', piece: 'Salle de bain', equip: 'Douche', diam: '16×2', mat: 'Multicouche', note: 'Bouclage inclus' },
    { id: uid(), reseau: 'EC', piece: 'Salle de bain', equip: 'Lavabo', diam: '16×2', mat: 'Multicouche', note: '' },
    { id: uid(), reseau: 'BOUC', piece: 'Salle de bain', equip: 'Retour ballon', diam: '16×2', mat: 'Multicouche', note: 'Point le plus éloigné' }
  ]
};

let state;
try { state = JSON.parse(localStorage.getItem('sanitaar_sketch')) || structuredClone(DEFAULT_STATE); }
catch (e) { state = structuredClone(DEFAULT_STATE); }

function normalizeSecond() {
  const base = { EF: { on: false, label: 'Vers nourrice secondaire', diam: '20×25' },
                 EC: { on: false, label: 'Vers nourrice secondaire', diam: '16×20' },
                 BOUC:{ on: false, label: 'Vers nourrice secondaire', diam: '16×20' } };
  state.second = Object.assign({}, base, state.second || {});
  for (const k of ['EF', 'EC', 'BOUC']) state.second[k] = Object.assign({}, base[k], state.second[k] || {});
}
normalizeSecond();

function saveState() {
  localStorage.setItem('sanitaar_sketch', JSON.stringify(state));
  const s = $('#saveState'); s.textContent = 'Sauvegardé ✓';
  clearTimeout(saveState._t); saveState._t = setTimeout(() => s.textContent = 'Sauvegarde auto ✓', 1500);
}

function bindMeta() {
  const M = state.meta, O = state.options;
  $('#m-titre').value = M.titre; $('#m-compteur').value = M.compteur || '';
  $('#m-client').value = M.client; $('#m-adresse').value = M.adresse;
  $('#m-auteur').value = M.auteur; $('#m-contact').value = M.contact; $('#m-date').value = M.date;
  $('#o-mat').value = O.mat; $('#o-press').value = O.press; $('#o-ref').value = O.ref; $('#o-bouc').checked = O.bouc;
  $('#o-ef-dir').value = O.efDir || 'ltr'; $('#o-ec-dir').value = O.ecDir || 'ltr';
  $('#o-mat-defaut').value = O.matDefaut || O.mat; $('#o-diam-defaut').value = O.diamDefaut || '16×2';
  $('#o-arr-ef').value = O.arriveeEF || ''; $('#o-arr-ec').value = O.arriveeEC || '';
  $('#o-order').value = O.order || 'ef-first';
  
}

window._updateCircuit = (id, field, value) => {
  const c = state.circuits.find(x => x.id === id); if (!c) return;
  c[field] = value;
  if (field === 'mat' || field === 'diam') {
    updateSVG();
  } else {
    const el = document.getElementById('exp-' + field + '-' + id);
    if (el) el.textContent = value || '';
  }
  saveState();
};
window._delCircuit = id => { if (confirm('Supprimer ce circuit ?')) { state.circuits = state.circuits.filter(c => c.id !== id); render(); saveState(); } };
window._addCircuit = k => { state.circuits.push({ id: uid(), reseau: k, piece: '', equip: '', diam: state.options.diamDefaut || '16×2', mat: state.options.matDefaut || state.options.mat, note: '' }); render(); saveState(); };
window._extendNet = k => { for (let i = 0; i < 2; i++) state.circuits.push({ id: uid(), reseau: k, piece: '', equip: '', diam: state.options.diamDefaut || '16×2', mat: state.options.matDefaut || state.options.mat, note: '' }); render(); saveState(); };

window._toggleSecond = k => { state.second[k].on = !state.second[k].on; updateSVG(); saveState(); };
window._updateSecond = (k, field, value) => {
  const sec = state.second[k]; if (!sec) return;
  sec[field] = value;
  if (field === 'label') { const el = document.getElementById('exp-sec-label-' + k); if (el) el.textContent = value || ''; }
  else if (field === 'diam') { const el = document.getElementById('exp-sec-diam-' + k); if (el) el.textContent = 'Ø ' + (value || ''); }
  saveState();
};

function updateSVG() { $('#svg-holder').innerHTML = buildSVG(state, 'edit'); }
function render() { bindMeta(); updateSVG(); }

[['m-titre', 'titre', 'meta'], ['m-compteur', 'compteur', 'meta'], ['m-client', 'client', 'meta'], ['m-adresse', 'adresse', 'meta'],
 ['m-auteur', 'auteur', 'meta'], ['m-contact', 'contact', 'meta'], ['m-date', 'date', 'meta'],
 ['o-mat', 'mat', 'options'], ['o-press', 'press', 'options'], ['o-ref', 'ref', 'options'],
 ['o-ef-dir', 'efDir', 'options'], ['o-ec-dir', 'ecDir', 'options'],
 ['o-mat-defaut', 'matDefaut', 'options'], ['o-diam-defaut', 'diamDefaut', 'options'],
 ['o-arr-ef', 'arriveeEF', 'options'], ['o-arr-ec', 'arriveeEC', 'options'], ['o-order', 'order', 'options']
].forEach(([id, f, g]) => {
  const el = $('#' + id);
  if (el) el.addEventListener('input', e => { state[g][f] = e.target.value; updateSVG(); saveState(); });
});

$('#o-bouc').addEventListener('change', e => { state.options.bouc = e.target.checked; render(); saveState(); });
$('#btnJson').onclick = () => exportJSON(state);
$('#fileImport').onchange = e => { const f = e.target.files[0]; if (f) importJSON(f, d => { state = d; normalizeSecond(); render(); saveState(); }); };
$('#btnNew').onclick = () => { if (confirm('Réinitialiser ?')) { state = structuredClone(DEFAULT_STATE); normalizeSecond(); render(); saveState(); } };
$('#btnPng').onclick = () => exportPNG(state);
$('#btnPdf').onclick = () => exportPDF();

render();
