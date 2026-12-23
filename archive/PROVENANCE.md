# Provenance

This file describes the first download, on 29 November 2026. The monthly job has refreshed the files since.

Publisher: Central Statistics Office (CSO), Ireland. All files retrieved on 2026-11-29 by `scripts/fetch.mjs` (data tables; `--pages` for the two web pages) with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`. The CSO API needs no key and accepted this User-Agent.

| File | URL | Notes |
|---|---|---|
| `HPM09.csv.gz` | https://ws.cso.ie/public/api.restful/PxStat.Data.Cube_API.ReadDataset/HPM09/CSV/1.0/en | Residential Property Price Index, gzipped verbatim API response. 20,880 data rows: 4 statistics x 20 series x 261 months (January 2005 to September 2026). CSO metadata: last updated 2026-11-18, reason "Planned Routine Revision". |
| `HPM05.csv.gz` | https://ws.cso.ie/public/api.restful/PxStat.Data.Cube_API.ReadDataset/HPM05/CSV/1.0/en | Market-based Household Purchases of Residential Dwellings, gzipped verbatim API response (85 MB unzipped). 607,824 data rows: 4 statistics x 3 dwelling types x 3 dwelling statuses x 2 stamp duty events x 42 areas x 201 months (January 2010 to September 2026). Last updated 2026-11-18. |
| `sources.json` | | Retrieval date, row counts and the sha256 of each unzipped CSV, rewritten on every fetch. |
| `cso-copyright-policy.html` | https://www.cso.ie/en/aboutus/whoweare/copyrightpolicy/ | sha256 `aeed4c749d1236d6d7927e6cf73e6462e1595ae41cc4f3ee72334cd348f3c59d` |
| `cso-rppi-background-notes.html` | https://www.cso.ie/en/releasesandpublications/ep/p-rppi/residentialpropertypriceindexseptember2026/backgroundnotes/ | Background notes to the RPPI September 2026 release (18 November 2026). sha256 `6321551924caba37e4555370cac1bfb75db6ce46439aed73ce9b06fb18dc448a` |

## What the build keeps

- HPM09: everything. The CSO series label "<area> - <type>" (for example "National excluding Dublin - apartments") is split into `region` and `dwelling_type`; the four statistics (index, and percentage change over 1, 3 and 12 months) become columns. CSO publishes no value for the eleven Dublin-area and regional house series before January 2010 (empty cells).
- HPM05: stamp duty event "Filings" and dwelling status "All Dwelling Statuses" only; all 42 areas and 3 dwelling types; the four statistics (Volume of Sales, Value of Sales in Euro Million, Mean Sale Price and Median Price in Euro) become columns. Area "All" is written National. Mean and median are empty in the source exactly where volume is 0.
- Other tables considered: HPM07 (moving 12-month mean and median by area, no dwelling type) and HPM03 (by type of buyer) were left out to keep the dataset to two files. HPM04 returned HTTP 403 with an empty body (the same User-Agent got 200 for HPM03, HPM05, HPM07 and HPM09, so this is not a block on the User-Agent; probably a retired table).

## Definitions

From the background notes (archived above), quoted verbatim:

> The Residential Property Price Index (RPPI) is designed to measure the change in the average level of prices paid by households for residential properties sold in Ireland. The RPPI specifically excludes non-household purchases, non-market purchases and self-builds (i.e. where the land is purchased separately). The index is mix-adjusted to allow for the fact that different types of property are sold in different months.

> The principal data source is stamp duty returns made to the Revenue Commissioners.

> The base period for the RPPI is year 2015. Therefore, the RPPI answers the question: how much would it cost on average to purchase the same set of dwellings sold in 2015 in any given month? The annual index for the year 2015 is set to 100 and all preceding and subsequent price movements are expressed relative to this base.

> In order to mitigate short-term volatility in the series and highlight longer-term trends the published indices are smoothed using a double-exponential data smoothing technique.

> Executions refer to the month the property was legally transferred. Filings refer to the month the stamp duty return was submitted to the Revenue Commissioners. Execution statistics are the definitive guide to residential property sales. However, they are necessarily incomplete for a period (until all the relevant stamp duty returns have been filed). Execution statistics are preliminary and subject to revision until 12 months have elapsed. Filing statistics only represent administrative activity. However, filing statistics are not subject to revision and therefore may serve as useful lead indicators for broader developments in the residential property sector.

> Therefore, the RPPI results for the latest three months are provisional.

## Licence

From the CSO Copyright Policy, https://www.cso.ie/en/aboutus/whoweare/copyrightpolicy/ (archived above), quoted verbatim:

> The Government of Ireland holds the copyright for all material and statistics disseminated on this website unless otherwise noted.

> Statistical information on this website is accessible free of charge and licensed under Creative Commons Attribution (CC BY 4.0).

The PxStat metadata for both tables names the copyright holder as "Central Statistics Office, Ireland". Licensed here as CC-BY-4.0. Citation: Source: Central Statistics Office, Ireland, tables HPM09 and HPM05 (retrieved 2026-11-29). No CSO logo or graphics are included.
