export function normalizeComparableText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .normalize('NFD')
    .replace(/n\u0303/gi, 'ñ')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/[¿?¡!.,;:()[\]{}"'’“”]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSpanishEntry(value: unknown): string {
  return normalizeComparableText(value).replace(/^(el|la|los|las|un|una|unos|unas)\s+/, '');
}
