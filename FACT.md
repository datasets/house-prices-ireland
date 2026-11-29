# Fact check: house-prices-ireland

Claims (README "What stands out"): In September 2026 the national RPPI (all residential properties, 2015 = 100) was 210.5, 28.7% above its April 2007 peak of 163.6, and 2.87 times its March 2013 trough of 73.4 (+186.9% according to CSO; +186.8% calculated from the rounded indices). Peak to trough the index fell 55.1%. It first passed the 2007 peak in July 2022, and September 2026 is the highest value since 2005. Dublin: 179.8, 12.4% above its February 2007 peak (160.0). Outside Dublin: 242.9 against 183.7 in May 2007, +32.2%. National median price of household purchases filed in September 2026: €415,000; March 2013: €140,000. July–September 2026 RPPI figures are provisional.

"Peak" = highest month before 2010; "trough" = lowest month after the peak.

Recompute (run in the dataset root). Output is calculated from the published, rounded indices (2015 = 100); July–September 2026 RPPI figures are provisional. Purchase medians refer to the month of stamp-duty filing, not sale. These calculated percentage changes are distinct from CSO's published changes discussed below:

```sh
node -e 'const fs=require("fs");const rd=f=>fs.readFileSync(f,"utf8").trim().split("\n").slice(1).map(l=>l.split(","));const r=rd("data/residential-property-price-index.csv");for(const reg of ["National","Dublin","National excluding Dublin"]){const s=r.filter(x=>x[1]==reg&&x[2]=="all").map(x=>[x[0].slice(0,7),+x[3]]);const pk=s.filter(x=>x[0]<"2010").reduce((a,b)=>b[1]>a[1]?b:a);const tr=s.filter(x=>x[0]>=pk[0]).reduce((a,b)=>b[1]<a[1]?b:a);const now=s.at(-1);console.log(reg,{now,peak:pk,trough:tr,vsPeakPct:(100*(now[1]/pk[1]-1)).toFixed(1),vsTroughPct:(100*(now[1]/tr[1]-1)).toFixed(1),timesTrough:(now[1]/tr[1]).toFixed(2),peakToTroughPct:(100*(tr[1]/pk[1]-1)).toFixed(1),allTimeMax:s.reduce((a,b)=>b[1]>a[1]?b:a),firstAbovePeak:s.find(x=>x[0]>tr[0]&&x[1]>pk[1])})}const p=rd("data/household-purchases.csv").filter(x=>x[1]=="National"&&x[2]=="all");console.log({medianSep2026:p.find(x=>x[0]=="2026-09-01")[6],medianMar2013:p.find(x=>x[0]=="2013-03-01")[6],lowestMonthlyMedian:p.reduce((a,b)=>+b[6]<+a[6]?b:a).slice(0,1).concat(p.reduce((a,b)=>+b[6]<+a[6]?b:a)[6])})'
```

Output:

```
National {
  now: [ '2026-09', 210.5 ],
  peak: [ '2007-04', 163.6 ],
  trough: [ '2013-03', 73.4 ],
  vsPeakPct: '28.7',
  vsTroughPct: '186.8',
  timesTrough: '2.87',
  peakToTroughPct: '-55.1',
  allTimeMax: [ '2026-09', 210.5 ],
  firstAbovePeak: [ '2022-07', 165 ]
}
Dublin {
  now: [ '2026-09', 179.8 ],
  peak: [ '2007-02', 160 ],
  trough: [ '2012-02', 64.6 ],
  vsPeakPct: '12.4',
  vsTroughPct: '178.3',
  timesTrough: '2.78',
  peakToTroughPct: '-59.6',
  allTimeMax: [ '2026-09', 179.8 ],
  firstAbovePeak: [ '2024-07', 161 ]
}
National excluding Dublin {
  now: [ '2026-09', 242.9 ],
  peak: [ '2007-05', 183.7 ],
  trough: [ '2013-05', 79.8 ],
  vsPeakPct: '32.2',
  vsTroughPct: '204.4',
  timesTrough: '3.04',
  peakToTroughPct: '-56.6',
  allTimeMax: [ '2026-09', 242.9 ],
  firstAbovePeak: [ '2022-08', 185.1 ]
}
{
  medianSep2026: '415000',
  medianMar2013: '140000',
  lowestMonthlyMedian: [ '2013-03-01', '140000' ]
}
```

Cross-check against CSO's September 2026 release ("Historical Trends", https://www.cso.ie/en/releasesandpublications/ep/p-rppi/residentialpropertypriceindexseptember2026/): CSO gives 210.5, 28.7% above April 2007; +186.9% from the 2013 trough (186.8% calculated from the rounded index; consistent with rounding); Dublin 12.4% above February 2007 and +178.3% from February 2012; Rest of Ireland 32.2% above May 2007 and +204.2% from May 2013 (204.4% calculated from the rounded indices; this difference, like the national comparison, is consistent with rounding). CSO's monthly filings figure for September 2026: 4,714 purchases, €2.18 billion; the CSV records 4,714 dwellings whose stamp-duty returns were filed that month, with a total value of €2,181.4 million.

Things to check: the latest three months are provisional; the base is 2015 = 100 (HPM09 UNIT "Base 2015=100"); medians are single-month filings (HPM05), not CSO's 12-month headline median (€400,000, HPM07).
