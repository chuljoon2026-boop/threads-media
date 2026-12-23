/* Pro licence state shared by the side panel, the in-page panel and the background worker.
 * The licence key is checked against Gumroad (the store that issued it). Nothing else
 * ever leaves the browser: the key, and only when the user activates or re-checks it.
 */
(function (global) {
  'use strict';

  var LICENSE_STORAGE_KEY = 'smc.license';
  var GRACE_DAYS = 14;
  var PRO_URL = 'https://chuljoon.gumroad.com/l/sellermargin-companion?utm_source=sellermargin_companion&utm_medium=extension';
  function proUrl(campaign) {
    return PRO_URL + (campaign ? '&utm_campaign=' + encodeURIComponent(campaign) : '');
  }
  var WEB_URL = 'https://chuljoon2026-boop.github.io/threads-media/sellermargin/';
  var PRIVACY_URL = 'https://chuljoon2026-boop.github.io/threads-media/sellermargin-companion/privacy.html';
  var PRODUCT_ID = 'XN9pa_I6wOJxP4b9QBQNvg==';

  function nowMs() {
    return Date.now();
  }

  function proActive(state) {
    if (!state) return false;
    if (state.pro !== true) return false;
    if (!state.checkedAt) return false;
    var age = nowMs() - state.checkedAt;
    return age < GRACE_DAYS * 24 * 60 * 60 * 1000;
  }

  function maskKey(key) {
    if (!key) return '';
    var text = String(key);
    if (text.length <= 8) return text;
    return text.slice(0, 4) + '…' + text.slice(-4);
  }

  function verifyWithGumroad(key) {
    if (!PRODUCT_ID || PRODUCT_ID.indexOf('REPLACE') === 0) {
      return Promise.resolve({ ok: false, reason: 'not_configured' });
    }
    var body = new URLSearchParams();
    body.set('product_id', PRODUCT_ID);
    body.set('license_key', String(key).trim());
    body.set('increment_uses_count', 'false');
    return fetch('https://api.gumroad.com/v2/licenses/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (!data || !data.success) return { ok: false, reason: 'not_found' };
        var purchase = data.purchase || {};
        if (purchase.refunded) return { ok: false, reason: 'refunded' };
        if (purchase.chargebacked) return { ok: false, reason: 'chargeback' };
        return { ok: true, email: purchase.email || '' };
      })
      .catch(function () { return { ok: false, reason: 'offline' }; });
  }

  function loadState() {
    return new Promise(function (resolve) {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
        resolve(null);
        return;
      }
      chrome.storage.local.get([LICENSE_STORAGE_KEY], function (data) {
        resolve(data ? data[LICENSE_STORAGE_KEY] : null);
      });
    });
  }

  function saveState(state) {
    return new Promise(function (resolve) {
      var payload = {};
      payload[LICENSE_STORAGE_KEY] = state;
      chrome.storage.local.set(payload, function () { resolve(state); });
    });
  }

  var api = {
    LICENSE_STORAGE_KEY: LICENSE_STORAGE_KEY,
    PRO_URL: PRO_URL,
    proUrl: proUrl,
    WEB_URL: WEB_URL,
    PRIVACY_URL: PRIVACY_URL,
    PRODUCT_ID: PRODUCT_ID,
    GRACE_DAYS: GRACE_DAYS,
    proActive: proActive,
    maskKey: maskKey,
    verifyWithGumroad: verifyWithGumroad,
    loadState: loadState,
    saveState: saveState
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.SMCPro = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
