// Factory (boxed) rifle ammunition product lines, from each maker's site or current retail listings (Nov 2026).
// Names only for most makers: bullet weight, box velocity and lot come from the user's box.
import SKUS from './factory-skus.json';

export interface FactorySku { brand: string; line: string; cartridge: string; bullet: string; weight_gr: number; velocity_fps: number; item: string }
// Federal rifle ammunition, collected from federalpremium.com product listings in December 2026.
// velocity_fps is the maker's published test-barrel figure, not a reading from your rifle.
export const FACTORY_SKUS = SKUS as FactorySku[];
export const factorySkuName = (s: FactorySku) => `${s.brand} ${s.line} ${s.cartridge} ${s.weight_gr} gr`;
export const skuById = (item?: string | null) => FACTORY_SKUS.find((s) => s.item === item);
export const FACTORY_LINES: Record<string, string[]> = {
  Hornady: ['Precision Hunter', 'ELD Match', 'Outfitter', 'American Whitetail', 'Superformance', 'Superformance Varmint', 'Varmint Express', 'Custom', 'Match', 'BLACK', 'American Gunner', 'Frontier', 'Critical Defense'],
  Federal: ['Gold Medal Sierra MatchKing', 'Gold Medal Berger', 'Terminal Ascent', 'ELD-X', 'Trophy Bonded Tip', 'Trophy Copper', 'Fusion Rifle', 'Fusion Tipped Rifle', 'Fusion MSR', 'Power-Shok', 'American Eagle', 'American Eagle Rifle Suppressor', 'Federal Subsonic'],
  Winchester: ['Deer Season XP', 'Expedition Big Game', 'Expedition Big Game Long Range', 'Copper Impact', 'Ballistic Silvertip', 'Power-Point', 'Power Max Bonded', 'Super-X', 'Supreme Long Range', 'Match', 'Super Match', 'Super Suppressed', 'Varmint X', 'USA', 'USA Ready'],
  Remington: ['Core-Lokt', 'Core-Lokt Tipped', 'Premier Match', 'UMC'],
  Nosler: ['Trophy Grade', 'Trophy Grade Long Range', 'Match Grade', 'Ballistic Tip Hunting', 'Expansion Tip', 'Varmageddon', 'NoslerCustom'],
  Berger: ['Elite Hunter', 'Long Range Hybrid Target', 'Hybrid Target'],
  Barnes: ['VOR-TX', 'VOR-TX LR', 'VOR-TX Safari', 'Precision Match', 'Suppressor Series'],
  'Sig Sauer': ['Elite Hunter Tipped', 'Elite Match Grade', 'Elite Copper Hunting'],
  Norma: ['Bondstrike', 'Oryx', 'Tipstrike', 'Ecostrike', 'Whitetail', 'Golden Target', 'ODIN'],
  'Black Hills': ['Black Hills Gold', 'Match', 'Honey Badger'],
  Lapua: ['Scenar', 'Naturalis'],
};
// Scraped lines join the hand-kept list so product-line suggestions stay current.
for (const sku of FACTORY_SKUS) {
  const lines = (FACTORY_LINES[sku.brand] ??= []);
  if (!lines.includes(sku.line)) lines.push(sku.line);
}
export const FACTORY_BRANDS = Object.keys(FACTORY_LINES);
export const factoryName = (l: { ammo_brand?: string; ammo_product?: string }, bullet?: string) => [l.ammo_brand, l.ammo_product, bullet].filter(Boolean).join(' ');
