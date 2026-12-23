(function () {
    // Fit the name to the full content width.
    var wm = document.getElementById('wm');
    function fit() {
        if (!wm) return;
        var box = wm.parentNode.clientWidth;
        wm.style.fontSize = '100px';
        var w = wm.getBoundingClientRect().width;
        if (w) wm.style.fontSize = (100 * box / w) + 'px';
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    addEventListener('resize', fit);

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
