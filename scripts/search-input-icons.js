// Local vector icons for the existing library buttons; no external icon package.
function icon(paths) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  paths.forEach((d) => {
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  });
  // The library's HTML helper accepts HTMLElement, not SVGElement.
  const wrapper = document.createElement('span');
  wrapper.append(svg);
  return wrapper;
}
const inputIcons = {
  searchIcon: () => icon(['M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15', 'm16 16 5 5']),
  clearIcon: () => icon(['m6 6 12 12', 'M18 6 6 18']),
};

export default inputIcons;
