/* SellerMargin Companion - fee engine
 * Shared by the side panel, the in-page overlay and the landing-page demo.
 * Plain ES2017, no dependencies, no network. Every rate is editable in the UI.
 */
(function (global) {
  'use strict';

  var RATES_VERSION = '2026-12-14';

  /* Each marketplace:
   *   feePct / feeFixed   platform commission (referral, final value, transaction)
   *   listingFee          per-listing or per-order fixed platform charge
   *   payPct / payFixed   payment processing
   *   feeOnShipping       platform commission applies to shipping charged
   *   payOnShipping       payment processing applies to shipping charged
   *   adPct               optional ad / affiliate rate applied to order value
   *   currency / region   default money shown
   */
  var MARKETPLACES = [
    {
      id: 'etsy',
      name: 'Etsy',
      short: 'Etsy',
      country: 'US',
      currency: 'USD',
      feePct: 6.5,
      feeFixed: 0,
      listingFee: 0.2,
      payPct: 3,
      payFixed: 0.25,
      feeOnShipping: true,
      payOnShipping: true,
      adLabel: 'Offsite Ads',
      adPct: 0,
      note: 'Transaction 6.5%, payment 3% + $0.25, $0.20 listing. Offsite Ads (15%, or 12% above $10k a year) only on ad-driven orders.',
      source: 'etsy.com/legal/fees'
    },
    {
      id: 'ebay',
      name: 'eBay',
      short: 'eBay',
      country: 'US',
      currency: 'USD',
      feePct: 13.6,
      feeFixed: 0.3,
      listingFee: 0,
      payPct: 0,
      payFixed: 0,
      feeOnShipping: true,
      payOnShipping: false,
      adLabel: 'Promoted listings',
      adPct: 0,
      note: 'Final value fee 13.6% for most categories (3% to 15.3% by category), $0.30 per order under $10 and $0.40 over. Payment processing is inside the final value fee.',
      source: 'ebay.com/help/selling/fees-credits-invoices'
    },
    {
      id: 'amazon',
      name: 'Amazon',
      short: 'Amazon',
      country: 'US',
      currency: 'USD',
      feePct: 15,
      feeFixed: 0,
      listingFee: 0,
      payPct: 0,
      payFixed: 0,
      feeOnShipping: false,
      payOnShipping: false,
      adLabel: 'PPC / ads',
      adPct: 0,
      note: 'Referral fee 15% for most categories (8% to 45% by category). Fulfilment (FBA) is not in the rate: put it in "Fulfilment / ship cost".',
      source: 'sell.amazon.com/pricing'
    },
    {
      id: 'shopify',
      name: 'Shopify',
      short: 'Shopify',
      country: 'US',
      currency: 'USD',
      feePct: 0,
      feeFixed: 0,
      listingFee: 0,
      payPct: 2.9,
      payFixed: 0.3,
      feeOnShipping: false,
      payOnShipping: true,
      adLabel: 'Ad spend per order',
      adPct: 0,
      note: 'No per-sale platform commission. Shopify Payments 2.9% + $0.30 (Basic). Third-party gateways add their own fee.',
      source: 'shopify.com/pricing'
    },
    {
      id: 'tiktok',
      name: 'TikTok Shop',
      short: 'TikTok',
      country: 'US',
      currency: 'USD',
      feePct: 6,
      feeFixed: 0,
      listingFee: 0,
      payPct: 1.02,
      payFixed: 0,
      feeOnShipping: true,
      payOnShipping: true,
      adLabel: 'Affiliate commission',
      adPct: 0,
      note: 'Referral fee 6% for most categories (2% to 8%), payment processing about 1.02%. Creator affiliate commission is separate: put it in "Ad / affiliate".',
      source: 'seller-us.tiktok.com/university'
    },
    {
      id: 'naver',
      name: 'Naver Smart Store',
      short: 'Naver',
      country: 'KR',
      currency: 'KRW',
      feePct: 2,
      feeFixed: 0,
      listingFee: 0,
      payPct: 3.63,
      payFixed: 0,
      feeOnShipping: true,
      payOnShipping: true,
      adLabel: 'Ad cost per order',
      adPct: 0,
      note: 'Naver Shopping sales-linked fee 2% (no fee until 50 sales a month in some plans), Naver Pay about 3.63%. Category and plan change these numbers.',
      source: 'sell.smartstore.naver.com'
    },
    {
      id: 'coupang',
      name: 'Coupang',
      short: 'Coupang',
      country: 'KR',
      currency: 'KRW',
      feePct: 10.8,
      feeFixed: 0,
      listingFee: 0,
      payPct: 0,
      payFixed: 0,
      feeOnShipping: false,
      payOnShipping: false,
      adLabel: 'Ad cost per order',
      adPct: 0,
      note: 'Sales commission by category, about 4% to 10.8%+ (10.8% is a common apparel and goods rate). Payment is inside the commission.',
      source: 'marketplace.coupangcorp.com'
    },
    {
      id: 'custom',
      name: 'Custom',
      short: 'Custom',
      country: 'US',
      currency: 'USD',
      feePct: 0,
      feeFixed: 0,
      listingFee: 0,
      payPct: 0,
      payFixed: 0,
      feeOnShipping: true,
      payOnShipping: true,
      adLabel: 'Ad / affiliate',
      adPct: 0,
      note: 'Set every rate yourself for a marketplace we do not list.',
      source: ''
    }
  ];

  function byId(id) {
    for (var i = 0; i < MARKETPLACES.length; i += 1) {
      if (MARKETPLACES[i].id === id) return MARKETPLACES[i];
    }
    return MARKETPLACES[0];
  }

  function num(value, fallback) {
    if (value === null || value === undefined || value === '') return fallback || 0;
    var n = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9.\-]/g, ''));
    if (!isFinite(n)) return fallback || 0;
    return n;
  }

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  /* inp: { price, shippingCharged, cogs, shipCost, adPct, feePct, payPct, targetMargin }
   * Any feePct / payPct present overrides the marketplace default.
   */
  function calculate(mp, inp) {
    var price = Math.max(0, num(inp.price, 0));
    var shippingCharged = Math.max(0, num(inp.shippingCharged, 0));
    var cogs = Math.max(0, num(inp.cogs, 0));
    var shipCost = Math.max(0, num(inp.shipCost, 0));
    var feePct = inp.feePct === undefined || inp.feePct === null || inp.feePct === ''
      ? mp.feePct : num(inp.feePct, mp.feePct);
    var payPct = inp.payPct === undefined || inp.payPct === null || inp.payPct === ''
      ? mp.payPct : num(inp.payPct, mp.payPct);
    var adPct = inp.adPct === undefined || inp.adPct === null || inp.adPct === ''
      ? (mp.adPct || 0) : num(inp.adPct, 0);
    var targetMargin = num(inp.targetMargin, 30);

    var feeBase = price + (mp.feeOnShipping ? shippingCharged : 0);
    var payBase = price + (mp.payOnShipping ? shippingCharged : 0);
    var orderValue = price + shippingCharged;

    var marketplaceFee = feeBase * feePct / 100 + mp.feeFixed + mp.listingFee;
    var paymentFee = payBase * payPct / 100 + mp.payFixed;
    var adFee = orderValue * adPct / 100;

    var grossKeep = orderValue;
    var net = grossKeep - marketplaceFee - paymentFee - adFee - cogs - shipCost;
    var margin = grossKeep > 0 ? (net / grossKeep) * 100 : 0;

    var rateSum = (feePct + payPct + adPct) / 100;
    var shipInBase = (mp.feeOnShipping ? 1 : 0) * feePct / 100 + (mp.payOnShipping ? 1 : 0) * payPct / 100 + adPct / 100;
    var fixedCost = mp.feeFixed + mp.listingFee + mp.payFixed + cogs + shipCost;
    var denom = 1 - rateSum;
    var breakEven = denom > 0.01
      ? (fixedCost - shippingCharged * (1 - shipInBase)) / denom
      : NaN;

    var targetDenom = denom - targetMargin / 100;
    var targetPrice = targetDenom > 0.01
      ? (fixedCost - shippingCharged * (1 - shipInBase)) / targetDenom
      : NaN;

    return {
      price: round2(price),
      shippingCharged: round2(shippingCharged),
      orderValue: round2(orderValue),
      marketplaceFee: round2(marketplaceFee),
      paymentFee: round2(paymentFee),
      adFee: round2(adFee),
      totalFees: round2(marketplaceFee + paymentFee + adFee),
      cogs: round2(cogs),
      shipCost: round2(shipCost),
      net: round2(net),
      margin: Math.round(margin * 10) / 10,
      breakEven: isFinite(breakEven) ? Math.round(breakEven * 100) / 100 : null,
      targetPrice: isFinite(targetPrice) ? Math.round(targetPrice * 100) / 100 : null,
      targetMargin: targetMargin,
      feePct: feePct,
      payPct: payPct,
      adPct: adPct,
      ratesVersion: RATES_VERSION
    };
  }

  function groupDigits(text) {
    return text.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function money(value, currency) {
    var c = currency || 'USD';
    var n = num(value, 0);
    var symbols = { USD: '$', KRW: '₩', EUR: '€', GBP: '£', AUD: 'A$', CAD: 'C$' };
    var symbol = symbols[c] || '$';
    if (c === 'KRW') {
      return symbol + groupDigits(String(Math.round(n)));
    }
    var sign = n < 0 ? '-' : '';
    var abs = Math.abs(n).toFixed(2);
    return sign + symbol + abs;
  }

  /* Reads the main product price from a page document.
   * Order: JSON-LD Product/Offer, Open Graph product price, then known site selectors.
   * Returns { price, currency, source } or null.
   */
  function readPagePrice(doc, hostname) {
    if (!doc) return null;
    var currency = 'USD';

    var scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    var i;
    for (i = 0; i < scripts.length; i += 1) {
      var found = priceFromJsonLd(scripts[i].textContent);
      if (found) return found;
    }

    var metaPrice = doc.querySelector('meta[property="product:price:amount"], meta[property="og:price:amount"]');
    if (metaPrice) {
      var mpCurrency = doc.querySelector('meta[property="product:price:currency"], meta[property="og:price:currency"]');
      return {
        price: num(metaPrice.getAttribute('content'), 0),
        currency: mpCurrency ? mpCurrency.getAttribute('content') : currency,
        source: 'meta'
      };
    }

    var selectors = [
      '[data-testid="price-value"]',
      '#priceblock_ourprice',
      '#corePrice_feature_div .a-offscreen',
      '#price_inside_buybox',
      '.x-price-primary .ux-textspans',
      '[data-buy-box-region="price"] .wt-text-title-03',
      '.wt-text-title-larger',
      '.product__price',
      '.price__current',
      '[itemprop="price"]'
    ];
    for (i = 0; i < selectors.length; i += 1) {
      var el = doc.querySelector(selectors[i]);
      if (!el) continue;
      var raw = el.getAttribute('content') || el.textContent || '';
      var parsed = parseMoney(raw);
      if (parsed) return { price: parsed.price, currency: parsed.currency, source: 'dom' };
    }

    return null;
  }

  function priceFromJsonLd(text) {
    if (!text) return null;
    var data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      return null;
    }
    var items = Array.isArray(data) ? data : [data];
    for (var i = 0; i < items.length; i += 1) {
      var node = items[i];
      if (!node) continue;
      if (Array.isArray(node['@graph'])) {
        items = items.concat(node['@graph']);
        continue;
      }
      var type = node['@type'];
      var isProduct = type === 'Product' || (Array.isArray(type) && type.indexOf('Product') !== -1);
      if (!isProduct) continue;
      var offers = node.offers;
      if (Array.isArray(offers)) offers = offers[0];
      if (!offers) continue;
      var price = offers.price !== undefined ? offers.price : offers.lowPrice;
      if (price === undefined) continue;
      return {
        price: num(price, 0),
        currency: offers.priceCurrency || 'USD',
        source: 'json-ld'
      };
    }
    return null;
  }

  /* Parses "US $12.34", "KRW 21,881.24", "₩21,881", "$12.34".
   * In marketplaces, the listing currency is the one printed; mixed locales exist.
   */
  function parseMoney(raw) {
    if (!raw) return null;
    var text = String(raw).replace(/\u00a0/g, ' ').trim();
    var currency = 'USD';
    if (/₩|KRW/i.test(text)) currency = 'KRW';
    else if (/€|EUR/i.test(text)) currency = 'EUR';
    else if (/£|GBP/i.test(text)) currency = 'GBP';
    else if (/A\$|AUD/i.test(text)) currency = 'AUD';
    else if (/C\$|CAD/i.test(text)) currency = 'CAD';
    var match = text.match(/-?[0-9][0-9.,\s']*/);
    if (!match) return null;
    var digits = match[0].replace(/[^0-9.,]/g, '');
    if (!digits) return null;
    // Thousands and decimal separators differ by locale: 1,234.56 / 1.234,56 / 1 234,56
    var lastComma = digits.lastIndexOf(',');
    var lastDot = digits.lastIndexOf('.');
    if (lastComma > -1 && lastDot > -1) {
      if (lastComma > lastDot) digits = digits.replace(/\./g, '').replace(',', '.');
      else digits = digits.replace(/,/g, '');
    } else if (lastComma > -1) {
      digits = /,\d{2}$/.test(digits) ? digits.replace(',', '.') : digits.replace(/,/g, '');
    } else if (lastDot > -1 && (digits.match(/\./g) || []).length > 1) {
      digits = digits.replace(/\./g, '');
    }
    var value = parseFloat(digits);
    if (!isFinite(value) || value <= 0) return null;
    return { price: value, currency: currency };
  }

  var api = {
    RATES_VERSION: RATES_VERSION,
    MARKETPLACES: MARKETPLACES,
    byId: byId,
    calculate: calculate,
    money: money,
    parseMoney: parseMoney,
    readPagePrice: readPagePrice
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.SMCFees = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
