(function () {
    var hero = document.querySelector('.hero');

    // Fit the name to the full content width.
    var wm = document.getElementById('wm');
    function fit() {
        if (!wm) return;
        var box = wm.parentNode.clientWidth;
        wm.style.fontSize = '100px';
        var w = wm.getBoundingClientRect().width;
        if (w) wm.style.fontSize = (99 * box / w) + 'px';
        // Sit the baseline exactly on the hero's bottom edge.
        if (!wm.mk) {
            wm.mk = document.createElement('i');
            wm.mk.style.cssText = 'display:inline-block;width:0;height:0';
            wm.appendChild(wm.mk);
        }
        var gap = wm.getBoundingClientRect().bottom - wm.mk.getBoundingClientRect().bottom;
        wm.style.transform = 'translateY(' + (Math.ceil(gap) + 2) + 'px)';
        hero.style.setProperty('--wmh', (wm.offsetHeight - gap) * 0.92 + 'px');
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    addEventListener('resize', fit);

    // Lenis smooth scroll.
    if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var lenis = new Lenis({ duration: 1.1, smoothWheel: true });
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }

    // Custom scroll indicator.
    var bar = document.querySelector('.scroll'), thumb = bar && bar.firstElementChild;
    function onScroll() {
        if (!bar) return;
        var max = document.documentElement.scrollHeight - innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
        thumb.style.transform = 'translateY(' + p * (bar.clientHeight - thumb.clientHeight) + 'px)';
        bar.classList.toggle('light', scrollY > hero.offsetHeight - innerHeight / 2);
    }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();

    // Scroll reveal for the about rows.
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io = new IntersectionObserver(function (list) {
        list.forEach(function (e) {
            if (!e.isIntersecting) return;
            e.target.classList.add('in');
            io.unobserve(e.target);
        });
    }, { threshold: .15 });
    document.querySelectorAll('.row').forEach(function (el) {
        el.classList.add('reveal');
        io.observe(el);
    });
})();
