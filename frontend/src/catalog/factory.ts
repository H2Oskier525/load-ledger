// Factory (boxed) rifle ammunition product lines collected from each maker's catalog:
// Sources: federalpremium.com/rifle, hornady.com/ammunition/rifle,
// remington.com/rifle, winchester.com/Products/Ammunition/Rifle,
// barnesbullets.com/ammunition and the Barnes master ballistics chart,
// plus nosler.com's 2026 catalog.
import SKUS from './factory-skus.json';

export interface FactorySku { brand: string; line: string; cartridge: string; bullet: string; weight_gr: number; velocity_fps: number; item: string }
// Factory rifle ammunition from Barnes, Federal, Hornady, Nosler, Remington and Winchester,
// collected from each maker's product listings in December 2026. velocity_fps is the maker's
// published test-barrel figure, not a reading from your rifle.
export const FACTORY_SKUS = SKUS as FactorySku[];
export const FACTORY_MAKERS = [...new Set(FACTORY_SKUS.map((s) => s.brand))].sort();
export const factoryMakerList = FACTORY_MAKERS.length > 1 ? `${FACTORY_MAKERS.slice(0, -1).join(', ')} and ${FACTORY_MAKERS[FACTORY_MAKERS.length - 1]}` : FACTORY_MAKERS[0];
export const factorySkuName = (s: FactorySku) => `${s.brand} ${s.line} ${s.cartridge} ${s.weight_gr} gr`;
// Item numbers are only unique within a brand, so links and React keys use a brand|item key.
export const factorySkuKey = (s: Pick<FactorySku, 'brand' | 'item'>) => `${s.brand}|${s.item}`;
const SKU_BY_KEY = new Map(FACTORY_SKUS.map((s) => [factorySkuKey(s), s]));
export const skuById = (key?: string | null) => {
  if (!key) return undefined;
  const exact = SKU_BY_KEY.get(key);
  if (exact) return exact;
  // Old links carried the item number alone. Resolve only when one brand owns that number.
  const matches = FACTORY_SKUS.filter((s) => s.item === key);
  return matches.length === 1 ? matches[0] : undefined;
};
export const FACTORY_LINES: Record<string, string[]> = {
  Hornady: ['Precision Hunter', 'ELD Match', 'Outfitter', 'American Whitetail', 'Superformance', 'Superformance Varmint', 'Varmint Express', 'Custom', 'Match', 'BLACK', 'American Gunner', 'Frontier', 'Critical Defense'],
  Federal: ['Gold Medal Sierra MatchKing', 'Gold Medal Berger', 'Terminal Ascent', 'ELD-X', 'Trophy Bonded Tip', 'Trophy Copper', 'Fusion Rifle', 'Fusion Tipped Rifle', 'Fusion MSR', 'Power-Shok', 'American Eagle', 'American Eagle Rifle Suppressor', 'Federal Subsonic'],
  Winchester: ['Deer Season XP', 'Expedition Big Game', 'Expedition Big Game Long Range', 'Copper Impact', 'Ballistic Silvertip', 'Power-Point', 'Power Max Bonded', 'Super-X', 'Supreme Long Range', 'Match', 'Super Match', 'Super Suppressed', 'Varmint X', 'USA', 'USA Ready'],
  Remington: ['Core-Lokt', 'Core-Lokt Tipped', 'Premier Match', 'UMC'],
  Nosler: ['Trophy Grade', 'Trophy Grade Long Range', 'Trophy Grade Safari', 'Match Grade', 'Ballistic Tip Hunting', 'Ballistic Tip Varmint', 'Expansion Tip', 'Varmageddon', 'Whitetail Country', 'NoslerCustom'],
  Berger: ['Elite Hunter', 'Long Range Hybrid Target', 'Hybrid Target'],
  Barnes: ['VOR-TX Rifle', 'VOR-TX LR', 'VOR-TX Safari', 'VOR-TX RR', 'VOR-TX EURO', 'VOR-TX', 'Precision Match', 'Harvest Collection', 'Steward Collection', 'Reserve', 'Multi-Purpose', 'Pioneer', 'Suppressor Series'],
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
