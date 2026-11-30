// A–Z with numbers in number order ("Load 2" before "Load 10", "65.0" before "65.3"), ignoring case.
const col = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
export const byText = <T,>(f: (x: T) => string | undefined | null) => (a: T, b: T) => col.compare(f(a) || '', f(b) || '');
export const sortBy = <T,>(xs: T[], f: (x: T) => string | undefined | null) => [...xs].sort(byText(f));
