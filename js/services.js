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
    function update() {
        ticking = false;
        if (native()) { cards.forEach(function (c) { c.style.removeProperty('--rot'); c.style.removeProperty('--sc'); }); return; }
        var vw = document.documentElement.clientWidth;
        var dist = Math.max(0, track.scrollWidth - vw);
        var r = pin.getBoundingClientRect();
        var p = clamp(-r.top / Math.max(1, r.height - innerHeight));
        track.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
        var mid = vw / 2, best = 0, bd = 1e9;
        cards.forEach(function (c, i) {
            var b = c.getBoundingClientRect();
            var off = (b.left + b.width / 2 - mid) / vw;            // -0.5 .. 0.5 across the screen
            var a = Math.min(1, Math.abs(off) * 2);
            c.style.setProperty('--rot', (off * 7).toFixed(2) + 'deg');
            c.style.setProperty('--sc', (1 - a * 0.07).toFixed(3));
            if (Math.abs(off) < bd) { bd = Math.abs(off); best = i; }
        });
        if (cur) cur.textContent = String(best + 1).padStart(2, '0');
        pin.style.setProperty('--sp', p.toFixed(4));
        var bar = document.querySelector('.svc-prog b'); if (bar) bar.style.setProperty('--sp', p.toFixed(4));
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', function () { layout(); req(); });
    if (window.lenis && window.lenis.on) window.lenis.on('scroll', req);
    layout(); update();
    addEventListener('load', function () { layout(); update(); });
})();
