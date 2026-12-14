/* Live calculator on the landing page. Uses the same engine as the extension. */
(function () {
  'use strict';
  var fees = window.SMCFees;
  if (!fees) return;

  var current = fees.byId('etsy');
  var els = {
    chips: document.getElementById('chips'),
    price: document.getElementById('d-price'),
    cogs: document.getElementById('d-cogs'),
    ship: document.getElementById('d-ship'),
    ad: document.getElementById('d-ad'),
    card: document.getElementById('d-card'),
    net: document.getElementById('d-net'),
    margin: document.getElementById('d-margin'),
    sub: document.getElementById('d-sub'),
    fee: document.getElementById('d-fee'),
    pay: document.getElementById('d-pay'),
    break: document.getElementById('d-break'),
    target: document.getElementById('d-target'),
    note: document.getElementById('d-note')
  };

  function renderChips() {
    els.chips.innerHTML = '';
    fees.MARKETPLACES.forEach(function (mp) {
      if (mp.id === 'custom') return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = mp.short;
      b.setAttribute('aria-selected', mp.id === current.id ? 'true' : 'false');
      b.addEventListener('click', function () {
        current = mp;
        renderChips();
        update();
      });
      els.chips.appendChild(b);
    });
  }

  function update() {
    var currency = current.currency;
    var r = fees.calculate(current, {
      price: els.price.value,
      cogs: els.cogs.value,
      shipCost: els.ship.value,
      adPct: els.ad.value,
      targetMargin: 30
    });
    els.net.textContent = fees.money(r.net, currency);
    els.margin.textContent = r.margin + '% margin';
    els.sub.textContent = 'Order ' + fees.money(r.orderValue, currency) + ' after ' + fees.money(r.totalFees, currency) + ' of fees and ' + fees.money(r.cogs + r.shipCost, currency) + ' of cost';
    els.card.classList.toggle('neg', r.net < 0);
    els.fee.textContent = fees.money(r.marketplaceFee, currency);
    els.pay.textContent = r.payPct ? fees.money(r.paymentFee, currency) : 'in commission';
    els.break.textContent = r.breakEven === null ? '—' : fees.money(r.breakEven, currency);
    els.target.textContent = r.targetPrice === null ? '—' : fees.money(r.targetPrice, currency);
    els.note.textContent = current.name + ' defaults, ' + r.ratesVersion + '. ' + current.note;
  }

  ['price', 'cogs', 'ship', 'ad'].forEach(function (key) {
    els[key].addEventListener('input', update);
  });

  renderChips();
  update();
})();
