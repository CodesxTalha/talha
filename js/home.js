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
        hero.style.setProperty('--wmh', wm.offsetHeight * 0.84 + 'px');
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    addEventListener('resize', fit);

    // Grid lines light up around the cursor.
    var lines = hero.querySelector('.lines');
    if (lines && matchMedia('(hover: hover)').matches) {
        var hi = lines.cloneNode(true);
        hi.classList.add('hi');
        lines.after(hi);
        hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect();
            hero.style.setProperty('--mx', (e.clientX - r.left - hi.offsetLeft) + 'px');
            hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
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
