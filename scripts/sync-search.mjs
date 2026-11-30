/* eslint-env node */
import {
  cpSync, copyFileSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync,
} from 'node:fs';

// Published, dependency-free browser modules; preserve relative imports and CSS URLs.
const target = 'scripts/search';
rmSync(target, { recursive: true, force: true });
cpSync('node_modules/@streamx-hub/search/dist', target, {
  recursive: true,
  filter: (source) => statSync(source).isDirectory() || /\.(js|css)$/.test(source),
});
copyFileSync('node_modules/@streamx-hub/search/LICENSE', `${target}/LICENSE`);

// Temporary integration points for the local request extension. Fail on upstream
// changes rather than silently losing the compatibility options during an upgrade.
function patchFile(path, patches, header = '') {
  let code = readFileSync(path, 'utf8');
  patches.forEach(([before, after]) => {
    if (code.split(before).length !== 2) throw new Error(`Search patch no longer matches: ${before}`);
    code = code.replace(before, after);
  });
  writeFileSync(path, header ? `${header}\n${code}` : code);
}

function patchChunk(prefix, patches, header) {
  const files = readdirSync(target).filter((file) => file.startsWith(prefix) && file.endsWith('.js'));
  if (files.length !== 1) throw new Error(`Expected one ${prefix} chunk`);
  patchFile(`${target}/${files[0]}`, patches, header);
}

patchChunk('eds-helper-', [
  ['facetDepthLevel: Number(config.facetDepthLevel) || void 0,',
    'facetDepthLevel: config.facetDepthLevel?.trim() === "0" ? 0 : Number(config.facetDepthLevel) || void 0,'],
  ['facetFields: parseFacetFields(config.facetFields),', `facetFields: parseFacetFields(config.facetFields),
    facetLabels: config.facetLabels ? parseFacetLabels(config.facetLabels) : undefined,`],
], 'import { parseFacetLabels } from "../search-facets.js";');

patchChunk('results-panel-', [
  ['namespace, sortBy } = {}) => {', 'namespace, sortBy, articlesOnly } = {}) => {'],
  ['namespace: results.namespace,', 'namespace: results.namespace,\n\t\t\tarticlesOnly: results.articlesOnly,'],
  ['\treturn body;\n};', `\treturn adaptSearchRequest(body, {
    facetFields, facetFieldSize, facetDepthLevel, filters, articlesOnly,
  });
};`],
  ['var createFacetGroup = (field, aggregation, panelState, pathSeparator) => {',
    'var createFacetGroup = (field, aggregation, panelState, pathSeparator, facetLabels) => {'],
  // The placeholders are part of a template literal in the vendored module.
  // eslint-disable-next-line no-template-curly-in-string
  ['${humanizeFacetName(field)}', '${createFacetLabel(field, facetLabels)}'],
  ['createFacetGroup(field, fieldAgg, panelState, results.facetPathSeparator)',
    'createFacetGroup(field, fieldAgg, panelState, results.facetPathSeparator, results.facetLabels)'],
], `import adaptSearchRequest from "../search-request.js";
import { createFacetLabel } from "../search-facets.js";`);

patchFile(`${target}/eds/search-tabs.js`, [
  ['...readPanelOptions(panelOptions),',
    '...readPanelOptions(panelOptions),\n\t\t\t\tarticlesOnly: tabConfig.id === "articles",'],
]);
