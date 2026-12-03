import { loadCSS, readBlockConfig } from './aem.js';
import inputIcons from './search-input-icons.js';

export function searchResultsUrl(query) {
  return `/search-results.html?query=${encodeURIComponent(query)}`;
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
    renderers: inputIcons,
    namespace: config.namespace || undefined,
    labels: {
      inputLabel: 'Search products and articles',
      inputPlaceholder: 'Search',
      searchButtonAria: 'Search',
    },
  }, mount);
}
