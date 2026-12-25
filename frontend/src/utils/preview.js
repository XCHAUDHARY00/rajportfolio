// Use smaller previews only for matching immutable upload IDs. New uploads
// and the full-size gallery always keep the URL supplied by the API.
const previews = import.meta.glob('../assets/*.webp', { eager: true, import: 'default' });

export function preview(url, sizes) {
  const id = url?.match(/\/([a-f0-9]{32})_/i)?.[1];
  const small = previews[`../assets/${id}-640.webp`];
  const large = previews[`../assets/${id}-1280.webp`];
  if (!small) return { src: url };
  if (!large) return { src: small };
  return { src: large, srcSet: `${small} 640w, ${large} 1280w`, sizes };
}
