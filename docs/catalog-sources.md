# Built-in catalog sources

The built-in reference library contains product names and physical specifications only. It does not contain charge weights, velocities, or other load data. Specifications and ballistic coefficients are transcribed from the publishers below and should be checked against current manufacturer literature before use.

Collected December 2026. Manufacturer pages and PDFs can change after that date.

Detailed notes below cover the brands added in the December 2026 component expansion. Earlier catalog rows came from the manufacturer sites and burn-rate charts previously noted in the app.

## Coverage

The catalog now has 15 manufacturers in each component category. The table lists the full coverage; detailed source notes are provided for the brands added in this expansion.

| Category | Manufacturers |
| --- | --- |
| Bullets | Barnes, Berger, Cutting Edge, Federal, Hammer Bullets, Hornady, Lapua, Norma, Nosler, PPU, Remington, Sierra, Speer, Swift, Winchester |
| Powders | Accurate, ADI, Alliant, Baschieri & Pellagri, Hodgdon, IMR, Lovex, Norma, Ramshot, Reload Swiss, Shooters World, Somchem, Vectan, Vihtavuori, Winchester |
| Primers | CCI, Campro, Cheddite, Federal, Fiocchi, Ginex, MAGTECH AMMUNITION, Murom, Nobel Sport, PMC, RWS, Remington, Sellier & Bellot, White River Energetics, Winchester |
| Brass | ADG, ADI, Alpha Munitions, Gunwerks, Hornady, Lapua, Norma, Nosler, PPU, Peterson, RWS, Remington, SAKO, Starline, Winchester |

## Bullets

| Manufacturer | Rows | Source | Notes |
| --- | ---: | --- | --- |
| Norma | 46 | [Norma hunting bullets](https://www.norma-ammunition.com/products/components/hunting-bullets) | Diameter and weight were derived from the official product titles where the page metadata omitted them. Product-line names were normalized to Bondstrike, Ecostrike, Oryx, Tipstrike, Tipstrike Varmint, Vulkan, Alaska, FMJ, Full Metal Jacket Boat Tail, and Soft Point. Metric calibers were converted to inch bullet diameters. |
| PPU | 109 | [PPU 2023 catalog](https://www.prvipartizan.com/download/PPU_2023.pdf) | Bullet diameter, weight, and G1 BC come from the catalog tables. Expanding and solid bullets are tagged Hunting; hollow-point match bullets are tagged Match; full-metal-jacket and full-profile-jacket bullets are tagged Other. |
| Remington | 31 | [Remington handloading bullets](https://www.remington.com/handloading/bullets/) | Bullet diameter, weight, and G1 BC come from the official product pages. The .45-caliber 300 gr Semi-Jacketed Hollow Point is tagged Hunting. |
| Swift | 80 | [Swift product data](https://www.swiftbullets.com/products.json?limit=250) and [Swift Bullets](https://www.swiftbullets.com/) | One row per published weight and diameter. A-Frame, A-Frame Heavy Rifle, A-Frame Lever Action, Scirocco, Break-Away Solids, and Zephyr Long Range Hunting are kept as separate product lines. Break-Away Solids do not publish a G1 BC, so that field is absent rather than zero. |
| Winchester | 38 | [Winchester component bullets](https://winchester.com/Products/Ammunition/Components/Bullets) | The source lists 39 component records, but two SKUs (`WB762147N` and `WB762MC147`) describe the same .308 147 gr full-metal-jacket bullet. They share one catalog key, so the catalog keeps one row. |

## Powders

New powder rows intentionally omit `rank`. The existing catalog order and Hodgdon burn-rate positions are unchanged. When the library is sorted by burn rate, unranked powders sort after ranked powders instead of receiving an invented position.

| Manufacturer | Rows | Source | Notes |
| --- | ---: | --- | --- |
| ADI | 24 | [ADI powder equivalents](https://www.adiworldclass.com.au/powder-equivalents/) | Product names only. The source does not classify every powder as rifle, pistol, shotgun, or multi-use, so use and form are absent rather than guessed. The source combines `AS30N/APS350` and `AS50N/APS450` in single table cells; the catalog keeps each name as a separate row so a reloader can record whichever label is on the container. `Bench Mark1` is displayed as `Bench Mark 1`. |
| Baschieri & Pellagri | 9 | [B&P powders](https://new-powders.baschieri-pellagri.com/), [MB powder page](https://www.baschieri-pellagri.com/en/polveri/polveri/mb/1/index.aspx), and [B&P centerfire reloading guide](https://www.baschieri-pellagri.com/wp-content/uploads/2024/04/reloading-guide-centerfire-2023.pdf) | MB X 32 and MB X 36 are the current MB line; the page describes them as medium- and slow-burning powders for medium-heavy and heavy loads. The BP source states that the series has three pistol powders (BP 100, BP 102, BP 103) and four rifle powders (BP 106, BP 107, BP 108, BP 109). |
| Lovex | 23 | [Lovex reloading guide](https://explosia.cz/app/uploads/2016/11/reloading_Lovex_EN.pdf) | Use and form are recorded where the guide states them. A blank form means the source used a grain shape that is not one of the app's three form choices, such as a disc. |
| Reload Swiss | 13 | [Reload Swiss products](https://www.reload-swiss.com/en/product/products) | The source identifies each product as pistol, rifle, or multi-use. RS30 is omitted because the official page says it was removed from the portfolio in 2025. |
| Somchem | 12 | [Somchem propellants](https://www.somchemreload.com/propellants) | Powder form is recorded from the official descriptions. The source does not state a use classification, so use is left blank. |
| Vectan | 21 | [Vectan powder range](https://www.vectan.fr/UK/range-of-powders) | Use and form are recorded for the Ba, Tubal, and A-series powders. The source groups the Sp series as double-base spherical or flattened powder but does not assign an individual use classification, so both fields are blank for those rows. |

## Primers

| Manufacturer | Rows | Source | Notes |
| --- | ---: | --- | --- |
| Cheddite | 3 | [Cheddite primers](https://www.chedditeitaly.it/en/components/primers/) | Clerinox CX50, CX1000, and CX2000 primers, cataloged as 209 shotshell primers. |
| Ginex | 6 | [Ginex products](https://www.ginex.com.ba/Product.htm) | The official site covers a broad industrial and military catalog. Only the six standard reloading primers were added: Small Pistol, Small Pistol Magnum, Small Rifle, Large Pistol, Large Pistol Magnum, and Large Rifle. |
| Nobel Sport | 3 | [Nobel Sport shotgun primers](https://www.nobelsportitalia.com/en/shotgun-primers/) | Type 209/688, 209/686, and 209/684. |
| PMC | 1 | [USA Reloads PMC listing](https://usareloads.com/product/pmc-small-rifle-magnum-primers/) | PMC's official site does not publish a standalone component-primer catalog. The Small Rifle Magnum entry is therefore based on a retailer listing and should be checked against current PMC packaging. |
| Sellier & Bellot | 5 | [Sellier & Bellot primers](https://www.sellierbellot.us/products/primers/) | Small Pistol, Small Pistol Magnum, Small Rifle, Large Pistol, and Large Rifle Boxer primers. The 4,4 and 5,3 designations are part of each official product name. |

## Brass

Only cartridge names already in the app's canonical cartridge list are added. Noncanonical wildcats and proprietary names are skipped so brass can be matched to the cartridges used by builds and loads.

| Manufacturer | Rows | Source | Notes |
| --- | ---: | --- | --- |
| ADG | 23 | [ADG brass cartridge cases](https://atlasdg.com/product-category/brass-cartridge-cases/) | 29 products were reviewed. Six are not canonical in this app and were skipped: 6.5 SAUM, 338 Edge, 7-6.5 PRCW, 7-300 PRC, 6 UM, and 338 Norma Magnum. |
| Gunwerks | 14 | [Gunwerks brass](https://www.gunwerks.com/shop/gunwerks-brass-50-count-24923) | 15 cartridge variants were reviewed. 7 LRM is not canonical in this app and was skipped. |
| PPU | 41 | [PPU 2023 catalog](https://www.prvipartizan.com/download/PPU_2023.pdf) | Cartridge names were mapped to the app's canonical spelling, including 40 Smith & Wesson to .40 S&W, 44 Remington Magnum to .44 Magnum, 44 Smith & Wesson Special to .44 Special, 45 Auto to .45 ACP, 6,5mm Grendel to 6.5 Grendel, 6,8mm Remington SPC to 6.8 SPC, and 300 ACC Blackout to .300 AAC Blackout. |

## Catalog rules

- Bullet keys are `bullet:{manufacturer}:{line}:{diameter}:{weight}`.
- Powder keys are `powder:{manufacturer}:{name}`.
- Primer keys are `primer:{manufacturer}:{name}`.
- Case keys are `case:{manufacturer}:{cartridge}`.
- Names are lowercased and reduced to ASCII letters, digits, and hyphens for the key.
- One row is stored per distinct product. Rows that would produce the same key are merged by the catalog compiler.
- Bullet diameters are stored in inches and weights in grains.
- G1 and G7 values are stored only when the publisher gives them. A missing BC is not the same as a BC of zero.
- Brass rows are reference products. The app adds the manufacturer's brand and the canonical cartridge name; it does not claim that every listed cartridge is in stock.
