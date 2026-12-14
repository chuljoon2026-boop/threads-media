/* SoloStack affiliate links.
   Paste each issued tracking URL into window.AFF below; every link carrying
   data-aff="<key>" swaps its href, gets rel="sponsored" and reveals its
   "Affiliate" badge. Leave a key empty to keep the plain outbound link.
   Keys: bonsai, freshbooks, wave, zoho_invoice, shopify, printful, printify, wise, payoneer, stripe, paypal, gumroad, lemonsqueezy, woocommerce, hostinger, zapier, make, helium10, junglescout
*/
window.AFF = {
  bonsai          : "",  /* Bonsai */
  freshbooks      : "",  /* FreshBooks */
  wave            : "",  /* Wave */
  zoho_invoice    : "",  /* Zoho Invoice */
  shopify         : "https://shopify.pxf.io/GbLPd9",  /* Shopify */
  printful        : "",  /* Printful */
  printify        : "",  /* Printify */
  wise            : "",  /* Wise */
  payoneer        : "",  /* Payoneer */
  stripe          : "",  /* Stripe */
  paypal          : "",  /* PayPal */
  gumroad         : "",  /* Gumroad */
  lemonsqueezy    : "",  /* Lemon Squeezy */
  woocommerce     : "",  /* WooCommerce */
  hostinger       : "",  /* Hostinger */
  zapier          : "",  /* Zapier */
  make            : "",  /* Make */
  helium10        : "",  /* Helium 10 */
  junglescout     : "",  /* Jungle Scout */
};

(function () {
  var AFF = window.AFF || {};
  var links = document.querySelectorAll('[data-aff]');
  for (var i = 0; i < links.length; i++) {
    var key = links[i].getAttribute('data-aff');
    var url = AFF[key];
    if (!url) continue;
    links[i].setAttribute('href', url);
    links[i].setAttribute('rel', 'sponsored noopener');
    var card = links[i].closest('.card');
    if (card) {
      var badge = card.querySelector('.affbadge');
      if (badge) badge.hidden = false;
    }
  }
})();
