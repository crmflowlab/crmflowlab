/* GA4 conversions for the embedded booking calendar and contact form.
   The widgets run in cross-origin iframes and report a successful submit via postMessage.
   No visitor details are sent to Analytics. */
(function () {
  'use strict';
  var ORIGIN = 'https://api.leadconnectorhq.com';
  var sent = {};

  function sourceFrame(win) {
    var frames = document.getElementsByTagName('iframe');
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow === win) return frames[i];
    }
    return null;
  }

  function track(name, params) {
    if (sent[name] || typeof window.gtag !== 'function') return;
    sent[name] = true;
    window.gtag('event', name, params);
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== ORIGIN || !Array.isArray(e.data)) return;
    var frame = sourceFrame(e.source);
    if (!frame) return;
    var src = frame.getAttribute('src') || '';

    if (src.indexOf('/widget/booking/') > -1 && e.data[0] === 'msgsndr-booking-complete') {
      track('book_appointment', { method: 'booking_calendar' });
    } else if (src.indexOf('/widget/form/') > -1 && e.data[0] === 'set-sticky-contacts' &&
               String(e.data[1]).indexOf('embedded_iframe_') === 0) {
      track('generate_lead', { method: 'contact_form' });
    }
  });
})();
