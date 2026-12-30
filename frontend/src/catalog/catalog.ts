// Starter reference library: product names and physical specs only (no load data).
// Users pick from here, or quick-add their own item and link it later.
export interface Cartridge { name: string; bullet_dia?: number; aliases?: string[] }
export const CARTRIDGES: Cartridge[] = [
  { name: '.17 HMR', bullet_dia: 0.172 }, { name: '.17 Remington', bullet_dia: 0.172 }, { name: '.17 Remington Fireball', bullet_dia: 0.172, aliases: ['17 rem fireball'] }, { name: '.22 LR', bullet_dia: 0.223 }, { name: '.22 WMR', bullet_dia: 0.224 },
  { name: '.204 Ruger', bullet_dia: 0.204 }, { name: '.223 Remington', bullet_dia: 0.224, aliases: ['223', '.223 rem', '5.56', '5.56 nato', '223 wylde'] },
  { name: '.22-250 Remington', bullet_dia: 0.224 }, { name: '22 Creedmoor', bullet_dia: 0.224 }, { name: '.224 Valkyrie', bullet_dia: 0.224 },
  { name: '6mm ARC', bullet_dia: 0.243 }, { name: '6mm Creedmoor', bullet_dia: 0.243, aliases: ['6 creedmoor', '6mm cm'] }, { name: '6mm Dasher', bullet_dia: 0.243 },
  { name: '6mm BR Norma', bullet_dia: 0.243 }, { name: '6mm GT', bullet_dia: 0.243 }, { name: '.243 Winchester', bullet_dia: 0.243, aliases: ['243', '243 win'] },
  { name: '6.5 Grendel', bullet_dia: 0.264 }, { name: '6.5 Creedmoor', bullet_dia: 0.264, aliases: ['6.5 cm', '6.5cm', '6.5 creed', '65cm'] },
  { name: '6.5 PRC', bullet_dia: 0.264 }, { name: '6.5x55 Swedish', bullet_dia: 0.264 }, { name: '6.5-284 Norma', bullet_dia: 0.264 },
  { name: '.260 Remington', bullet_dia: 0.264 }, { name: '26 Nosler', bullet_dia: 0.264 }, { name: '.27 Nosler', bullet_dia: 0.277 }, { name: '6.8 Western', bullet_dia: 0.277 },
  { name: '.270 Winchester', bullet_dia: 0.277, aliases: ['270', '270 win'] }, { name: '.270 WSM', bullet_dia: 0.277 },
  { name: '7mm-08 Remington', bullet_dia: 0.284 }, { name: '7mm PRC', bullet_dia: 0.284 }, { name: '7mm Remington Magnum', bullet_dia: 0.284, aliases: ['7mm rem mag', '7 rem mag'] },
  { name: '7mm Remington SAUM', bullet_dia: 0.284, aliases: ['7 saum', '7mm rem saum', '7mm saum'] }, { name: '7x64mm Brenneke', bullet_dia: 0.284, aliases: ['7x64 brenneke', '7x64'] },
  { name: '28 Nosler', bullet_dia: 0.284 }, { name: '.280 Ackley Improved', bullet_dia: 0.284 },
  { name: '.300 AAC Blackout', bullet_dia: 0.308, aliases: ['300 blk', '300 blackout'] }, { name: '.308 Winchester', bullet_dia: 0.308, aliases: ['308', '308 win', '7.62x51', '7.62 nato'] },
  { name: '.30-06 Springfield', bullet_dia: 0.308, aliases: ['30-06', '3006'] }, { name: '.300 Winchester Magnum', bullet_dia: 0.308, aliases: ['300 win mag', '300wm'] },
  { name: '.300 PRC', bullet_dia: 0.308 }, { name: '.300 WSM', bullet_dia: 0.308 }, { name: '.300 Norma Magnum', bullet_dia: 0.308 },
  { name: '7.62x39', bullet_dia: 0.311, aliases: ['7.62x39mm'] }, { name: '.338 Lapua Magnum', bullet_dia: 0.338 }, { name: '.338 Winchester Magnum', bullet_dia: 0.338 },
  { name: '.350 Legend', bullet_dia: 0.355 }, { name: '.375 H&H Magnum', bullet_dia: 0.375 }, { name: '.45-70 Government', bullet_dia: 0.458 },
  { name: '9mm Luger', bullet_dia: 0.355, aliases: ['9mm', '9x19'] }, { name: '.40 S&W', bullet_dia: 0.4 }, { name: '10mm Auto', bullet_dia: 0.4 },
  { name: '.357 Magnum', bullet_dia: 0.357 }, { name: '.44 Magnum', bullet_dia: 0.429 }, { name: '.45 ACP', bullet_dia: 0.451 },
  // More factory (commercial) chamberings.
  { name: '.17 WSM', bullet_dia: 0.172 }, { name: '.22 Hornet', bullet_dia: 0.224 }, { name: '.222 Remington', bullet_dia: 0.224, aliases: ['222 rem'] }, { name: '.222 Remington Magnum', bullet_dia: 0.224, aliases: ['222 rem magnum'] }, { name: '.220 Swift', bullet_dia: 0.224 }, { name: '.221 Remington Fireball', bullet_dia: 0.224 },
  { name: '22 Nosler', bullet_dia: 0.224 }, { name: '22 ARC', bullet_dia: 0.224 }, { name: '5.7x28mm', bullet_dia: 0.224, aliases: ['5.7x28', '5.7'] },
  { name: '6mm Remington', bullet_dia: 0.243 }, { name: '.240 Weatherby Magnum', bullet_dia: 0.243, aliases: ['240 wby'] }, { name: '6mm PPC', bullet_dia: 0.243 },
  { name: '.25-06 Remington', bullet_dia: 0.257, aliases: ['25-06'] }, { name: '.257 Roberts', bullet_dia: 0.257, aliases: ['257 roberts +p'] }, { name: '.257 Weatherby Magnum', bullet_dia: 0.257, aliases: ['257 wby', '257 wby mag'] }, { name: '25 Creedmoor', bullet_dia: 0.257 },
  { name: '6.5x47 Lapua', bullet_dia: 0.264 }, { name: '6.5-300 Weatherby Magnum', bullet_dia: 0.264, aliases: ['6.5-300 wby'] }, { name: '.264 Winchester Magnum', bullet_dia: 0.264, aliases: ['264 win mag', '264 winchester mag'] }, { name: '6.5 Weatherby RPM', bullet_dia: 0.264 },
  { name: '6.8 SPC', bullet_dia: 0.277, aliases: ['6.8 remington spc'] }, { name: '.277 Fury', bullet_dia: 0.277, aliases: ['6.8x51'] }, { name: '.270 Weatherby Magnum', bullet_dia: 0.277, aliases: ['270 wby', '270 wby magnum'] },
  { name: '.280 Remington', bullet_dia: 0.284, aliases: ['280', '280 rem'] }, { name: '7x57 Mauser', bullet_dia: 0.284, aliases: ['7mm mauser'] }, { name: '7mm WSM', bullet_dia: 0.284 }, { name: '7mm STW', bullet_dia: 0.284 },
  { name: '7mm Remington Ultra Magnum', bullet_dia: 0.284, aliases: ['7mm rum'] }, { name: '7mm Weatherby Magnum', bullet_dia: 0.284, aliases: ['7mm wby'] },
  { name: '.30-30 Winchester', bullet_dia: 0.308, aliases: ['30-30'] }, { name: '.30 Carbine', bullet_dia: 0.308 }, { name: '.300 H&H Magnum', bullet_dia: 0.308, aliases: ['300 h&h'] },
  { name: '.300 Remington Ultra Magnum', bullet_dia: 0.308, aliases: ['300 rum'] }, { name: '.300 Weatherby Magnum', bullet_dia: 0.308, aliases: ['300 wby', '300 wby magnum'] }, { name: '.30-378 Weatherby Magnum', bullet_dia: 0.308, aliases: ['30-378', '30-378 wby magnum'] },
  { name: '.300 Remington SAUM', bullet_dia: 0.308, aliases: ['300 saum'] }, { name: '30 Nosler', bullet_dia: 0.308 }, { name: ".300 HAM'R", bullet_dia: 0.308 },
  { name: '7.62x54R', bullet_dia: 0.311 }, { name: '.303 British', bullet_dia: 0.311 }, { name: '8mm Mauser', bullet_dia: 0.323, aliases: ['8x57', '8x57 is', '8x57 js mauser'] }, { name: '8mm Remington Magnum', bullet_dia: 0.323 }, { name: '.325 WSM', bullet_dia: 0.323 },
  { name: '.338 Federal', bullet_dia: 0.338 }, { name: '.338 Remington Ultra Magnum', bullet_dia: 0.338, aliases: ['338 rum'] }, { name: '.340 Weatherby Magnum', bullet_dia: 0.338, aliases: ['340 wby'] },
  { name: '33 Nosler', bullet_dia: 0.338 }, { name: '.338 ARC', bullet_dia: 0.338 }, { name: '8.6 Blackout', bullet_dia: 0.338 },
  { name: '.35 Remington', bullet_dia: 0.358 }, { name: '.35 Whelen', bullet_dia: 0.358 }, { name: '.350 Remington Magnum', bullet_dia: 0.358 }, { name: '.358 Winchester', bullet_dia: 0.358 }, { name: '.360 Buckhammer', bullet_dia: 0.358 },
  { name: '9.3x62', bullet_dia: 0.366, aliases: ['9.3x62 mauser'] }, { name: '.375 Ruger', bullet_dia: 0.375 }, { name: '.375 Remington Ultra Magnum', bullet_dia: 0.375, aliases: ['375 rem ultra mag', '375 rum'] },
  { name: '.416 Rigby', bullet_dia: 0.416 }, { name: '.416 Remington Magnum', bullet_dia: 0.416 },
  { name: '.400 Legend', bullet_dia: 0.4005 }, { name: '.444 Marlin', bullet_dia: 0.429 }, { name: '.450 Bushmaster', bullet_dia: 0.452 }, { name: '.458 SOCOM', bullet_dia: 0.458 }, { name: '.458 Winchester Magnum', bullet_dia: 0.458 },
  { name: '.458 Lott', bullet_dia: 0.458 }, { name: '.470 Nitro Express', bullet_dia: 0.474 }, { name: '.500 Nitro Express', bullet_dia: 0.51 },
  { name: '.380 ACP', bullet_dia: 0.355, aliases: ['380 auto'] }, { name: '.357 SIG', bullet_dia: 0.355 }, { name: '.38 Special', bullet_dia: 0.357, aliases: ['38 spl'] },
  { name: '.41 Remington Magnum', bullet_dia: 0.41, aliases: ['41 mag'] }, { name: '.44 Special', bullet_dia: 0.429 }, { name: '.45 Colt', bullet_dia: 0.452, aliases: ['45 long colt'] },
  { name: '.454 Casull', bullet_dia: 0.452 }, { name: '.460 S&W Magnum', bullet_dia: 0.452 }, { name: '.500 S&W Magnum', bullet_dia: 0.5 },
];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]/g, '').replace(/^\./, '');
export function canonicalCartridge(input?: string): string | undefined {
  if (!input) return undefined;
  const n = norm(input);
  const hit = CARTRIDGES.find((c) => norm(c.name) === n || c.aliases?.some((a) => norm(a) === n));
  return hit?.name || input.trim();
}
export const sameCartridge = (a?: string, b?: string) => !!a && !!b && norm(canonicalCartridge(a)!) === norm(canonicalCartridge(b)!);

export type CatalogType = 'bullet' | 'powder' | 'primer' | 'case';
export interface CatalogItem { g1?: number; g7?: number; burn_rank?: number; form?: string; key: string; type: CatalogType; manufacturer: string; product_name: string; caliber_or_size?: string; weight_grains?: number; bullet_diameter_inches?: number; bullet_type?: string }

// Bullets: [manufacturer, line, type, diameter, weights[]]
const B: [string, string, string, number, number[]][] = [
  ['Hornady', 'ELD Match', 'Match', 0.224, [52, 73, 75, 80, 88]], ['Hornady', 'ELD Match', 'Match', 0.243, [80, 108]],
  ['Hornady', 'ELD Match', 'Match', 0.264, [100, 123, 130, 140, 147]], ['Hornady', 'ELD Match', 'Match', 0.277, [145]],
  ['Hornady', 'ELD Match', 'Match', 0.284, [162, 180]], ['Hornady', 'ELD Match', 'Match', 0.308, [155, 168, 178, 195, 208, 225]],
  ['Hornady', 'ELD-X', 'Hunting', 0.243, [90, 103]], ['Hornady', 'ELD-X', 'Hunting', 0.264, [120, 143]], ['Hornady', 'ELD-X', 'Hunting', 0.277, [145]],
  ['Hornady', 'ELD-X', 'Hunting', 0.284, [150, 162, 175]], ['Hornady', 'ELD-X', 'Hunting', 0.308, [178, 200, 212]],
  ['Hornady', 'A-Tip Match', 'Match', 0.264, [135, 153]], ['Hornady', 'A-Tip Match', 'Match', 0.308, [176, 230, 250]],
  ['Hornady', 'V-MAX', 'Varmint', 0.224, [35, 40, 50, 53, 55]], ['Hornady', 'InterLock SP', 'Hunting', 0.308, [150, 165, 180]],
  ['Hornady', 'XTP', 'Handgun', 0.355, [115, 124, 147]], ['Hornady', 'XTP', 'Handgun', 0.357, [125, 158]],
  ['Sierra', 'MatchKing HPBT', 'Match', 0.224, [52, 69, 77, 80]], ['Sierra', 'MatchKing HPBT', 'Match', 0.243, [107]],
  ['Sierra', 'MatchKing HPBT', 'Match', 0.264, [123, 130, 140, 142]], ['Sierra', 'MatchKing HPBT', 'Match', 0.308, [155, 168, 175, 190, 220]],
  ['Sierra', 'Tipped MatchKing', 'Match', 0.224, [69, 77]], ['Sierra', 'Tipped MatchKing', 'Match', 0.264, [130, 140]], ['Sierra', 'Tipped MatchKing', 'Match', 0.308, [175, 195]],
  ['Sierra', 'GameChanger', 'Hunting', 0.264, [130, 140]], ['Sierra', 'GameKing SBT', 'Hunting', 0.308, [150, 165, 180]],
  ['Berger', 'Hybrid Target', 'Match', 0.224, [80.5, 85.5, 88]], ['Berger', 'Hybrid Target', 'Match', 0.243, [105, 109]],
  ['Berger', 'Hybrid Target', 'Match', 0.264, [130, 140, 144]], ['Berger', 'Hybrid Target', 'Match', 0.284, [180]], ['Berger', 'Hybrid Target', 'Match', 0.308, [185, 200.20, 215, 230]],
  ['Berger', 'VLD Hunting', 'Hunting', 0.243, [95, 105]], ['Berger', 'VLD Hunting', 'Hunting', 0.264, [130, 140]], ['Berger', 'VLD Hunting', 'Hunting', 0.284, [168, 180]], ['Berger', 'VLD Hunting', 'Hunting', 0.308, [168, 185, 210]],
  ['Berger', 'Elite Hunter', 'Hunting', 0.264, [135, 156]], ['Berger', 'Elite Hunter', 'Hunting', 0.284, [175, 195]], ['Berger', 'Elite Hunter', 'Hunting', 0.308, [205, 245]],
  ['Nosler', 'RDF', 'Match', 0.224, [70, 77, 85]], ['Nosler', 'RDF', 'Match', 0.264, [130, 140]], ['Nosler', 'RDF', 'Match', 0.308, [175, 210]],
  ['Nosler', 'AccuBond', 'Hunting', 0.264, [129, 140]], ['Nosler', 'AccuBond', 'Hunting', 0.277, [130, 140]], ['Nosler', 'AccuBond', 'Hunting', 0.284, [140, 160]], ['Nosler', 'AccuBond', 'Hunting', 0.308, [150, 165, 180]],
  ['Nosler', 'AccuBond Long Range', 'Hunting', 0.264, [142]], ['Nosler', 'AccuBond Long Range', 'Hunting', 0.284, [168, 175]], ['Nosler', 'AccuBond Long Range', 'Hunting', 0.308, [190, 210]],
  ['Nosler', 'Partition', 'Hunting', 0.277, [130, 150]], ['Nosler', 'Partition', 'Hunting', 0.308, [150, 165, 180]], ['Nosler', 'Ballistic Tip', 'Hunting', 0.243, [55, 70, 95]],
  ['Barnes', 'TTSX', 'Hunting', 0.264, [120, 127]], ['Barnes', 'TTSX', 'Hunting', 0.277, [130]], ['Barnes', 'TTSX', 'Hunting', 0.284, [139, 150]], ['Barnes', 'TTSX', 'Hunting', 0.308, [150, 168, 180]],
  ['Barnes', 'LRX', 'Hunting', 0.264, [127]], ['Barnes', 'LRX', 'Hunting', 0.308, [175, 190]], ['Barnes', 'Match Burner', 'Match', 0.308, [175]],
  ['Lapua', 'Scenar-L', 'Match', 0.243, [105]], ['Lapua', 'Scenar-L', 'Match', 0.264, [120, 136]], ['Lapua', 'Scenar-L', 'Match', 0.308, [155, 175]], ['Lapua', 'Scenar', 'Match', 0.338, [250, 300]],
  ['Cutting Edge', 'MTH', 'Hunting', 0.264, [115, 130]], ['Cutting Edge', 'MTH', 'Hunting', 0.308, [150, 180]],
  ['Speer', 'Gold Dot', 'Handgun', 0.355, [115, 124, 147]], ['Speer', 'Hot-Cor SP', 'Hunting', 0.308, [150, 165, 180]],
  ['Sierra', 'Sports Master JHP', 'Handgun', 0.355, [115, 125]], ['Hornady', 'HAP', 'Handgun', 0.355, [115, 121, 125]],  // Federal component bullets, per federalpremium.com/reloading/bullets (29 products, Nov 2026).
  ['Federal', 'Terminal Ascent', 'Hunting', 0.264, [130]], ['Federal', 'Terminal Ascent', 'Hunting', 0.277, [136]], ['Federal', 'Terminal Ascent', 'Hunting', 0.284, [155]], ['Federal', 'Terminal Ascent', 'Hunting', 0.308, [175, 200]],
  ['Federal', 'Trophy Bonded Tip', 'Hunting', 0.277, [130, 140]], ['Federal', 'Trophy Bonded Tip', 'Hunting', 0.284, [140, 160]], ['Federal', 'Trophy Bonded Tip', 'Hunting', 0.308, [165, 180]], ['Federal', 'Trophy Bonded Tip', 'Hunting', 0.338, [200]],
  ['Federal', 'Fusion', 'Hunting', 0.224, [90]], ['Federal', 'Fusion', 'Hunting', 0.264, [140]], ['Federal', 'Fusion', 'Hunting', 0.277, [130, 150]], ['Federal', 'Fusion', 'Hunting', 0.284, [140, 160, 175]], ['Federal', 'Fusion', 'Hunting', 0.308, [150, 180]],
  ['Federal', 'Trophy Bonded Bear Claw', 'Hunting', 0.375, [250, 300]], ['Federal', 'Trophy Bonded Bear Claw', 'Hunting', 0.416, [400]], ['Federal', 'Trophy Bonded Bear Claw', 'Hunting', 0.474, [500]],
  ['Federal', 'Trophy Bonded Sledgehammer Solid', 'Hunting', 0.375, [300]], ['Federal', 'Trophy Bonded Sledgehammer Solid', 'Hunting', 0.416, [400]], ['Federal', 'Trophy Bonded Sledgehammer Solid', 'Hunting', 0.458, [500]], ['Federal', 'Trophy Bonded Sledgehammer Solid', 'Hunting', 0.474, [500]],
];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const bullets: CatalogItem[] = B.flatMap(([m, line, t, d, ws]) => ws.map((w) => ({ key: `bullet:${slug(m)}:${slug(line)}:${d}:${w}`, type: 'bullet' as const, manufacturer: m, product_name: `${line} ${w} gr`, caliber_or_size: `${d.toFixed(3)}"`, weight_grains: w, bullet_diameter_inches: d, bullet_type: t })));

const P: [string, string[]][] = [
  ['Hodgdon', ['H4350', 'H4831SC', 'H1000', 'Retumbo', 'Varget', 'H4895', 'CFE 223', 'Benchmark', 'H335', 'Superformance', 'H322', 'H414', 'Titegroup', 'CFE Pistol', 'H110']],
  ['IMR', ['IMR 4064', 'IMR 4166', 'IMR 4350', 'IMR 4451', 'IMR 7977', 'IMR 8208 XBR', 'IMR 4895', 'IMR 7828']],
  ['Alliant', ['Reloder 15', 'Reloder 16', 'Reloder 23', 'Reloder 26', 'Reloder 22', 'Reloder 17', 'Power Pro 2000-MR', 'Power Pro Varmint', 'Bullseye', 'Unique', '2400', 'Sport Pistol', 'Power Pistol']],
  ['Vihtavuori', ['N133', 'N140', 'N150', 'N160', 'N165', 'N170', 'N550', 'N555', 'N560', 'N565', '3N37', 'N320']],
  ['Winchester', ['StaBall 6.5', 'StaBall HD', 'Winchester 748', 'Winchester 760', 'Winchester 231', 'Winchester 296']],
  ['Ramshot', ['Hunter', 'Magnum', 'Big Game', 'TAC', 'Enforcer']],
  ['Accurate', ['Accurate 2230', 'Accurate 2520', 'Accurate 4064', 'Accurate 4350', 'Accurate No. 5']],
  ['Norma', ['Norma 203B', 'Norma URP', 'Norma MRP']],
  ['Shooters World', ['Precision', 'Long Rifle', 'Match Rifle']],
];
const powders: CatalogItem[] = P.flatMap(([m, ns]) => ns.map((n) => ({ key: `powder:${slug(m)}:${slug(n)}`, type: 'powder' as const, manufacturer: m, product_name: n })));

const PR: [string, string, string][] = [
  ['CCI', 'BR-4', 'Small Rifle'], ['CCI', '400', 'Small Rifle'], ['CCI', '450', 'Small Rifle Magnum'], ['CCI', '41', 'Small Rifle (5.56 NATO)'],
  ['CCI', 'BR-2', 'Large Rifle'], ['CCI', '200', 'Large Rifle'], ['CCI', '250', 'Large Rifle Magnum'], ['CCI', '500', 'Small Pistol'], ['CCI', '300', 'Large Pistol'],
  ['Federal', '205M Gold Medal Match', 'Small Rifle'], ['Federal', '205', 'Small Rifle'], ['Federal', '210M Gold Medal Match', 'Large Rifle'], ['Federal', '210', 'Large Rifle'],
  ['Federal', '215M Gold Medal Match', 'Large Rifle Magnum'], ['Federal', '100', 'Small Pistol'], ['Federal', '150', 'Large Pistol'],
  ['Winchester', 'WSR', 'Small Rifle'], ['Winchester', 'WLR', 'Large Rifle'], ['Winchester', 'WLRM', 'Large Rifle Magnum'], ['Winchester', 'WSP', 'Small Pistol'],
  ['Remington', '7 1/2 BR', 'Small Rifle'], ['Remington', '9 1/2', 'Large Rifle'], ['Remington', '9 1/2M', 'Large Rifle Magnum'],
  ['Murom', 'KVB-223M', 'Small Rifle'], ['Murom', 'KVB-7', 'Large Rifle'], ['Fiocchi', 'Small Pistol', 'Small Pistol'],
];
const primers: CatalogItem[] = PR.map(([m, n, sz]) => ({ key: `primer:${slug(m)}:${slug(n)}`, type: 'primer' as const, manufacturer: m, product_name: n, caliber_or_size: sz }));

export const CASE_BRANDS = ['Lapua', 'Peterson', 'Alpha Munitions', 'Starline', 'Hornady', 'Norma', 'Nosler', 'Winchester', 'Federal', 'Remington', 'ADG', 'Gunwerks', 'Lake City', 'Mixed / range pickup'];
export const caseItem = (brand: string, cartridge: string): CatalogItem => ({ key: `case:${slug(brand)}:${slug(cartridge)}`, type: 'case', manufacturer: brand, product_name: `${cartridge} brass`, caliber_or_size: cartridge });

import GEN from './generated.json';
type G = { bullets: { manufacturer: string; line: string; d: number; w: number; t?: string; g1?: number; g7?: number }[]; powders: { manufacturer: string; name: string; use?: string; form?: string; rank?: number }[]; primers: { manufacturer: string; name: string; size?: string }[]; cases: { manufacturer: string; cartridge: string; notes?: string }[] };
const g = GEN as unknown as G;
const genBullets: CatalogItem[] = g.bullets.map((b) => ({ key: `bullet:${slug(b.manufacturer)}:${slug(b.line)}:${b.d}:${b.w}`, type: 'bullet', manufacturer: b.manufacturer, product_name: `${b.line} ${b.w} gr`, caliber_or_size: `${b.d.toFixed(3)}"`, weight_grains: b.w, bullet_diameter_inches: b.d, bullet_type: b.t, g1: b.g1, g7: b.g7 }));
const genPowders: CatalogItem[] = g.powders.map((p) => ({ key: `powder:${slug(p.manufacturer)}:${slug(p.name)}`, type: 'powder', manufacturer: p.manufacturer, product_name: p.name, caliber_or_size: p.use || undefined, form: p.form || undefined, burn_rank: p.rank || undefined }));
const genPrimers: CatalogItem[] = g.primers.map((p) => ({ key: `primer:${slug(p.manufacturer)}:${slug(p.name)}`, type: 'primer', manufacturer: p.manufacturer, product_name: p.name, caliber_or_size: p.size || undefined }));
export const GEN_CASES: CatalogItem[] = g.cases.map((c) => ({ ...caseItem(c.manufacturer, c.cartridge), bullet_type: c.notes || undefined }));
const merge = (...lists: CatalogItem[][]) => { const m = new Map<string, CatalogItem>(); lists.flat().forEach((i) => m.set(i.key, { ...m.get(i.key), ...i })); return [...m.values()]; };
export const CATALOG: CatalogItem[] = merge(bullets, genBullets, powders, genPowders, primers, genPrimers);
export const CATALOG_COUNTS = { bullets: CATALOG.filter((i) => i.type === 'bullet').length, powders: CATALOG.filter((i) => i.type === 'powder').length, primers: CATALOG.filter((i) => i.type === 'primer').length, cases: GEN_CASES.length };
export function searchCatalog(type: CatalogType, q: string, opts?: { diameter?: number; cartridge?: string; limit?: number }): CatalogItem[] {
  if (type === 'case') {
    const c = opts?.cartridge || '';
    const words0 = q.toLowerCase().split(/\s+/).filter(Boolean);
    const specific = GEN_CASES.filter((i) => !c || sameCartridge(i.caliber_or_size, c));
    const generic = c ? CASE_BRANDS.filter((b) => !specific.some((x) => x.manufacturer === b)).map((b) => caseItem(b, c)) : [];
    return [...specific, ...generic].filter((i) => words0.every((w) => `${i.manufacturer} ${i.product_name}`.toLowerCase().includes(w))).slice(0, opts?.limit ?? 60);
  }
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return CATALOG.filter((i) => i.type === type && (!opts?.diameter || !i.bullet_diameter_inches || Math.abs(i.bullet_diameter_inches - opts.diameter) < 0.0015) && words.every((w) => `${i.manufacturer} ${i.product_name} ${i.caliber_or_size || ''} ${i.bullet_type || ''}`.toLowerCase().includes(w))).slice(0, opts?.limit ?? 60);
}
let CUSTOM: Cartridge[] = [];
export const setCustomCartridges = (c: Cartridge[]) => { CUSTOM = c; };
/** Which cartridge a brass product is for: its saved cartridge, or read from its name (e.g. "22-250 brass (fireformed)"). */
export function brassCartridge(c: { caliber_or_size?: string; product_name?: string }): string | undefined {
  const known = [...CARTRIDGES, ...CUSTOM];
  const find = (t?: string) => { if (!t) return; const n = norm(t); if (n.length < 3) return; return known.find((k) => norm(k.name) === n || k.aliases?.some((a) => norm(a) === n)) || known.find((k) => norm(k.name).startsWith(n)); };
  if (c.caliber_or_size) return find(c.caliber_or_size)?.name || c.caliber_or_size.trim();
  const rest = (c.product_name || '').replace(/\(.*?\)/g, ' ').replace(/\b(brass|cases?|once[- ]fired|new|fire ?formed|nickel|unprimed|primed)\b/gi, ' ').trim();
  const hit = find(rest);
  if (hit) return hit.name;
  const n = norm(rest);
  return known.flatMap((k) => [k.name, ...(k.aliases || [])].map((a) => [k.name, norm(a)] as const)).filter(([, a]) => a.length >= 3 && n.includes(a)).sort((x, y) => y[1].length - x[1].length)[0]?.[0];
}
export const cartridgeDiameter = (c?: string) => [...CARTRIDGES, ...CUSTOM].find((x) => x.name === canonicalCartridge(c))?.bullet_dia;
