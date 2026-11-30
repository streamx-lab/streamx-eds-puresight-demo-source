// Local extension to @streamx-hub/search; kept outside generated browser modules.
const contentTypeFacet = /^content_type(?:_level\d+|_path|_hierarchy)?$/;

export default function adaptSearchRequest(body, {
  facetFields, facetFieldSize = 20, facetDepthLevel = 1, filters, articlesOnly = false,
} = {}) {
  const params = { ...body.params };
  if (articlesOnly || facetDepthLevel === 0) {
    let fields = facetFields?.length ? facetFields : ['category'];
    if (articlesOnly) fields = (facetFields || []).filter((name) => !contentTypeFacet.test(name));
    params.facets = {
      fields: fields.map((name, index) => ({
        name, size: facetFieldSize, last: index === fields.length - 1,
      })),
    };
    const groups = Object.entries(filters || {}).filter(
      ([name, values]) => values.length && (!articlesOnly || !contentTypeFacet.test(name)),
    );
    if (articlesOnly) {
      groups.push(['content_type_level0', ['article']]);
    }
    if (groups.length) {
      params.filter_query = {
        fields: groups.map(([name, values], index) => ({
          name, values, ...(index === groups.length - 1 ? { last: true } : {}),
        })),
      };
    }
  }
  return articlesOnly ? { ...body, id: 'pages', params } : { ...body, params };
}
