import createCard from './card.js';
import { getHitUrl } from '../../scripts/search/streamx-search-inline.js';

// The shared card uses HTML templates, so escape indexed text before passing it in.
function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

function safeUrl(value, base = window.location.origin) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value, base);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export default function renderProduct(item, contentBaseUrl) {
  // eslint-disable-next-line no-underscore-dangle
  const payload = item._source?.payload || {};
  const fields = payload.fields || {};
  const name = payload.name || payload.title || fields.name || 'View product';
  const base = safeUrl(contentBaseUrl) || window.location.origin;
  const image = [payload.primaryImage?.url, payload.mainImage, fields.primaryImage?.url,
    fields.mainImage, fields.imageUrl, fields.image?.url, fields.image]
    .map((value) => safeUrl(value, base)).find(Boolean) || '';
  const price = payload.price || fields.price;
  const slug = payload.slug || payload.urlSafeName || fields.slug;
  const url = slug ? `/products/${encodeURIComponent(slug)}.html` : safeUrl(getHitUrl(item));
  const card = createCard({
    name: escapeText(name),
    primaryImage: { url: escapeText(image) },
    price: price?.value === undefined ? undefined : { value: escapeText(price.value) },
    slug: '',
  });
  const img = card.querySelector('img');
  if (image) {
    img.alt = name;
    img.decoding = 'async';
    img.addEventListener('error', () => img.remove(), { once: true });
  } else {
    img.remove();
  }
  const link = card.querySelector('a');
  if (url) link.href = url;
  else link.removeAttribute('href');
  link.setAttribute('aria-label', `View ${name}`);
  const tile = document.createElement('div');
  tile.className = 'product-tiles';
  tile.append(card);
  return tile;
}
