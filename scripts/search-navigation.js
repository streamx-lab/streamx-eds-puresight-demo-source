import { loadCSS, readBlockConfig } from './aem.js';

export function searchResultsUrl(query) {
  return `/search-results.html?query=${encodeURIComponent(query)}`;
}

function searchIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', 'M21 21l-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.6');
  svg.append(path);
  const icon = document.createElement('span');
  icon.append(svg);
  return icon;
}

export default async function loadHeaderSearch(mount, configBlock) {
  const config = configBlock ? readBlockConfig(configBlock) : {};
  const searchApiUrl = config.searchapiurl || '';
  // Keep navigation available without guessing an unverified suggestions endpoint.
  const minSearchLength = searchApiUrl ? 3 : Infinity;

  await loadCSS(`${window.hlx.codeBasePath}/scripts/search/streamx-search.css`);
  const { createSearchInput } = await import('./search/streamx-search-inline.js');
  createSearchInput({
    searchApiUrl,
    minSearchLength,
    searchPageUrl: searchResultsUrl,
    queryParam: 'query',
    showSearchButton: true,
    suggestionsAsLinks: false,
    renderers: { searchIcon },
    namespace: config.namespace || undefined,
    labels: {
      inputLabel: 'Search',
      inputPlaceholder: 'Search...',
      searchButtonAria: 'Submit search',
    },
  }, mount);
}
