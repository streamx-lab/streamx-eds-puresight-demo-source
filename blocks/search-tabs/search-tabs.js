import renderArticle from '../../components/article/search-article.js';
import renderProduct from '../../components/card/search-product.js';
import { readBlockConfig } from '../../scripts/aem.js';
import decorateSearchTabs from '../../scripts/search/eds/search-tabs.js';

export default function decorate(block) {
  const section = block.closest('.section');
  const tabs = [...section.querySelectorAll('.search-tab')];
  const owner = crypto.randomUUID();
  const renderers = {};
  const sharedConfig = readBlockConfig(block);
  tabs.forEach((tab) => {
    tab.dataset.searchOwner = owner;
    // Register only types verified against the deployment and authored on each tab.
    const config = readBlockConfig(tab);
    const contentBaseUrl = config.contentbaseurl || sharedConfig.contentbaseurl;
    const searchUrl = config.datasources || sharedConfig.datasources;
    const types = config.resulttypes || '';
    types.split(',').map((type) => type.trim()).filter(Boolean).forEach((type) => {
      renderers[`item-${type}`] = ['page/product', 'data/product'].includes(type)
        ? (item) => renderProduct(item, contentBaseUrl)
        : (item) => renderArticle(item, contentBaseUrl, searchUrl);
    });
  });
  block.classList.add('stx-tabs');
  decorateSearchTabs(block, `[data-search-owner="${owner}"]`, renderers);
}
