(function () {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var els = document.querySelectorAll('.home .home-about, .home > main > .work-head, .home .shots img, .home .outro');
    var io = new IntersectionObserver(function (list) {
        list.forEach(function (e) {
            if (!e.isIntersecting) return;
            e.target.classList.add('in');
            io.unobserve(e.target);
        });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.transitionDelay = (el.matches('img') ? (i % 2) * 90 : 0) + 'ms';
        io.observe(el);
    });
})();
