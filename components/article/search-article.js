import { getHitUrl } from '../../scripts/search/streamx-search-inline.js';

const streamxPageTypes = new Set(['page/eds', 'page/eds-page', 'page/external', 'page/content-page']);

function safeUrl(value, base = window.location.origin) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value, base);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export default function renderArticle(item, contentBaseUrl, searchUrl) {
  // eslint-disable-next-line no-underscore-dangle
  const { payload = {}, type } = item._source || {};
  const base = safeUrl(contentBaseUrl)
    || (streamxPageTypes.has(type) && safeUrl(searchUrl)) || window.location.origin;
  const fields = payload.fields || {};
  const heading = payload.title || payload.heading || fields.heading || 'View article';
  const imageValue = payload.img || fields.img || payload.image || fields.image;
  const imageUrl = safeUrl(typeof imageValue === 'object' ? imageValue?.url : imageValue, base);
  const article = document.createElement('a');
  article.className = 'article-thumbnail';
  const url = safeUrl(fields.canonicalUrl, base) || safeUrl(fields.url, base)
    || safeUrl(getHitUrl(item), base);
  if (url) article.href = url;

  // Same compact tile structure as the blog, including its first search result.
  const imageArea = document.createElement('div');
  imageArea.className = 'has-text-centered image-hero';
  if (imageUrl) {
    const image = document.createElement('img');
    image.src = imageUrl;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => image.remove(), { once: true });
    imageArea.append(image);
  }

  const content = document.createElement('div');
  content.className = 'content';
  const info = document.createElement('div');
  info.className = 'content-info';
  const title = document.createElement('h2');
  title.className = 'title is-6';
  title.textContent = heading;
  info.append(title);

  const details = document.createElement('div');
  details.className = 'content-info-details';
  const metadata = document.createElement('p');
  const readTime = fields.read_time || payload.readTime || fields.readTime || fields['read-time'];
  [
    ['author-content', payload.author || fields.author],
    ['date-content', payload.date || fields.date || fields.publication_date],
    ['time-content', Number(readTime) > 0 ? `${readTime} min read` : readTime],
  ].forEach(([className, value]) => {
    if (!value) return;
    const span = document.createElement('span');
    span.className = className;
    span.textContent = value;
    metadata.append(span);
  });
  if (metadata.childElementCount) {
    details.append(metadata);
    info.append(details);
  }
  const arrow = document.createElement('span');
  arrow.className = 'mdi mdi-arrow-up';
  arrow.setAttribute('aria-hidden', 'true');
  content.append(info, arrow);
  article.append(imageArea, content);
  return article;
}
