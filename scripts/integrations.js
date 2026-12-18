/*
 * Site integrations (tag managers, analytics) for www.cloud.com.
 *
 * - Nothing loads unless the page runs on a live host (LIVE_HOSTS), so preview (*.aem.page,
 *   *.aem.live) and local development never contact a vendor.
 * - Tags wait for consent. The source site uses a consent banner that isn't wired yet
 *   (Cyera Privacy Consent), so these tags stay off until a consent manager adapter calls
 *   grantConsent('analytics') / withdrawConsent('analytics') from this module.
 * - Local check mode: on localhost with ?integrations=check, loaders run off the live hosts and
 *   window.excatIntegrations.grantConsent() grants consent through the same path.
 */
import { loadScript } from './aem.js';

/** The live hostnames where integrations load. Edit this list when the domain changes. */
export const LIVE_HOSTS = ['www.cloud.com'];

const ADOBE_LAUNCH_EMBED = 'https://assets.adobedtm.com/3af873facf65/1932226fde55/launch-2c1d1529c076.min.js';
const GTM_CONTAINER_ID = 'GTM-N68CM23J';

const STORAGE_KEY = 'excat-consent';

function isCheckMode() {
  const { hostname, search } = window.location;
  return ['localhost', '127.0.0.1'].includes(hostname)
    && new URLSearchParams(search).get('integrations') === 'check';
}

/** True when integrations may load on this page. */
export function isActive() {
  return LIVE_HOSTS.includes(window.location.hostname) || isCheckMode();
}

/* consent bus */
const granted = new Set();
const listeners = {};

function storedConsent() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function storeConsent() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...granted]));
  } catch {
    /* storage unavailable: consent lasts for this page only */
  }
}

/**
 * Runs the callback once the visitor has granted the consent category.
 * @param {string} category e.g. 'analytics' or 'marketing'
 * @param {Function} callback
 */
export function subscribe(category, callback) {
  if (granted.has(category)) {
    callback();
    return;
  }
  (listeners[category] = listeners[category] || []).push(callback);
}

/**
 * Called by the consent manager adapter when the visitor accepts a category.
 * @param {string} category
 */
export function grantConsent(category) {
  if (granted.has(category)) return;
  granted.add(category);
  storeConsent();
  (listeners[category] || []).splice(0).forEach((fn) => fn());
}

/**
 * Called by the consent manager adapter when a granted category is withdrawn. A loaded tag
 * can't be unloaded, so the page reloads in the denied state.
 * @param {string} category
 */
export function withdrawConsent(category) {
  if (!granted.delete(category)) return;
  storeConsent();
  window.location.reload();
}

function loadAdobeLaunch() {
  loadScript(ADOBE_LAUNCH_EMBED, { async: '' });
}

function loadGoogleTagManager() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  loadScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`, { async: '' });
}

/** Wires the integrations; called from delayed.js. */
export default function initIntegrations() {
  if (!isActive()) return;

  if (isCheckMode()) {
    window.excatIntegrations = {
      grantConsent: () => ['analytics', 'marketing'].forEach((c) => grantConsent(c)),
    };
  }

  subscribe('analytics', loadAdobeLaunch);
  subscribe('analytics', loadGoogleTagManager);

  // returning visitors: consent stored by an earlier grant
  storedConsent().forEach((category) => grantConsent(category));
}
