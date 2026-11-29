// Build data/*.csv from the archived CSO PxStat tables (archive/HPM09.csv.gz,
// archive/HPM05.csv.gz). Deterministic; plain Node, no dependencies.
// Usage: node scripts/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const load = t => parseCsv(gunzipSync(readFileSync(join(root, `archive/${t}.csv.gz`))).toString('utf8').replace(/^﻿/, ''));

function parseCsv(text) {
  const rows = []; let row = []; let field = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter(r => r.length > 1).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const fail = msg => { throw new Error(`check failed: ${msg}`); };
const month = t => { if (!/^\d{6}$/.test(t)) fail(`bad month code ${t}`); return `${t.slice(0, 4)}-${t.slice(4)}-01`; };
const num = v => { if (v === '') return ''; const n = Number(v); if (!Number.isFinite(n)) fail(`not a number: ${v}`); return n; };
const csvCell = v => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const write = (file, cols, rows) => {
  writeFileSync(join(root, file), [cols.join(','), ...rows.map(r => cols.map(c => csvCell(r[c] ?? '')).join(','))].join('\n') + '\n');
  console.log(`${file}: ${rows.length} rows`);
};

// ---------- 1. Residential Property Price Index (HPM09) ----------
// CSO series label "<area> - <type>" -> region + dwelling_type.
const TYPE = { 'all residential properties': 'all', houses: 'houses', apartments: 'apartments' };
const REGION = {
  National: 'National', Dublin: 'Dublin', 'National excluding Dublin': 'National excluding Dublin',
  'Dublin City': 'Dublin City', 'Dun Laoghaire-Rathdown': 'Dun Laoghaire-Rathdown', Fingal: 'Fingal', 'South Dublin': 'South Dublin',
  Border: 'Border', Midland: 'Midland', West: 'West', 'Mid-East': 'Mid-East', 'Mid-West': 'Mid-West', 'South-East': 'South-East', 'South-West': 'South-West',
};
const STAT = { HPM09C01: 'index', HPM09C02: 'change_1m_pct', HPM09C03: 'change_3m_pct', HPM09C04: 'change_12m_pct' };
const rppi = new Map();
const seriesOrder = [];
for (const r of load('HPM09')) {
  const col = STAT[r.STATISTIC] ?? fail(`unknown statistic ${r.STATISTIC}`);
  if (col === 'index' && r.UNIT !== 'Base 2015=100') fail(`unexpected index unit ${r.UNIT}`);
  if (col !== 'index' && r.UNIT !== '%') fail(`unexpected unit ${r.UNIT}`);
  const label = r['Type of Residential Property'];
  const m = label.match(/^(.*) - (.*)$/) ?? fail(`unparsed series ${label}`);
  const region = REGION[m[1]] ?? fail(`unknown region ${m[1]}`);
  const type = TYPE[m[2]] ?? fail(`unknown type ${m[2]}`);
  const key = `${region}|${type}`;
  if (!seriesOrder.includes(key)) seriesOrder.push(key);
  const id = `${month(r['TLIST(M1)'])}|${key}`;
  const row = rppi.get(id) ?? { date: month(r['TLIST(M1)']), region, dwelling_type: type };
  if (row[col] !== undefined) fail(`duplicate ${id} ${col}`);
  row[col] = num(r.VALUE);
  rppi.set(id, row);
}
const indexRows = [...rppi.values()].sort((a, b) =>
  a.date.localeCompare(b.date) || seriesOrder.indexOf(`${a.region}|${a.dwelling_type}`) - seriesOrder.indexOf(`${b.region}|${b.dwelling_type}`));
const dates = [...new Set(indexRows.map(r => r.date))];
if (indexRows.length !== dates.length * seriesOrder.length) fail('index grid is not complete');
// The 11 sub-regional house indices (Dublin areas and regions outside Dublin) start in January 2010;
// CSO leaves 2005-2009 empty. Anything else empty is an error.
const TOP = new Set(['National', 'Dublin', 'National excluding Dublin']);
for (const r of indexRows) if (r.index === '' && (TOP.has(r.region) || r.date >= '2010-01-01')) fail(`missing index ${r.date} ${r.region} ${r.dwelling_type}`);
// CSO percentage changes vs. changes recomputed from the published (rounded) index.
const byKey = new Map(indexRows.map(r => [`${r.date}|${r.region}|${r.dwelling_type}`, r]));
const back = (d, k) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCMonth(t.getUTCMonth() - k); return t.toISOString().slice(0, 10); };
let worst = 0, compared = 0;
for (const r of indexRows) {
  for (const [col, k] of [['change_1m_pct', 1], ['change_3m_pct', 3], ['change_12m_pct', 12]]) {
    const prev = byKey.get(`${back(r.date, k)}|${r.region}|${r.dwelling_type}`);
    if (!prev || prev.index === '' || r.index === '') { if (r[col] !== '') fail(`${col} given without a base month at ${r.date}`); continue; }
    if (r[col] === '') fail(`${col} missing at ${r.date} ${r.region} ${r.dwelling_type}`);
    const diff = Math.abs(100 * (r.index / prev.index - 1) - r[col]);
    worst = Math.max(worst, diff); compared++;
    if (diff > 0.25) fail(`${col} ${r.date} ${r.region} ${r.dwelling_type}: CSO ${r[col]} vs index ${(100 * (r.index / prev.index - 1)).toFixed(2)}`);
  }
}
console.log(`percentage changes: ${compared} compared with the index, largest gap ${worst.toFixed(3)} points (rounding)`);
write('data/residential-property-price-index.csv',
  ['date', 'region', 'dwelling_type', 'index', 'change_1m_pct', 'change_3m_pct', 'change_12m_pct'], indexRows);

// ---------- 2. Market-based household purchases (HPM05) ----------
// Kept: stamp duty event = Filings, dwelling status = all. One row per month x region x dwelling type.
const PSTAT = { HPM05C01: ['volume', 'Number'], HPM05C02: ['value_eur_million', 'Euro Million'], HPM05C03: ['mean_price_eur', 'Euro'], HPM05C04: ['median_price_eur', 'Euro'] };
const PTYPE = { 'All Dwelling Types': 'all', House: 'houses', Apartment: 'apartments' };
const purch = new Map();
const regionOrder = [];
const regionCode = new Map();
for (const r of load('HPM05')) {
  if (r['Stamp Duty Event'] !== 'Filings' || r['Dwelling Status'] !== 'All Dwelling Statuses') continue;
  const [col, unit] = PSTAT[r.STATISTIC] ?? fail(`unknown statistic ${r.STATISTIC}`);
  if (r.UNIT !== unit) fail(`unexpected unit ${r.UNIT} for ${col}`);
  const region = r['RPPI Region'] === 'All' ? 'National' : r['RPPI Region'];
  if (!regionOrder.includes(region)) { regionOrder.push(region); regionCode.set(region, r.C03348V04035); }
  const type = PTYPE[r['Type of Dwelling']] ?? fail(`unknown dwelling type ${r['Type of Dwelling']}`);
  const id = `${month(r['TLIST(M1)'])}|${region}|${type}`;
  const row = purch.get(id) ?? { date: month(r['TLIST(M1)']), region, dwelling_type: type };
  if (row[col] !== undefined) fail(`duplicate ${id} ${col}`);
  row[col] = num(r.VALUE);
  purch.set(id, row);
}
const typeOrder = ['all', 'houses', 'apartments'];
const purchRows = [...purch.values()].sort((a, b) =>
  a.date.localeCompare(b.date) || regionOrder.indexOf(a.region) - regionOrder.indexOf(b.region) || typeOrder.indexOf(a.dwelling_type) - typeOrder.indexOf(b.dwelling_type));
const pdates = new Set(purchRows.map(r => r.date));
if (purchRows.length !== pdates.size * regionOrder.length * 3) fail('purchases grid is not complete');
const P = new Map(purchRows.map(r => [`${r.date}|${r.region}|${r.dwelling_type}`, r]));
const checks = { typeSum: 0, regionSum: 0, mean: 0 };
for (const r of purchRows) {
  for (const c of ['volume', 'value_eur_million', 'mean_price_eur', 'median_price_eur']) if (r[c] !== '' && r[c] < 0) fail(`negative ${c}`);
  // houses + apartments = all (volume exactly; value within rounding)
  if (r.dwelling_type === 'all') {
    const h = P.get(`${r.date}|${r.region}|houses`), a = P.get(`${r.date}|${r.region}|apartments`);
    if (r.volume !== '' && h.volume !== '' && a.volume !== '') {
      if (h.volume + a.volume !== r.volume) fail(`houses+apartments volume != all at ${r.date} ${r.region}`);
      if (Math.abs(h.value_eur_million + a.value_eur_million - r.value_eur_million) > 0.25) fail(`houses+apartments value != all at ${r.date} ${r.region}`);
      checks.typeSum++;
    }
  }
  // parts never above the total
  if (r.dwelling_type !== 'all') {
    const all = P.get(`${r.date}|${r.region}|all`);
    if (r.volume !== '' && all.volume !== '' && r.volume > all.volume) fail(`part above total at ${r.date} ${r.region}`);
  }
  // CSO leaves mean and median empty exactly when no dwellings were sold
  if ((r.mean_price_eur === '') !== (r.volume === 0) || (r.median_price_eur === '') !== (r.volume === 0)) fail(`empty price does not match zero volume at ${r.date} ${r.region} ${r.dwelling_type}`);
  // mean price = value / volume (value is rounded to 0.1 million)
  if (r.volume > 0 && r.value_eur_million !== '' && r.mean_price_eur !== '') {
    const implied = r.value_eur_million * 1e6 / r.volume;
    if (Math.abs(implied - r.mean_price_eur) > 0.05e6 / r.volume + 1) fail(`mean price inconsistent at ${r.date} ${r.region} ${r.dwelling_type}: ${r.mean_price_eur} vs ${implied.toFixed(0)}`);
    checks.mean++;
  }
}
// county volumes sum to their region, regions sum to National (CSO region codes: x0 = region, xN = county)
for (const d of pdates) for (const t of typeOrder) {
  const nat = P.get(`${d}|National|${t}`);
  const regions = regionOrder.filter(g => /^\d0$/.test(regionCode.get(g)));
  const vols = regions.map(g => P.get(`${d}|${g}|${t}`).volume);
  if (nat.volume !== '' && vols.every(v => v !== '')) {
    if (vols.reduce((s, v) => s + v, 0) !== nat.volume) fail(`regions do not sum to National at ${d} ${t}`);
    checks.regionSum++;
  }
  for (const g of regions) {
    const code = regionCode.get(g)[0];
    const kids = regionOrder.filter(k => regionCode.get(k)[0] === code && regionCode.get(k)[1] !== '0').map(k => P.get(`${d}|${k}|${t}`).volume);
    const parent = P.get(`${d}|${g}|${t}`).volume;
    if (parent !== '' && kids.length && kids.every(v => v !== '')) {
      if (kids.reduce((s, v) => s + v, 0) !== parent) fail(`counties do not sum to ${g} at ${d} ${t}`);
      checks.regionSum++;
    }
  }
}
console.log(`purchases checks passed: ${JSON.stringify(checks)}`);
write('data/household-purchases.csv',
  ['date', 'region', 'dwelling_type', 'volume', 'value_eur_million', 'mean_price_eur', 'median_price_eur'], purchRows);
