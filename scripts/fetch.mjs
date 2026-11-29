// Download the CSO PxStat tables behind this dataset into archive/ (gzipped CSV).
//   HPM09  Residential Property Price Index (monthly, base 2015=100)
//   HPM05  Market-based Household Purchases of Residential Dwellings (monthly)
// Keyless API, no dependencies. Usage: node scripts/fetch.mjs  (then: node scripts/build.mjs)
// Pass --pages to also refresh the archived CSO web pages (licence, background notes);
// the refresh job does not need them.
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)';
const API = 'https://ws.cso.ie/public/api.restful/PxStat.Data.Cube_API.ReadDataset';
const TABLES = { HPM09: 20000, HPM05: 600000 }; // table -> minimum data rows expected

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

const sources = { retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files: [] };
for (const [table, min] of Object.entries(TABLES)) {
  const buf = await get(`${API}/${table}/CSV/1.0/en`);
  const text = buf.toString('utf8');
  const rows = text.split('\n').filter(l => l.trim()).length - 1;
  if (!text.replace(/^﻿/, '').startsWith('"STATISTIC"') || rows < min) {
    throw new Error(`${table}: unexpected response (${rows} rows); refusing to overwrite archive`);
  }
  writeFileSync(join(root, `archive/${table}.csv.gz`), gzipSync(buf, { level: 9, mtime: 0 }));
  sources.files.push({ file: `${table}.csv.gz`, url: `${API}/${table}/CSV/1.0/en`, rows, csvSha256: createHash('sha256').update(buf).digest('hex') });
  console.log(`${table}: ${rows} rows`);
}
writeFileSync(join(root, 'archive/sources.json'), JSON.stringify(sources, null, 2) + '\n');

if (process.argv.includes('--pages')) {
  const pages = {
    'cso-copyright-policy.html': 'https://www.cso.ie/en/aboutus/whoweare/copyrightpolicy/',
    'cso-rppi-background-notes.html': 'https://www.cso.ie/en/releasesandpublications/ep/p-rppi/residentialpropertypriceindexseptember2026/backgroundnotes/',
  };
  for (const [file, url] of Object.entries(pages)) {
    writeFileSync(join(root, 'archive', file), await get(url));
    console.log(`${file}: saved`);
  }
}
