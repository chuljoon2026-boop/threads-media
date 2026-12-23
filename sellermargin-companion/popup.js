/* SellerMargin Companion - side panel / popup UI */
(function () {
  'use strict';

  var fees = SMCFees;
  var pro = SMCPro;
  var SETTINGS_KEY = 'smc.settings';
  var PRESETS_KEY = 'smc.presets';
  var PENDING_KEY = 'smc.pendingPrice';

  var els = {};
  var currentMp = fees.byId('etsy');
  var isPro = false;
  var lastResult = null;
  var settings = {
    marketplace: 'etsy',
    currency: 'USD',
    cogs: 8,
    shipCost: 4,
    adPct: 0,
    targetMargin: 30,
    showPill: true
  };

  function $(id) { return document.getElementById(id); }

  function cacheEls() {
    ['marketChips', 'planBadge', 'price', 'curSymbol', 'shipping', 'cogs', 'shipcost', 'adpct', 'adLabel',
      'netProfit', 'marginPct', 'resultSub', 'resultCard', 'barProfit', 'feeRate', 'feeAmount', 'payRate',
      'payAmount', 'adRate', 'adAmount', 'adRow', 'costAmount', 'totalFees', 'breakEven', 'targetBox',
      'targetPrice', 'targetMargin', 'targetLabel', 'feepct', 'paypct', 'currency', 'showPill', 'mpNote', 'ratesVersion',
      'copyBtn', 'csvBtn', 'saveBtn', 'presetBox', 'presetList', 'proCard', 'proActiveBox', 'proKeyMask',
      'upgradeBtn', 'licenceKey', 'activateBtn', 'licenceMsg', 'recheckBtn', 'webLink', 'privacyLink',
      'priceHint'].forEach(function (id) { els[id] = $(id); });
  }

  function storeGet(keys) {
    return new Promise(function (resolve) {
      if (typeof chrome === 'undefined' || !chrome.storage) { resolve({}); return; }
      chrome.storage.local.get(keys, function (data) { resolve(data || {}); });
    });
  }

  function storeSet(payload) {
    return new Promise(function (resolve) {
      if (typeof chrome === 'undefined' || !chrome.storage) { resolve(); return; }
      chrome.storage.local.set(payload, function () { resolve(); });
    });
  }

  function toast(text) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 220);
    }, 1500);
  }

  function renderChips() {
    els.marketChips.innerHTML = '';
    fees.MARKETPLACES.forEach(function (mp) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = mp.short;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', mp.id === currentMp.id ? 'true' : 'false');
      b.addEventListener('click', function () {
        currentMp = mp;
        settings.marketplace = mp.id;
        settings.currency = mp.currency;
        els.currency.value = mp.currency;
        setCurrency(mp.currency);
        els.feepct.value = mp.feePct;
        els.paypct.value = mp.payPct;
        els.adpct.value = mp.adPct || 0;
        els.adLabel.textContent = mp.adLabel + ' %';
        els.mpNote.textContent = mp.note + (mp.source ? ' Source: ' + mp.source : '');
        renderChips();
        saveSettings();
        update();
      });
      els.marketChips.appendChild(b);
    });
  }

  function setCurrency(currency) {
    var symbol = '$';
    if (currency === 'KRW') symbol = '₩';
    else if (currency === 'EUR') symbol = '€';
    else if (currency === 'GBP') symbol = '£';
    else if (currency === 'AUD') symbol = 'A$';
    else if (currency === 'CAD') symbol = 'C$';
    els.curSymbol.textContent = symbol;
    var smalls = document.querySelectorAll('[data-cur]');
    for (var i = 0; i < smalls.length; i += 1) smalls[i].textContent = symbol;
    if (currency === 'KRW') {
      els.price.step = '100';
      els.shipping.step = '100';
      els.cogs.step = '100';
      els.shipcost.step = '100';
    } else {
      els.price.step = '0.01';
      els.shipping.step = '0.01';
      els.cogs.step = '0.01';
      els.shipcost.step = '0.01';
    }
  }

  function readInputs() {
    return {
      price: els.price.value,
      shippingCharged: els.shipping.value,
      cogs: els.cogs.value,
      shipCost: els.shipcost.value,
      adPct: els.adpct.value,
      feePct: els.feepct.value,
      payPct: els.paypct.value,
      targetMargin: els.targetMargin.value
    };
  }

  function update() {
    var currency = els.currency.value || currentMp.currency;
    var result = fees.calculate(currentMp, readInputs());
    lastResult = result;

    els.netProfit.textContent = fees.money(result.net, currency);
    els.marginPct.textContent = result.margin + '% margin';
    els.resultSub.textContent = 'Order ' + fees.money(result.orderValue, currency) +
      '  ·  fees ' + fees.money(result.totalFees, currency) +
      '  ·  costs ' + fees.money(result.cogs + result.shipCost, currency);
    els.resultCard.classList.toggle('neg', result.net < 0);
    var width = Math.max(0, Math.min(100, result.margin));
    els.barProfit.style.width = width + '%';

    els.feeRate.textContent = result.feePct + '%';
    els.feeAmount.textContent = fees.money(result.marketplaceFee, currency);
    els.payRate.textContent = result.payPct ? result.payPct + '%' : '—';
    els.payAmount.textContent = result.payPct ? fees.money(result.paymentFee, currency) : '—';
    els.adRate.textContent = result.adPct + '%';
    els.adAmount.textContent = fees.money(result.adFee, currency);
    els.adRow.hidden = !result.adPct;
    els.costAmount.textContent = fees.money(result.cogs + result.shipCost, currency);
    els.totalFees.textContent = fees.money(result.totalFees, currency);
    els.breakEven.textContent = result.breakEven === null ? '—' : fees.money(result.breakEven, currency);
    els.targetPrice.textContent = result.targetPrice === null ? '—' : fees.money(result.targetPrice, currency);
    els.targetBox.classList.toggle('locked', !isPro);
    if (els.targetLabel) els.targetLabel.textContent = result.targetMargin;
  }

  function saveSettings() {
    settings.price = els.price.value;
    settings.shipping = els.shipping.value;
    settings.cogs = els.cogs.value;
    settings.shipCost = els.shipcost.value;
    settings.adPct = els.adpct.value;
    settings.targetMargin = els.targetMargin.value;
    settings.currency = els.currency.value;
    settings.showPill = els.showPill.checked;
    settings.marketplace = currentMp.id;
    var payload = {};
    payload[SETTINGS_KEY] = settings;
    storeSet(payload);
  }

  function applyPro(active, state) {
    isPro = active;
    els.planBadge.textContent = active ? 'Pro' : 'Free';
    els.planBadge.className = 'badge ' + (active ? 'pro' : 'free');
    els.proCard.hidden = active;
    els.proActiveBox.hidden = !active;
    if (active && state) els.proKeyMask.textContent = pro.maskKey(state.key);
    var gates = document.querySelectorAll('.pro-gate');
    for (var i = 0; i < gates.length; i += 1) gates[i].classList.toggle('locked', !active);
    update();
  }

  function summaryText() {
    var r = lastResult;
    var c = els.currency.value;
    var lines = [
      'SellerMargin Companion — ' + currentMp.name,
      'Price ' + fees.money(r.price, c) + '  →  you keep ' + fees.money(r.net, c) + ' (' + r.margin + '%)',
      'Marketplace fee ' + fees.money(r.marketplaceFee, c) + ' · payment ' + fees.money(r.paymentFee, c) +
        (r.adPct ? ' · ads ' + fees.money(r.adFee, c) : ''),
      'COGS ' + fees.money(r.cogs, c) + ' · shipping ' + fees.money(r.shipCost, c),
      'Break-even ' + (r.breakEven === null ? '—' : fees.money(r.breakEven, c)),
      'Rates ' + r.ratesVersion + ' · sellermargin'
    ];
    return lines.join('\n');
  }

  function copySummary() {
    var text = summaryText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('Summary copied'); }, function () { toast('Copy failed'); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast('Summary copied');
    }
  }

  function exportCsv() {
    if (!isPro) { toast('CSV export is a Pro feature'); return; }
    var r = lastResult;
    var c = els.currency.value;
    var rows = [
      ['marketplace', 'currency', 'price', 'shipping_charged', 'cogs', 'ship_cost', 'ad_pct', 'marketplace_fee', 'payment_fee', 'ad_fee', 'net_profit', 'margin_pct', 'break_even', 'rates_version'],
      [currentMp.name, c, r.price, r.shippingCharged, r.cogs, r.shipCost, r.adPct, r.marketplaceFee, r.paymentFee, r.adFee, r.net, r.margin, r.breakEven === null ? '' : r.breakEven, r.ratesVersion]
    ];
    var csv = rows.map(function (row) { return row.join(','); }).join('\n');
    downloadFile('sellermargin-' + currentMp.id + '-' + Date.now() + '.csv', csv, 'text/csv');
    toast('CSV exported');
  }

  function downloadFile(name, text, type) {
    var blob = new Blob([text], { type: type + ';charset=utf-8' });
    var url = URL.createObjectURL(blob);
    if (typeof chrome !== 'undefined' && chrome.downloads && chrome.downloads.download) {
      chrome.downloads.download({ url: url, filename: name, saveAs: false }, function () {
        setTimeout(function () { URL.revokeObjectURL(url); }, 20000);
      });
    } else {
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 20000);
    }
  }

  function loadPresets() {
    return storeGet([PRESETS_KEY]).then(function (data) { return data[PRESETS_KEY] || []; });
  }

  function renderPresets() {
    loadPresets().then(function (list) {
      els.presetBox.hidden = !list.length;
      els.presetList.innerHTML = '';
      list.forEach(function (item, index) {
        var li = document.createElement('li');
        var label = document.createElement('span');
        label.textContent = item.name;
        var apply = document.createElement('button');
        apply.type = 'button';
        apply.textContent = 'Use';
        apply.addEventListener('click', function () {
          currentMp = fees.byId(item.marketplace);
          els.price.value = item.price;
          els.shipping.value = item.shipping || 0;
          els.cogs.value = item.cogs || 0;
          els.shipcost.value = item.shipCost || 0;
          els.adpct.value = item.adPct || 0;
          els.feepct.value = item.feePct;
          els.paypct.value = item.payPct;
          els.currency.value = item.currency;
          setCurrency(item.currency);
          renderChips();
          update();
        });
        var del = document.createElement('button');
        del.type = 'button';
        del.textContent = 'Delete';
        del.addEventListener('click', function () {
          var next = list.filter(function (_, i) { return i !== index; });
          var payload = {};
          payload[PRESETS_KEY] = next;
          storeSet(payload).then(renderPresets);
        });
        li.appendChild(label);
        li.appendChild(apply);
        li.appendChild(del);
        els.presetList.appendChild(li);
      });
    });
  }

  function savePreset() {
    if (!isPro) { toast('Saved presets are a Pro feature'); return; }
    var r = lastResult;
    var name = currentMp.short + ' · ' + fees.money(r.price, els.currency.value) + ' → ' + r.margin + '%';
    loadPresets().then(function (list) {
      var next = list.concat([{
        name: name,
        marketplace: currentMp.id,
        price: r.price,
        shipping: r.shippingCharged,
        cogs: r.cogs,
        shipCost: r.shipCost,
        adPct: r.adPct,
        feePct: r.feePct,
        payPct: r.payPct,
        currency: els.currency.value
      }]).slice(-20);
      var payload = {};
      payload[PRESETS_KEY] = next;
      storeSet(payload).then(function () {
        renderPresets();
        toast('Preset saved');
      });
    });
  }

  function activateLicence() {
    var key = (els.licenceKey.value || '').trim();
    if (!key) { els.licenceMsg.textContent = 'Paste the licence key from your Gumroad receipt.'; return; }
    els.licenceMsg.textContent = 'Checking…';
    els.activateBtn.disabled = true;
    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
      els.licenceMsg.textContent = 'Open this panel from the extension to activate.';
      els.activateBtn.disabled = false;
      return;
    }
    chrome.runtime.sendMessage({ type: 'verify-license', key: key }, function (res) {
      els.activateBtn.disabled = false;
      if (!res) { els.licenceMsg.textContent = 'No answer from the extension. Try again.'; return; }
      if (res.ok) {
        els.licenceMsg.textContent = 'Pro unlocked. Thank you!';
        applyPro(true, res.state);
      } else if (res.reason === 'not_configured') {
        els.licenceMsg.textContent = 'Licence checking is not connected yet in this build.';
      } else if (res.reason === 'offline') {
        els.licenceMsg.textContent = 'Could not reach Gumroad. Check your connection and try again.';
      } else if (res.reason === 'refunded' || res.reason === 'chargeback') {
        els.licenceMsg.textContent = 'That licence was refunded or charged back.';
      } else {
        els.licenceMsg.textContent = 'That key was not found. Copy it from your Gumroad receipt email.';
      }
    });
  }

  function recheck() {
    if (typeof chrome === 'undefined' || !chrome.runtime) return;
    chrome.runtime.sendMessage({ type: 'pro-state' }, function (res) {
      if (res) applyPro(res.pro, res.state);
    });
  }

  function readPendingPrice() {
    return storeGet([PENDING_KEY]).then(function (data) {
      var pending = data[PENDING_KEY];
      if (!pending || !pending.price) return false;
      if (Date.now() - (pending.at || 0) > 5 * 60 * 1000) return false;
      els.price.value = pending.price;
      if (pending.currency) {
        els.currency.value = pending.currency;
        setCurrency(pending.currency);
      }
      els.priceHint.textContent = 'Price taken from the text you selected.';
      els.priceHint.className = 'hint ok';
      var clear = {};
      clear[PENDING_KEY] = null;
      storeSet(clear);
      return true;
    });
  }

  function readTabPrice() {
    if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.tabs.query) return Promise.resolve(false);
    return new Promise(function (resolve) {
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        var tab = tabs && tabs[0];
        if (!tab || !tab.id) { resolve(false); return; }
        try {
          chrome.tabs.sendMessage(tab.id, { type: 'read-price' }, function (res) {
            if (chrome.runtime.lastError || !res || !res.price) { resolve(false); return; }
            els.price.value = res.price;
            if (res.currency) {
              els.currency.value = res.currency;
              setCurrency(res.currency);
            }
            els.priceHint.textContent = 'Price read from this listing — edit it if the page shows another variant.';
            els.priceHint.className = 'hint ok';
            update();
            resolve(true);
          });
        } catch (e) { resolve(false); }
      });
    });
  }

  function initProState() {
    return new Promise(function (resolve) {
      if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
        pro.loadState().then(function (state) {
          applyPro(pro.proActive(state), state);
          resolve();
        });
        return;
      }
      chrome.runtime.sendMessage({ type: 'pro-state' }, function (res) {
        if (res) applyPro(res.pro, res.state);
        else pro.loadState().then(function (state) { applyPro(pro.proActive(state), state); });
        resolve();
      });
    });
  }

  function bind() {
    ['price', 'shipping', 'cogs', 'shipcost', 'adpct', 'feepct', 'paypct', 'targetMargin'].forEach(function (id) {
      els[id].addEventListener('input', function () { update(); saveSettings(); });
    });
    els.currency.addEventListener('change', function () {
      setCurrency(els.currency.value);
      update();
      saveSettings();
    });
    els.showPill.addEventListener('change', saveSettings);
    els.copyBtn.addEventListener('click', copySummary);
    els.csvBtn.addEventListener('click', exportCsv);
    els.saveBtn.addEventListener('click', savePreset);
    els.activateBtn.addEventListener('click', activateLicence);
    els.recheckBtn.addEventListener('click', recheck);
    els.upgradeBtn.addEventListener('click', function () {
      var upgradeUrl = typeof pro.proUrl === 'function' ? pro.proUrl('popup') : pro.PRO_URL;
      if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
        chrome.tabs.create({ url: upgradeUrl });
      } else {
        window.open(upgradeUrl, '_blank');
      }
    });
    els.webLink.href = pro.WEB_URL;
    els.privacyLink.href = pro.PRIVACY_URL;
  }

  function loadSettings() {
    return storeGet([SETTINGS_KEY]).then(function (data) {
      var saved = data[SETTINGS_KEY];
      if (saved) {
        settings = Object.assign(settings, saved);
      }
      currentMp = fees.byId(settings.marketplace);
      els.price.value = settings.price !== undefined ? settings.price : '29.99';
      els.shipping.value = settings.shipping !== undefined ? settings.shipping : 0;
      els.cogs.value = settings.cogs !== undefined ? settings.cogs : 8;
      els.shipcost.value = settings.shipCost !== undefined ? settings.shipCost : 4;
      els.adpct.value = settings.adPct !== undefined ? settings.adPct : 0;
      els.targetMargin.value = settings.targetMargin !== undefined ? settings.targetMargin : 30;
      els.currency.value = settings.currency || currentMp.currency;
      els.showPill.checked = settings.showPill !== false;
      els.feepct.value = currentMp.feePct;
      els.paypct.value = currentMp.payPct;
      els.adLabel.textContent = currentMp.adLabel + ' %';
      els.mpNote.textContent = currentMp.note + (currentMp.source ? ' Source: ' + currentMp.source : '');
      els.ratesVersion.textContent = fees.RATES_VERSION;
      setCurrency(els.currency.value);
      renderChips();
      update();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    cacheEls();
    bind();
    loadSettings()
      .then(initProState)
      .then(readPendingPrice)
      .then(function (usedPending) {
        if (!usedPending) return readTabPrice();
        return false;
      })
      .then(function () {
        update();
        renderPresets();
      });
  });
})();
