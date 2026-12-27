export function assetUrl(path) {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  const cleaned = path.replace(/^\.?\//, '');
  return `${import.meta.env.BASE_URL}${cleaned}`;
}
