export const PACKAGES_ROUTE_SEGMENT = 'construction-packages';

/**
 * Returns the deployment base path without a trailing slash.
 * Examples:
 * - "http://localhost:5173/" -> ""
 * - "http://localhost:5173/construction-packages" -> ""
 * - "https://user.github.io/Skylark_structures/construction-packages" -> "/Skylark_structures"
 */
export function getBasePath(pathname = window.location.pathname) {
  const clean = pathname.replace(/\/+$/, '');
  const marker = `/${PACKAGES_ROUTE_SEGMENT}`;
  const idx = clean.toLowerCase().indexOf(marker);
  if (idx !== -1) {
    return clean.slice(0, idx);
  }
  return clean;
}

export function isPackagesPath(pathname = window.location.pathname) {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  const suffix = `/${PACKAGES_ROUTE_SEGMENT}`;
  return clean === suffix || clean.endsWith(suffix);
}

export function getRouteState() {
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  const page = isPackagesPath(pathname) ? 'packages' : 'home';
  return {
    page,
    packageId: params.get('package') || null,
    section: params.get('section') || null,
    hash: hash || '',
  };
}

export function buildPackagesUrl({ packageId = null, section = null } = {}) {
  const basePath = getBasePath();
  const path = `${basePath}/${PACKAGES_ROUTE_SEGMENT}`;
  const params = new URLSearchParams();
  if (packageId) params.set('package', packageId);
  if (section) params.set('section', section);
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export function buildHomeUrl(hash = '') {
  const basePath = getBasePath();
  const path = basePath ? `${basePath}/` : '/';
  return hash ? `${path}${hash.startsWith('#') ? hash : `#${hash}`}` : path;
}

export function navigateTo(url, { replace = false } = {}) {
  if (replace) {
    window.history.replaceState({}, '', url);
  } else {
    window.history.pushState({}, '', url);
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
}
