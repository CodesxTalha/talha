// Services: vertical scroll drives the card row sideways. The centred card stands straight at full size,
// the ones beside it lean away a little. On phones (or reduced motion) it is a plain swipe row instead.
(function () {
    var pin = document.querySelector('.svc-pin');
    var track = document.querySelector('.svc-track');
    if (!pin || !track) return;
    var cards = [].slice.call(track.children);
    var cur = document.querySelector('.svc-cur');
    var ticking = false;
    var native = function () { return matchMedia('(max-width: 760px), (prefers-reduced-motion: reduce)').matches; };
    var clamp = function (v) { return Math.min(1, Math.max(0, v)); };

    function layout() {
        if (native()) { pin.style.removeProperty('--pin'); track.style.transform = ''; return; }
        var dist = track.scrollWidth - document.documentElement.clientWidth;
        pin.style.setProperty('--pin', (innerHeight + Math.max(0, dist)) + 'px');
    }
    var tp = 0, cp = 0, last = 0, sk = 0, running = false;
    function target() {
        var r = pin.getBoundingClientRect();
        return clamp(-r.top / Math.max(1, r.height - innerHeight));
    }
    // Eased follow: the row glides after the scroll instead of being bolted to it; speed skews the art.
    function frame() {
        var vw = document.documentElement.clientWidth;
        var dist = Math.max(0, track.scrollWidth - vw);
        tp = target();
        cp += (tp - cp) * 0.14;
        if (Math.abs(tp - cp) < 0.0002) cp = tp;
        var vel = (cp - last) * dist; last = cp;                  // px moved this frame
        sk += (Math.max(-7, Math.min(7, vel * -0.35)) - sk) * 0.2;
        track.style.transform = 'translate3d(' + (-cp * dist).toFixed(1) + 'px,0,0)';
        var mid = vw / 2, best = 0, bd = 1e9;
        cards.forEach(function (c, i) {
            var b = c.getBoundingClientRect();
            var off = (b.left + b.width / 2 - mid) / vw;            // -0.5 .. 0.5 across the screen
            var a = Math.min(1, Math.abs(off) * 2);
            c.style.setProperty('--rot', (off * 7).toFixed(2) + 'deg');
            c.style.setProperty('--sc', (1 - a * 0.07).toFixed(3));
            c.style.setProperty('--ty', ((i % 2 ? 1 : -1) * a * 80 + a * a * 24).toFixed(1) + 'px');          // centre card rides highest
            c.style.setProperty('--op', (1 - a * 0.14).toFixed(3));
            c.style.setProperty('--px', (-off * b.width * 0.2).toFixed(1) + 'px'); // art drifts slower than the card
            c.style.setProperty('--tx', (off * b.width * 0.12).toFixed(1) + 'px');  // text drifts the other way
            c.style.setProperty('--sk', sk.toFixed(2) + 'deg');
            c.style.setProperty('--tv', clamp(1.7 - a * 1.5).toFixed(3));          // description shows on the centred card
            if (Math.abs(off) < bd) { bd = Math.abs(off); best = i; }
        });
        if (cur) cur.textContent = String(best + 1).padStart(2, '0');
        var bar = document.querySelector('.svc-prog b'); if (bar) bar.style.setProperty('--sp', cp.toFixed(4));
        if (Math.abs(tp - cp) > 0.0002 || Math.abs(sk) > 0.02) requestAnimationFrame(frame); else running = false;
    }
    function update() {
        ticking = false;
        if (native()) { running = false; cards.forEach(function (c) { ['--rot','--sc','--ty','--op','--px','--tx','--sk','--tv'].forEach(function (k) { c.style.removeProperty(k); }); }); return; }
        if (!running) { running = true; requestAnimationFrame(frame); }
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', function () { layout(); req(); });
    if (window.lenis && window.lenis.on) window.lenis.on('scroll', req);
    layout(); update();
    addEventListener('load', function () { layout(); update(); });
})();
