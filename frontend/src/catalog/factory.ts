// Factory (boxed) rifle ammunition product lines, from each maker's site or current retail listings (Nov 2026).
// Names only: bullet weight, box velocity and lot come from the user's box.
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
export const FACTORY_BRANDS = Object.keys(FACTORY_LINES);
export const factoryName = (l: { ammo_brand?: string; ammo_product?: string; ammo_bullet?: string }) => [l.ammo_brand, l.ammo_product, l.ammo_bullet].filter(Boolean).join(' ');
