/* Live drop-in picker.
   Availability comes from TicketSnap via our own Netlify function: their API
   sends no Access-Control-Allow-Origin, so the browser cannot call it directly.
   Session types and prices are read from their config rather than hard-coded
   here, so they can never drift out of sync with what actually gets charged. */
(function () {
  var types = document.getElementById('bkTypes');
  if (!types) return;

  var API = '/.netlify/functions/ticketsnap';
  var elDate = document.getElementById('bkDate');
  var elSlots = document.getElementById('bkSlots');
  var elFoot = document.getElementById('bkFoot');
  var bPrev = document.getElementById('bkPrev');
  var bNext = document.getElementById('bkNext');
  var CFG = null, TZ = 'America/Vancouver';
  var state = { type: null, date: new Date() };

  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { var t = new Date(); t.setHours(0, 0, 0, 0); return t; }

  function renderTypes() {
    types.innerHTML = '';
    CFG.types.forEach(function (t) {
      var b = document.createElement('button');
      b.className = 'bk-type';
      b.type = 'button';
      b.setAttribute('aria-pressed', state.type && state.type.id === t.id ? 'true' : 'false');
      b.innerHTML = '<div class="n">' + t.title.replace(/-/g, ' ') + '</div>' +
                    '<div class="p">$' + t.price + '</div>' +
                    '<div class="d">' + t.duration_minutes + ' min on the synthetic ice</div>';
      b.onclick = function () { state.type = t; renderTypes(); load(); };
      types.appendChild(b);
    });
  }

  function renderDate() {
    var txt = state.date.toLocaleDateString(undefined,
      { weekday: 'long', month: 'short', day: 'numeric', timeZone: TZ });
    elDate.innerHTML = txt.replace(/^(\w+)/, '<span>$1</span>');
    bPrev.disabled = ymd(state.date) <= ymd(today());
  }

  function handoff(slot) {
    var u = new URL(CFG.handoff);
    u.searchParams.set('ticket_price_option_id', String(state.type.id));
    u.searchParams.set('slot_start', slot.start);
    window.open(u.toString(), '_blank', 'noopener,noreferrer');
  }

  function load() {
    renderDate();
    if (!state.type) {
      elSlots.innerHTML = '<p class="bk-msg">Choose a session type to see available times.</p>';
      return;
    }
    elSlots.innerHTML = '<p class="bk-msg">Loading availability&hellip;</p>';
    fetch(API + '?resource=availability&date=' + ymd(state.date) +
          '&type=' + state.type.id + '&_=' + Date.now(),
          { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        var open = (j.slots || []).filter(function (x) { return x.available; });
        if (!open.length) {
          elSlots.innerHTML = '<p class="bk-msg">No times available on this day. Try another date.</p>';
          return;
        }
        elSlots.innerHTML = '';
        open.forEach(function (x) {
          var b = document.createElement('button');
          b.className = 'bk-slot';
          b.type = 'button';
          b.setAttribute('role', 'option');
          b.textContent = new Date(x.start).toLocaleTimeString(undefined,
            { hour: 'numeric', minute: '2-digit', timeZone: TZ });
          b.onclick = function () { handoff(x); };
          elSlots.appendChild(b);
        });
      })
      .catch(function (e) {
        elSlots.innerHTML = '<p class="bk-msg">Could not load availability right now. ' +
          'Text Grant at <a href="tel:7783029245" style="color:var(--gold);">778-302-9245</a> ' +
          'and he will get you booked.</p>';
      });
  }

  function step(n) { var d = new Date(state.date); d.setDate(d.getDate() + n); state.date = d; load(); }
  bPrev.onclick = function () { step(-1); };
  bNext.onclick = function () { step(1); };

  fetch(API + '?resource=config', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (cfg) {
      if (cfg.error) throw new Error(cfg.error);
      CFG = cfg;
      TZ = cfg.timeZone || TZ;
      elFoot.innerHTML = 'Times shown in Pacific. Choosing a slot opens checkout in a new tab. ' +
                         'Booking opens ' + cfg.horizonDays + ' days ahead.';
      renderTypes();
      load();
    })
    .catch(function () {
      elFoot.innerHTML = 'Live booking is temporarily unavailable. ' +
        'Text Grant at <a href="tel:7783029245" style="color:var(--gold);">778-302-9245</a>.';
      elSlots.innerHTML = '';
    });
})();
