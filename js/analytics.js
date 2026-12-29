/* The Hockey Lab — analytics
 *
 * Inert until a real GA4 measurement ID is set below. With MEASUREMENT_ID
 * empty, nothing loads, no cookie is set and no request leaves the page,
 * so this is safe to ship before the property exists.
 *
 * To switch it on: set MEASUREMENT_ID to the G-XXXXXXXXXX from
 * GA4 > Admin > Data streams > Web. That is the only edit required.
 *
 * ---------------------------------------------------------------------
 * Why the events are split the way they are
 *
 * Booking and payment both finish on someone else's domain (TicketSnap
 * for purchases, Calendly for the free session), so a click on our side
 * is intent, not a sale. Counting clicks as conversions would overstate
 * every number. The three tiers below are deliberately distinct:
 *
 *   select_item     — clicked through to a product or booking page
 *   begin_checkout  — left our site for TicketSnap or Calendly
 *   purchase        — actually completed, evidenced by either a Calendly
 *                     event_scheduled message or a confirmation page view
 *
 * Only `purchase` should be marked as a key event in GA4.
 */
(function () {
  'use strict';

  var MEASUREMENT_ID = ''; // <-- put the G-XXXXXXXXXX here

  if (!MEASUREMENT_ID) {
    window.thlTrack = function () {}; // no-op so callers never break
    return;
  }

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', MEASUREMENT_ID, { anonymize_ip: true });

  window.thlTrack = function (name, params) { gtag('event', name, params || {}); };

  // --- completed bookings -------------------------------------------
  // Calendly posts a message when a booking is actually scheduled. This
  // is a real completion, not a click.
  window.addEventListener('message', function (e) {
    if (!e.data || typeof e.data.event !== 'string') return;
    if (e.origin.indexOf('calendly.com') === -1) return;
    if (e.data.event === 'calendly.event_scheduled') {
      window.thlTrack('purchase', {
        transaction_id: 'calendly-' + Date.now(),
        value: 0,
        currency: 'CAD',
        items: [{ item_name: 'Free 30-Minute Training Session', price: 0 }]
      });
    }
  });

  // Confirmation pages are only reached after a completed purchase.
  var CONFIRMATIONS = {
    'lab-pack-5-confirmation':   ['Lab Pack 5', 275],
    'lab-pack-10-confirmation':  ['Lab Pack 10', 525],
    'mental-edge-confirmation':  ['Mental Edge Cohort', 199],
    'single-session-confirmation': ['Coached Drop-In', 60],
    'free-trial-confirmation':   ['Free Training Session', 0],
    'camp-confirmation':         ['Camp Registration', 0]
  };
  var page = location.pathname.replace(/^\/|\.html$/g, '');
  if (CONFIRMATIONS[page]) {
    window.thlTrack('purchase', {
      transaction_id: page + '-' + Date.now(),
      value: CONFIRMATIONS[page][1],
      currency: 'CAD',
      items: [{ item_name: CONFIRMATIONS[page][0], price: CONFIRMATIONS[page][1] }]
    });
  }

  // --- intent --------------------------------------------------------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/ticketsnap\.ca|calendly\.com/.test(href)) {
      window.thlTrack('begin_checkout', {
        link_url: href,
        link_text: (a.textContent || '').trim().slice(0, 80),
        destination: /ticketsnap/.test(href) ? 'ticketsnap' : 'calendly'
      });
    } else if (/^\/(get-started|train|services|mental-edge|on-ice|book)/.test(href)) {
      window.thlTrack('select_item', {
        link_text: (a.textContent || '').trim().slice(0, 80),
        item_list_name: location.pathname
      });
    }
  }, true);
})();
