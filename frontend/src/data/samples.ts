// Published load-development results used as sample data, so the analysis screens can be reviewed
// with real numbers. Every value below is copied from the cited page. Where a source gives only a
// string's average and SD (not each shot), shots are rebuilt so the string's average and SD match the
// published values (ES will not match exactly). Everything imported is tagged [sample] and can be removed.
import { db, save, remove, alive, type TableName } from './db';
import { CATALOG, CASE_BRANDS, GEN_CASES, caseItem, type CatalogItem } from '../catalog/catalog';

export const SAMPLE_TAG = '[sample]';
type C = [type: 'bullet' | 'powder' | 'primer' | 'case', manufacturer: string, name: string, weight?: number, dia?: number];
interface Step { charge: number; v?: number[]; avg?: number; sd?: number; n?: number; group?: number; label?: string; primer?: C; powder?: C }
export interface SampleSet {
  id: string; title: string; source: string; url: string; date: string; cartridge: string; rifle: string;
  bullet: C; powder: C; primer?: C; brass?: C; jump?: number; coal?: number; cbto?: number; distance?: number;
  note: string; steps: Step[];
}

const H4350: C = ['powder', 'Hodgdon', 'H4350'];
const SIX5 = '6.5 Creedmoor';
const one = (rows: [number, number][]) => rows.map(([charge, v]) => ({ charge, v: [v] }));

export const SAMPLE_SETS: SampleSet[] = [
  {
    id: 'paulk-260', title: 'Paul K · .260 Rem H4350 ladder (16 steps)', source: '6.5 Guys, 10 Round Load Development Ladder Test (reader results)', url: 'http://www.65guys.com/10-round-load-development-ladder-test/', date: '2017-08-31',
    cartridge: '.260 Remington', rifle: 'DTA .260 Rem, 26" barrel', bullet: ['bullet', 'Hornady', 'ELD Match 140 gr', 140, 0.264], powder: H4350, primer: ['primer', 'CCI', 'BR-2'], brass: ['case', 'Lapua', '.260 Remington brass'], jump: 0.02,
    note: 'One shot per charge, 0.1 gr steps.',
    steps: one([[41.5, 2750], [41.6, 2759], [41.7, 2771], [41.8, 2767], [41.9, 2776], [42.0, 2775], [42.1, 2792], [42.2, 2801], [42.3, 2808], [42.4, 2808], [42.5, 2817], [42.6, 2817], [42.7, 2822], [42.8, 2829], [42.9, 2825], [43.0, 2837]]),
  },
  {
    id: 'scott-65cm', title: 'Andrew Scott · 6.5 CM H4350 ladder', source: '6.5 Guys, 10 Round Load Development Ladder Test (reader results)', url: 'http://www.65guys.com/10-round-load-development-ladder-test/', date: '2018-03-11',
    cartridge: SIX5, rifle: '6.5 CM (rifle not stated)', bullet: ['bullet', 'Hornady', 'ELD Match 140 gr', 140, 0.264], powder: H4350, primer: ['primer', 'Winchester', 'WSR'], brass: ['case', 'Lapua', '6.5 Creedmoor brass'], coal: 2.82, distance: 100,
    note: 'One shot per charge, LabRadar, 45°F. Whole 10-shot string grouped 0.9" at 100 yd.',
    steps: one([[41.2, 2653], [41.4, 2662], [41.7, 2676], [41.9, 2694], [42.1, 2727], [42.3, 2731], [42.5, 2744], [42.7, 2746], [42.9, 2772], [43.1, 2786]]),
  },
  {
    id: 'brandon-65cm', title: 'Brandon · 6.5 CM Reloder 26 ladder', source: '6.5 Guys, 10 Round Load Development Ladder Test (reader results)', url: 'http://www.65guys.com/10-round-load-development-ladder-test/', date: '2018-03-07',
    cartridge: SIX5, rifle: '6.5 CM, 24" barrel', bullet: ['bullet', 'Hornady', 'ELD Match 147 gr', 147, 0.264], powder: ['powder', 'Alliant', 'Reloder 26'], coal: 2.86,
    note: 'One shot per charge. Poster noted slight ejector marks after 46.8 gr.',
    steps: one([[45.8, 2717], [46.0, 2829], [46.2, 2841], [46.4, 2822], [46.6, 2874], [46.8, 2844], [47.0, 2871], [47.2, 2849], [47.4, 2902], [47.6, 2932], [47.8, 2926], [48.0, 2922], [48.2, 2970], [48.4, 2976]]),
  },
  {
    id: 'dave-308', title: 'Dave Christmas · .308 Varget ladder', source: '6.5 Guys, 10 Round Load Development Ladder Test (reader results)', url: 'http://www.65guys.com/10-round-load-development-ladder-test/', date: '2017-07-30',
    cartridge: '.308 Winchester', rifle: 'Kimber Advanced Tactical .308, 24" barrel', bullet: ['bullet', 'Berger', '155.5 gr (model not stated)', 155.5, 0.308], powder: ['powder', 'Hodgdon', 'Varget'], primer: ['primer', 'Sellier & Bellot', 'Large Rifle'], brass: ['case', 'Remington', '.308 Winchester brass'],
    note: 'One shot per charge, fouled barrel, shot low to high. Remington brass on 2nd firing.',
    steps: one([[44.2, 2720.2], [44.4, 2718.3], [44.6, 2736.0], [44.8, 2752.9], [45.0, 2769.1], [45.2, 2762.4], [45.4, 2781.6], [45.6, 2798.2], [45.8, 2808.0], [46.0, 2829.9]]),
  },
  {
    id: 'tbowers-243', title: 'tbowers · .243 Win Reloder 26 ladder', source: '6.5 Guys, 10 Round Load Development Ladder Test (reader results)', url: 'http://www.65guys.com/10-round-load-development-ladder-test/', date: '2017-08-15',
    cartridge: '.243 Winchester', rifle: '.243 Win (rifle not stated)', bullet: ['bullet', 'Berger', 'VLD Hunting 105 gr', 105, 0.243], powder: ['powder', 'Alliant', 'Reloder 26'], distance: 200,
    note: 'One shot per charge, Magnetospeed, 200 yd.',
    steps: one([[45.5, 3030], [45.7, 3074], [45.9, 3069], [46.1, 3080], [46.3, 3082], [46.5, 3125], [46.7, 3150]]),
  },
  {
    id: 'olson-300wm', title: 'Jon Olson · .300 Win Mag IMR 7828 ladder', source: '6.5 Guys, 10 Round Load Development Ladder Test (reader results)', url: 'http://www.65guys.com/10-round-load-development-ladder-test/', date: '2017-11-15',
    cartridge: '.300 Winchester Magnum', rifle: 'Sako .300 WM, 24-3/8" sporter barrel', bullet: ['bullet', 'Barnes', 'LRX 175 gr', 175, 0.308], powder: ['powder', 'IMR', 'IMR 7828'], brass: ['case', 'Nosler', '.300 Win Mag brass'], jump: 0.02,
    note: 'One shot per charge, Magnetospeed V3, rifle cooled between strings. Nosler brass 3x fired.',
    steps: one([[75.3, 2971], [75.5, 2947], [75.7, 2925], [75.9, 2934], [76.1, 2977], [76.3, 3013], [76.5, 3011], [76.7, 3009], [76.9, 3030], [77.1, 3009], [77.3, 3020]]),
  },
  ...([['N560', 'Vihtavuori', 'N560', [[48.2, 2765], [48.4, 2847], [48.6, 2885], [48.8, 2878], [49.0, 2877], [49.2, 2901], [49.4, 2914], [49.6, 2942], [49.8, 2945], [50.0, 2966]]],
    ['RL19', 'Alliant', 'Reloder 19', [[49.4, 2898], [49.6, 2911], [49.8, 2950], [50.0, 2944], [50.2, 2974], [50.4, 2992], [50.6, 3013], [50.8, 3026], [51.0, 3046], [51.2, 3056]]],
    ['RL22', 'Alliant', 'Reloder 22', [[48.0, 2869], [48.2, 2871], [48.4, 2920], [48.6, 2942], [48.8, 2943], [49.0, 2944], [49.2, 2951], [49.4, 2998], [49.6, 2989], [49.8, 2993]]]] as const)
    .map(([k, m, p, rows]) => ({
      id: `duane-swede-${k}`, title: `Duane · 6.5x55 ${p} ladder`, source: '6.5 Guys, 10 Round Load Development Ladder Test (reader results)', url: 'http://www.65guys.com/10-round-load-development-ladder-test/', date: '2017-09-26',
      cartridge: '6.5x55 Swedish', rifle: 'Barrett 6.5x55, 24" barrel', bullet: ['bullet', 'BIB', '135 gr', 135, 0.264] as C, powder: ['powder', m, p] as C,
      note: 'Same rifle and bullet, three powders, one shot per charge.', steps: one(rows as unknown as [number, number][]),
    })),
  ...([['223', '.223 Remington', 'Savage M110 Carbon Predator .223', ['bullet', 'Hornady', 'BTHP Match 68 gr', 68, 0.224], ['powder', 'Hodgdon', 'Benchmark'], ['primer', 'Remington', '7½ Benchrest (SR)'], ['case', 'IMI', '.223 Remington brass'],
    [[21.9, 2582, 35.6, 0.904], [22.3, 2642, 30.2, 1.104], [23.1, 2778.11, 23.9, 1.089], [23.5, 2848.1, 32.1, 1.371]]],
  ['65cm', SIX5, 'Ruger American Gen 2 6.5 CM', ['bullet', 'Hornady', 'ELD-X 143 gr', 143, 0.264], H4350, ['primer', 'Winchester', 'WLR'], ['case', 'Hornady', '6.5 Creedmoor brass'],
    [[39.1, 2485, 11.4, 1.108], [39.7, 2498, 18.4, 1.695], [40.6, 2572, 14.9, 1.457], [41.5, 2625, 19.7, 1.114]]],
  ['3006', '.30-06 Springfield', 'Remington 710 .30-06', ['bullet', 'Hornady', 'InterBond 150 gr', 150, 0.308], ['powder', 'IMR', 'IMR 4350'], ['primer', 'CCI', 'Large Rifle'], ['case', 'Federal', '.30-06 brass'],
    [[55.1, 2669, 22.8, 3.75], [55.9, 2711, 25.8, 3.215], [56.6, 2758, 20.2, 3.636], [56.9, 2754, 17.8, 4.244]]]] as const)
    .map(([k, cart, rifle, bullet, powder, primer, brass, rows]) => ({
      id: `freel-${k}`, title: `Outdoor Life · ${cart} 30-shot samples`, source: 'Tyler Freel, "Rifle Nodes 101", Outdoor Life', url: 'https://www.outdoorlife.com/guns/rifle-nodes/', date: '2024-04-01',
      cartridge: cart, rifle, bullet: bullet as unknown as C, powder: powder as unknown as C, primer: primer as unknown as C, brass: brass as unknown as C, distance: 100,
      note: '30 shots per charge. Published average and SD; shots rebuilt to match. Group = published extreme spread in inches; the article does not state distance, so 100 yd is assumed.',
      steps: (rows as unknown as number[][]).map(([charge, avg, sd, group]) => ({ charge, avg, sd, n: 30, group })),
    })),
  {
    id: 'ldv2-65cm', title: 'Load Development v2 · 6.5 CM H4350 (35 shots/charge)', source: 'Load Development v2 (PDF, April 2022), Table 2', url: 'https://storage.googleapis.com/wzukusers/user-33607572/documents/627aa957424246239bb5fe1bbb1204bf/Load%20Development%20v2.pdf', date: '2022-04-01',
    cartridge: SIX5, rifle: '6.5 CM (rifle not stated)', bullet: ['bullet', 'Generic', 'Cup-and-core 140 gr', 140, 0.264], powder: H4350,
    note: '32–35 shots per charge. Published mean and SD; shots rebuilt to match.',
    steps: [[40.0, 2683.7, 11.2, 35], [41.2, 2765.4, 7.9, 35], [41.6, 2781.1, 8.0, 35], [41.9, 2798.8, 9.3, 35], [42.2, 2825.7, 9.2, 34], [42.5, 2839.7, 11.0, 32]].map(([charge, avg, sd, n]) => ({ charge, avg, sd, n })),
  },
  {
    id: 'as-6bra-primers', title: 'AccurateShooter · 6 BRA primer test at 500 yd', source: 'AccurateShooter Daily Bulletin, Primer Comparison Testing with 6 BRA at 500 Yards', url: 'https://bulletin.accurateshooter.com/2019/04/primer-comparison-testing-with-6-bra-at-500-yards/', date: '2019-04-01',
    cartridge: '6mm BRA', rifle: '6 BRA (rifle not stated)', bullet: ["bullet", "Bart's Custom Bullets", 'Hammer 105 gr', 105, 0.243], powder: ['powder', 'Hodgdon', 'H4895'], distance: 500,
    note: 'Same load (31.1 gr H4895), only the primer changes. 4 shots each; shots rebuilt from published velocity and SD.',
    steps: ([['Remington', '7½ Benchrest', 2955, 4.0, 1.985], ['Federal', '205M', 2951, 4.8, 2.2], ['Sellier & Bellot', 'Small Rifle', 2950, 5.9, 1.673], ['CCI', '450', 2947, 6.6, 2.341], ['CCI', '400', 2950, 1.3, 1.253], ['CCI', 'BR-4', 2949, 6.9, 1.275]] as const)
      .map(([m, p, avg, sd, group]) => ({ charge: 31.1, avg, sd, n: 4, group, label: `${m} ${p}`, primer: ['primer', m, p] as C })),
  },
  {
    id: 'long-primers', title: 'Primer Study · 6mm-250 AI, BR-2 vs 215M with 3 powders', source: 'the-long-family.com, Primer Study', url: 'http://www.the-long-family.com/primer_study.htm', date: '2026-11-29',
    cartridge: '6mm-250 Ackley Improved', rifle: '6-250 AI (pressure-instrumented)', bullet: ['bullet', 'Sierra', 'MatchKing HPBT 107 gr', 107, 0.243], powder: ['powder', 'IMR', 'IMR 4895'], brass: ['case', 'Norma', '22-250 brass (fireformed)'], coal: 2.7,
    note: 'Publication date not stated (session dated on import). 5 shots per combination, Oehler 35P. Same rifle and bullet; primer changes within each powder. Shots rebuilt from published mean and SD.',
    steps: ([[['powder', 'IMR', 'IMR 4895'], 35, 'BR-2', 2978, 16], [['powder', 'IMR', 'IMR 4895'], 35, '215M', 2988, 6],
      [H4350, 40, 'BR-2', 3084, 31], [H4350, 40, '215M', 3112, 25],
      [['powder', 'Hodgdon', 'H4831SC'], 43.5, 'BR-2', 3074, 30], [['powder', 'Hodgdon', 'H4831SC'], 43.5, '215M', 3175, 11]] as const)
      .map(([powder, charge, p, avg, sd]) => ({ charge, avg, sd, n: 5, powder: powder as unknown as C, primer: ['primer', p === 'BR-2' ? 'CCI' : 'Federal', p === 'BR-2' ? 'BR-2' : 'Gold Medal 215M'] as C, label: `${(powder as unknown as C)[2]} · ${p}` })),
  },
  {
    id: 'mdt-308', title: 'MDT · .308 Varget verification (20 shots)', source: 'MDT, Custom Remington 700 .308 Build – Load Development, Part 3', url: 'https://mdttac.com/us/blog/custom-remington-700-308-build-load-development-inside-mdt-part-3', date: '2026-11-29',
    cartridge: '.308 Winchester', rifle: 'Remington 700 .308, 20" International Barrels 1:10', bullet: ['bullet', 'Berger', 'OTM Tactical 175 gr', 175, 0.308], powder: ['powder', 'Hodgdon', 'Varget'], primer: ['primer', 'Federal', 'Gold Medal 210M'], brass: ['case', 'Lapua', '.308 Winchester brass'], coal: 2.82, distance: 100,
    note: 'Publication date not stated (session dated on import). 20 shots at 44.2 gr: avg 2618, SD 9.7. Two 10-shot groups (1.239" and 0.800"); distance not stated, 100 yd assumed. Shots rebuilt from published average and SD.',
    steps: [{ charge: 44.2, avg: 2618, sd: 9.7, n: 10, group: 1.239, label: '10-shot group 1' }, { charge: 44.2, avg: 2618, sd: 9.7, n: 10, group: 0.8, label: '10-shot group 2' }],
  },
];

/** n shots whose sample mean and SD equal avg and sd (evenly spread normal quantiles, fixed shuffle). */
export function rebuildShots(avg: number, sd: number, n: number): number[] {
  if (n < 2) return [avg];
  const q = (p: number): number => { // inverse normal (Acklam approximation)
    const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
    const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
    const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
    const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
    const pl = 0.02425;
    if (p < pl) { const t = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * t + c[1]) * t + c[2]) * t + c[3]) * t + c[4]) * t + c[5]) / ((((d[0] * t + d[1]) * t + d[2]) * t + d[3]) * t + 1); }
    if (p > 1 - pl) return -q(1 - p);
    const t = p - 0.5, r = t * t;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * t / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  };
  const z = Array.from({ length: n }, (_, i) => q((i + 0.5) / n));
  const order = z.map((_, i) => (i * 7 + 3) % n); // deterministic shuffle so shot order isn't sorted
  const zs = order.map((i) => z[i]);
  const m = zs.reduce((s, x) => s + x, 0) / n;
  const s = Math.sqrt(zs.reduce((t, x) => t + (x - m) ** 2, 0) / (n - 1));
  return zs.map((x) => Math.round((avg + ((x - m) / s) * sd) * 10) / 10);
}

const tagged = (notes?: string) => !!notes && notes.includes(SAMPLE_TAG);
const norm = (x?: string) => (x || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

// Sample names that the library spells differently.
const ALIAS: Record<string, string> = {
  'Federal|Gold Medal 210M': '210M Gold Medal Match', 'Federal|Gold Medal 215M': '215M Gold Medal Match',
  'Remington|7½ Benchrest (SR)': '7 1/2 BR', 'Remington|7½ Benchrest': '7 1/2 BR', 'CCI|Large Rifle': 'LARGE RIFLE PRIMERS',
};

/** Library entry for a sample component, so samples show as linked instead of "Not linked". */
export function matchCatalog([type, mfr, name, w, dia]: C): CatalogItem | undefined {
  if (type === 'case') {
    const cart = name.replace(/\s*brass$/i, '');
    if (cart === name) return undefined;
    const it = caseItem(mfr, cart);
    return GEN_CASES.find((x) => x.key === it.key) || (CASE_BRANDS.some((b) => norm(b) === norm(mfr)) ? it : undefined);
  }
  const same = CATALOG.filter((i) => i.type === type && norm(i.manufacturer) === norm(mfr));
  const want = norm(ALIAS[`${mfr}|${name}`] || name);
  const exact = same.find((i) => norm(i.product_name) === want);
  if (exact || type !== 'bullet' || !w || !dia) return exact;
  const words = name.toLowerCase().split(/[^a-z0-9-]+/).filter((x) => x && x !== 'gr' && !/^[\d.]+$/.test(x));
  if (!words.length) return undefined;
  return same.find((i) => i.weight_grains === w && i.bullet_diameter_inches && Math.abs(i.bullet_diameter_inches - dia) < 0.0015 && words.every((x) => i.product_name.toLowerCase().includes(x)));
}

/** Reuse the user's own matching component if they have one; otherwise add a library-linked sample component. */
async function sampleComponent(c: C, mine: { id: string; type: string; manufacturer?: string; product_name: string; catalog_key?: string }[]) {
  const item = matchCatalog(c);
  const own = mine.find((m) => m.type === c[0] && ((item && m.catalog_key === item.key) || norm(`${m.manufacturer}${m.product_name}`) === norm(`${c[1]}${c[2]}`)));
  if (own) return own.id;
  const base = { type: c[0], manufacturer: c[1], product_name: c[2], weight_grains: c[3], bullet_diameter_inches: c[4], notes: `${SAMPLE_TAG} Sample component` };
  if (!item) return save('components', { ...base, is_quick_add: true });
  const { key, manufacturer, product_name, caliber_or_size, weight_grains, bullet_diameter_inches, bullet_type } = item;
  return save('components', { ...base, manufacturer, product_name, caliber_or_size, weight_grains, bullet_diameter_inches, bullet_type, catalog_key: key, is_quick_add: false });
}

export async function hasSampleData() {
  return (await db.range_sessions.toArray()).some((r) => !r.deleted_at && tagged(r.notes));
}

export async function importSamples(onProgress?: (msg: string) => void) {
  await removeSamples();
  const compIds = new Map<string, string>();
  const mine = alive(await db.components.toArray()).filter((r) => !tagged(r.notes));
  const comp = async (c?: C) => {
    if (!c) return undefined;
    const key = c.join('|');
    if (!compIds.has(key)) compIds.set(key, await sampleComponent(c, mine));
    return compIds.get(key);
  };
  const rifleIds = new Map<string, string>();
  for (const set of SAMPLE_SETS) {
    onProgress?.(set.title);
    const src = `${SAMPLE_TAG} ${set.source} — ${set.url}`;
    if (!rifleIds.has(set.rifle)) rifleIds.set(set.rifle, await save('rifles', { name: `Sample · ${set.rifle}`, cartridge: set.cartridge, notes: src }));
    const rifle_id = rifleIds.get(set.rifle)!;
    const [bullet_id, base_powder, base_primer, case_id] = [await comp(set.bullet), await comp(set.powder), await comp(set.primer), await comp(set.brass)];
    const session = await save('range_sessions', { rifle_id, session_date: set.date, range_name: `Sample · ${set.title}`, notes: `${src}\n${set.note}` });
    for (const [i, st] of set.steps.entries()) {
      const powder_id = st.powder ? await comp(st.powder) : base_powder;
      const primer_id = st.primer ? await comp(st.primer) : base_primer;
      const powderName = (st.powder || set.powder)[2];
      const load = await save('load_recipes', {
        rifle_id, cartridge: set.cartridge, bullet_id, powder_id, primer_id, case_id, powder_charge_grains: st.charge,
        bullet_jump_inches: set.jump, cartridge_overall_length_inches: set.coal, base_to_ogive_inches: set.cbto, intended_use: 'Load development',
        name: `Sample · ${set.cartridge} ${powderName} ${st.charge} gr${st.label ? ` · ${st.label}` : ''}`, notes: src,
      });
      const fs = await save('firing_strings', { range_session_id: session, load_recipe_id: load, label: st.label || `${st.charge} gr`, target_distance_yards: set.distance, group_size_inches: st.group, notes: src });
      const v = st.v || rebuildShots(st.avg!, st.sd!, st.n!);
      for (const [k, mv] of v.entries()) await save('shots', { firing_string_id: fs, shot_number: k + 1, muzzle_velocity_fps: mv, is_excluded: false, source: 'manual', notes: st.v ? undefined : 'Rebuilt from published avg/SD' });
      if (i === 0) await save('library_notes', { title: `Sample source: ${set.title}`, body: set.note, source_type: 'saved_reference', source_url: set.url, cartridge: set.cartridge, tags: `${SAMPLE_TAG} sample` });
    }
  }
}

export async function removeSamples() {
  const sessions = alive(await db.range_sessions.toArray()).filter((r) => tagged(r.notes));
  const strings = alive(await db.firing_strings.toArray()).filter((f) => tagged(f.notes) || sessions.some((s) => s.id === f.range_session_id));
  const ids = new Set(strings.map((f) => f.id));
  const shots = alive(await db.shots.toArray()).filter((q) => ids.has(q.firing_string_id));
  const del = async (t: TableName, rows: { id: string }[]) => { for (const r of rows) await remove(t, r.id); };
  await del('shots', shots);
  await del('firing_strings', strings);
  await del('range_sessions', sessions);
  await del('load_recipes', alive(await db.load_recipes.toArray()).filter((r) => tagged(r.notes)));
  await del('rifles', alive(await db.rifles.toArray()).filter((r) => tagged(r.notes)));
  await del('components', alive(await db.components.toArray()).filter((r) => tagged(r.notes)));
  await del('library_notes', alive(await db.library_notes.toArray()).filter((r) => tagged(r.tags)));
}
