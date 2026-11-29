Irish residential property prices from the Central Statistics Office (CSO), month by month. The main file is CSO's Residential Property Price Index (RPPI) from January 2005, base year 2015 = 100, for all residential properties, houses and apartments, nationally, in Dublin and outside Dublin, plus house indices for the four Dublin areas and seven regions outside Dublin from 2010. The second file gives the number, total value, mean and median price of homes bought by households at market prices each month from January 2010, by region, county and dwelling type. Both come from Revenue stamp duty returns. Latest month: September 2026 (published 18 November 2026).

## What stands out

Irish property prices are well past their boom peak. In September 2026 the national RPPI stood at 210.5 (2015 = 100), 28.7% above its April 2007 peak of 163.6 and 2.87 times its March 2013 trough of 73.4, a rise of 186.8%. Between the peak and the trough prices fell by 55.1%. The index first passed its 2007 peak in July 2022, and September 2026 is the highest value since the series began in 2005.

Dublin has risen less: its index (179.8) is 12.4% above its February 2007 peak, against 32.2% outside Dublin (242.9 against 183.7 in May 2007). The median price of a home bought by a household and filed with Revenue in September 2026 was €415,000 nationally, against €140,000 in March 2013.

These are CSO's figures recomputed from the published, rounded index; CSO's own release (probably using unrounded values) gives the rise from the 2013 trough as 186.9%. The latest three months are provisional.

## Data

`data/residential-property-price-index.csv`: one row per month, area and dwelling type (CSO table HPM09). 20 series, January 2005 to September 2026, 5,220 rows.

- `date`: the month, written as its first day (YYYY-MM-01).
- `region`: National, Dublin, National excluding Dublin (CSO's "Rest of Ireland"); the Dublin areas Dublin City, Dun Laoghaire-Rathdown, Fingal and South Dublin; and the regions outside Dublin Border (Cavan, Donegal, Leitrim, Monaghan, Sligo), Midland (Laois, Longford, Offaly, Westmeath), West (Galway, Mayo, Roscommon), Mid-East (Kildare, Louth, Meath, Wicklow), Mid-West (Clare, Limerick, Tipperary), South-East (Carlow, Kilkenny, Waterford, Wexford) and South-West (Cork, Kerry).
- `dwelling_type`: `all` (all residential properties), `houses` or `apartments`. National, Dublin and outside Dublin have all three; the Dublin areas and the regions have houses only (CSO: too few apartment sales for a breakdown).
- `index`: the RPPI, base year 2015 = 100. CSO: it "answers the question: how much would it cost on average to purchase the same set of dwellings sold in 2015 in any given month?" Empty for the eleven Dublin-area and regional house indices before January 2010, which CSO does not publish.
- `change_1m_pct`, `change_3m_pct`, `change_12m_pct`: percentage changes over 1, 3 and 12 months, as CSO publishes them. They can differ by up to 0.2 points from a change worked out from the rounded `index`, presumably because CSO computes them before rounding.

`data/household-purchases.csv`: one row per month, area and dwelling type (CSO table HPM05), January 2010 to September 2026, 42 areas x 3 dwelling types, 25,326 rows.

- `date`: the month the stamp duty return was filed with the Revenue Commissioners (CSO "Filings"), written as its first day. This is not the month of sale. CSO: "Filing statistics only represent administrative activity. However, filing statistics are not subject to revision". CSO also publishes the same figures by month of sale ("Executions"), which are definitive but revised for 12 months; they are not included here.
- `region`: `National` (CSO's "All"), one of CSO's eight RPPI regions (Border Excluding Louth, Midland, West, Dublin, Mid-East including Louth, Mid-West including South Tipperary, South-East excluding South Tipperary, South-West) or one of the counties and cities within them, named as CSO names them. The regions sum to National and the counties to their region.
- `dwelling_type`: `all`, `houses` or `apartments`. Houses plus apartments equal all.
- `volume`: number of dwellings bought by households at market prices (new and existing).
- `value_eur_million`: their total value, in millions of euro.
- `mean_price_eur`: value divided by volume, in euro.
- `median_price_eur`: the median price, in euro. Empty, with the mean, in the 435 rows where no dwellings were bought (small counties, apartments).

## Caveats

- **The index is not a price.** It measures change in the price of a fixed mix of dwellings (a hedonic, mix-adjusted index using floor area, dwelling type, location and neighbourhood deprivation), and CSO smooths it: "the published indices are smoothed using a double-exponential data smoothing technique". Mean and median prices move with the mix of what sells.
- **Market-based household purchases only.** CSO: "The RPPI specifically excludes non-household purchases, non-market purchases and self-builds". A purchase counts as a household one when the buyer's first name is recorded on the stamp duty return. CSO: only returns with a satisfactory match to both a Building Energy Rating and the GeoDirectory ("currently 75% of all returns") are used in the index.
- **Provisional months.** Stamp duty returns are due within 44 days of sale, so CSO revises the index for the latest three months. The monthly refresh picks up the revisions.
- **Small areas are noisy.** CSO: the regional and Dublin-area house indices "are based on relatively low levels of transactions and can exhibit significant volatility". Monthly medians for small counties rest on a few dozen sales.
- **Dwelling type is partly imputed** in the purchase figures: CSO says "In approximately one in every four cases, the dwelling type has been imputed", so house and apartment splits are estimates.
- **CSO's headline median is a 12-month median** (for example €400,000 in the 12 months to September 2026, table HPM07). The medians here are for single months of filings.
- Region names follow each CSO table, so they differ slightly between the two files (for example Border in the index, Border Excluding Louth in the purchases; Dun Laoghaire-Rathdown and Dún Laoghaire-Rathdown).

## Source and licence

Central Statistics Office (CSO), Ireland, retrieved through the keyless PxStat API:

- Table HPM09, Residential Property Price Index: https://ws.cso.ie/public/api.restful/PxStat.Data.Cube_API.ReadDataset/HPM09/CSV/1.0/en (on the CSO database: https://data.cso.ie/table/HPM09)
- Table HPM05, Market-based Household Purchases of Residential Dwellings: https://ws.cso.ie/public/api.restful/PxStat.Data.Cube_API.ReadDataset/HPM05/CSV/1.0/en (https://data.cso.ie/table/HPM05)
- Definitions and method: CSO Residential Property Price Index release page, https://www.cso.ie/en/statistics/prices/residentialpropertypriceindex/, and the background notes to the September 2026 release.

Licence: Creative Commons Attribution 4.0 (CC BY 4.0). CSO says: "Statistical information on this website is accessible free of charge and licensed under Creative Commons Attribution (CC BY 4.0)." (https://www.cso.ie/en/aboutus/whoweare/copyrightpolicy/). Attribution: Source: Central Statistics Office, Ireland, tables HPM09 and HPM05. DataHub reshaped the tables (one row per month, area and dwelling type; filings and all dwelling statuses only for the purchases) and changed no values.

This dataset is updated monthly: a GitHub Actions job runs `scripts/fetch.mjs` and `scripts/build.mjs` twice a month and commits any change, after checks that houses plus apartments equal all, that counties sum to regions and regions to National, that mean prices equal value over volume, and that CSO's percentage changes match the index.
