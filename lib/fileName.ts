export function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'card';
}

export function buildOutputName(keyword: string, index: number) {
  const base = slugify(keyword || 'card');
  return `${base}_${String(index + 1).padStart(3, '0')}.jpg`;
}

export function buildZipName(keyword: string) {
  const base = slugify(keyword || 'card');
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${base}_cards_${y}${m}${d}.zip`;
}
