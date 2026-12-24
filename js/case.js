(function () {
    'use strict';
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.Lenis && !still) {
        var lenis = new Lenis({ duration: 1.1, smoothWheel: true });
        window.lenis = lenis;
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    var items = document.querySelectorAll('[data-r]');
    if ('IntersectionObserver' in window && !still) {
        var io = new IntersectionObserver(function (l) {
            l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
        }, { threshold: .12 });
        items.forEach(function (el) { io.observe(el); });
    } else items.forEach(function (el) { el.classList.add('in'); });

    // Custom scroll indicator (same as the home page): drag the thumb or click the track.
    var bar = document.querySelector('.scroll'), thumb = bar && bar.firstElementChild;
    if (bar) {
        var cta = document.querySelector('.cs-cta');
        var onScroll = function () {
            var max = document.documentElement.scrollHeight - innerHeight;
            var p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
            thumb.style.transform = 'translateY(' + p * (bar.clientHeight - thumb.clientHeight) + 'px)';
            bar.classList.toggle('light', !(cta && scrollY + innerHeight / 2 > cta.offsetTop));
        };
        addEventListener('scroll', onScroll, { passive: true });
        addEventListener('resize', onScroll);
        onScroll();
        var dragging = false;
        var toRatio = function (clientY) {
            var r = bar.getBoundingClientRect(), th = thumb.offsetHeight;
            var t = Math.min(1, Math.max(0, (clientY - r.top - th / 2) / (r.height - th)));
            var y = t * (document.documentElement.scrollHeight - innerHeight);
            if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
        };
        bar.addEventListener('pointerdown', function (e) { dragging = true; bar.classList.add('drag'); bar.setPointerCapture(e.pointerId); toRatio(e.clientY); e.preventDefault(); });
        bar.addEventListener('pointermove', function (e) { if (dragging) toRatio(e.clientY); });
        var stop = function () { dragging = false; bar.classList.remove('drag'); };
        bar.addEventListener('pointerup', stop);
        bar.addEventListener('pointercancel', stop);
    }
})();

// Phone menu.
(function () {
    var nav = document.querySelector('.nav');
    var btn = nav && nav.querySelector('.menu');
    if (!btn) return;
    function set(open) { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    btn.addEventListener('click', function () { set(!nav.classList.contains('open')); });
    nav.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();
