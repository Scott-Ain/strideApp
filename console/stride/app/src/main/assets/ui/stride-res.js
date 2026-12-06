/* ===========================================================================
   STRIDE · which screen is this?
   ---------------------------------------------------------------------------
   The console comes with one of two displays, 1280x800 or 1920x1080, and every
   page is laid out in fixed pixels for one of them. This runs first, in the
   <head>, so the layout is decided before anything is drawn.

   Where the answer comes from: Settings → Display → Screen resolution. That is
   "Auto" (what the console measured and saved at start-up) or a fixed choice,
   and the app hands over whichever applies through Stride.resolution(). In a
   desktop browser, where there is no app, ?res=1920x1080 forces one and the
   window size decides otherwise.

   What it does with the answer:
     * puts `res1920` or `res1280` on <html>, for CSS to key on;
     * sets the viewport meta to match;
     * publishes window.STRIDE_RES, for script to key on:
         w, h        the screen
         hi          true on the 1920x1080 screen
         stageW/H    the size of the page's own coordinate space
         scale       how much a 1280x800 page has been enlarged (1 otherwise)
     * for a page designed for 1280x800 only (data-design="1280") on the large
       screen, enlarges the whole page to fit and centres it. Those pages have
       no 1920x1080 layout of their own; the original interface does, and is
       declared data-design="native" because it adjusts itself to STRIDE_RES.

   Plain ES5: the console's WebView is old.
   =========================================================================== */
(function (g) {
  var tag = document.currentScript;
  var design = (tag && tag.getAttribute('data-design')) || 'native';

  var res = '';
  try { if (g.Stride && g.Stride.resolution) res = String(g.Stride.resolution()); } catch (e) {}
  if (!/^\d+x\d+$/.test(res)) {
    var m = /[?&]res=(\d+x\d+)/.exec(g.location.search);
    res = m ? m[1]
            : (Math.max(g.innerWidth || 0, g.innerHeight || 0) >= 1600 ? '1920x1080' : '1280x800');
  }
  var parts = res.split('x');
  var W = parseInt(parts[0], 10), H = parseInt(parts[1], 10);
  var hi = W >= 1600;

  var R = { res: res, w: W, h: H, hi: hi, stageW: W, stageH: H, scale: 1, design: design };
  var de = document.documentElement;
  de.className += (de.className ? ' ' : '') + (hi ? 'res1920' : 'res1280');

  var meta = document.querySelector('meta[name=viewport]');
  if (meta) meta.setAttribute('content', 'width=' + W + ',height=' + H + ',initial-scale=1');

  if (design === '1280') {
    R.stageW = 1280;
    R.stageH = 800;
    if (hi) {
      var s = Math.min(W / 1280, H / 800);
      var x = Math.round((W - 1280 * s) / 2), y = Math.round((H - 800 * s) / 2);
      R.scale = s;
      var st = document.createElement('style');
      st.textContent =
        'html{width:' + W + 'px!important;height:' + H + 'px!important;overflow:hidden}' +
        /* The body's own background is dropped so the <html> one, which these
           pages all set as well, runs edge to edge instead of stopping at the
           enlarged page. */
        'body{position:absolute!important;left:' + x + 'px;top:' + y + 'px;' +
        'transform:scale(' + s + ');-webkit-transform:scale(' + s + ');' +
        'transform-origin:0 0;-webkit-transform-origin:0 0;background:none!important}';
      document.head.appendChild(st);
    }
  }
  g.STRIDE_RES = R;
})(window);
