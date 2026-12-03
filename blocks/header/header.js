import { getMetadata } from '../../scripts/aem.js';
import { getTextLabel } from '../../scripts/commons.js';
import loadHeaderSearch from '../../scripts/search-navigation.js';
import { loadFragment } from '../fragment/fragment.js';

export default async function decorate(block) {
  // load nav as fragment
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta).pathname : '/nav';
  const fragment = await loadFragment(navPath);

  const [logoWrapper, menuItemsWrapper] = fragment.querySelectorAll(':scope > div');

  const logoLink = logoWrapper.querySelector('a').href;
  const logoImg = logoWrapper.querySelector('img').src;
  const menuItmes = menuItemsWrapper.querySelectorAll('li');

  const navbarItemsHTML = [...menuItmes].map((item) => {
    const link = item.querySelector('a');

    link.classList.add('navbar-item');

    return link.outerHTML;
  }).join('');

  const headerFragment = document.createRange().createContextualFragment(`
    <nav class="navbar is-fixed-top" role="navigation" aria-label="main navigation">
      <div class="container is-widescreen">
        <div class="navbar-brand">
          <a class="navbar-item" href="${logoLink}" alt="PureSight">
            <img class="header-logo"
              alt="${getTextLabel('PureSight')}"
              src="${logoImg}"
              width="164"
              height="66"
            />
          </a>

          <button
            type="button"
            class="navbar-burger"
            aria-label="menu"
            aria-expanded="false"
            aria-controls="navMenu"
            data-target="navMenu"
          >
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
          </button>
        </div>

        <div class="navbar-menu" id="navMenu">
          <div class="navbar-end">
            ${navbarItemsHTML}

            <div class="navbar-item">
              <div id="autocomplete" class="puresight-header-search">
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  `);

  const nav = headerFragment.children[0];
  block.replaceWith(nav);
  const burger = nav.querySelector('.navbar-burger');
  // Kyanite owns click toggling; keep its expanded state accessible to keyboard users.
  new MutationObserver(() => {
    burger.setAttribute('aria-expanded', String(burger.classList.contains('is-active')));
  }).observe(burger, { attributes: true, attributeFilter: ['class'] });
  loadHeaderSearch(nav.querySelector('#autocomplete'), fragment.querySelector('.search-config'))
    .catch(() => {
      const message = document.createElement('p');
      message.textContent = 'Search is temporarily unavailable.';
      message.setAttribute('role', 'status');
      nav.querySelector('#autocomplete').replaceChildren(message);
    });
}
