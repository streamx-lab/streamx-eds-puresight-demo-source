// Local display-label extension; API field names and facet selections stay unchanged.
export function parseFacetLabels(value) {
  const labels = typeof value === 'string' ? JSON.parse(value) : value;
  if (!labels || Array.isArray(labels) || typeof labels !== 'object'
    || Object.values(labels).some((label) => typeof label !== 'string')) {
    throw new Error('facetLabels must be a JSON object mapping field names to text labels');
  }
  return labels;
}

export function createFacetLabel(field, labels = {}) {
  const root = field.replace(/_level\d+$/, '');
  const fallback = root.replace(/[_-]+/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase()) || field;
  const label = document.createElement('span');
  const key = Object.hasOwn(labels, field) ? field : root;
  label.textContent = Object.hasOwn(labels, key) ? labels[key] : fallback;
  return label;
}
