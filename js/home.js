(function () {
    var hero = document.querySelector('.hero');

    // Fit the name to the full content width, measured on the real letter shapes.
    // One line everywhere; on phones it is stretched taller so it never looks tiny.
    var wm = document.getElementById('wm');
    var words = wm ? wm.querySelectorAll('.w') : [];
    function fit() {
        if (!wm) return;
        var box = wm.parentNode.clientWidth;
        var mobile = matchMedia('(max-width: 760px)').matches;
        var cs = getComputedStyle(wm), ctx = fit.ctx || (fit.ctx = document.createElement('canvas').getContext('2d'));
        // Width comes from the DOM (canvas ignores font-stretch in Safari); vertical metrics from the canvas.
        wm.style.transform = 'none';
        wm.style.fontSize = '100px';
        var w100 = wm.getBoundingClientRect().width;
        var size = 100 * box / w100, shiftX = 0;
        var stretch = mobile ? 1.35 : 1;      // phones: same one-line name, just taller so it isn't tiny
        wm.style.fontSize = size + 'px';
        // Sit the baseline exactly on the hero's bottom edge (computed from font metrics, same in every browser).
        ctx.font = cs.fontWeight + ' 100px ' + cs.fontFamily;
        var fm = ctx.measureText('Hg');
        var asc = fm.fontBoundingBoxAscent, desc = fm.fontBoundingBoxDescent;
        var lh = parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) || .8;     // unitless ratio
        if (!isFinite(lh) || lh > 3) lh = .8;
        var lineH = lh * size;
        var baseFromTop = (lineH - (asc + desc) * size / 100) / 2 + asc * size / 100;
        var gap = lineH - baseFromTop;                                          // distance baseline -> line bottom
        wm.style.transformOrigin = '0 ' + baseFromTop + 'px';                   // scale about the baseline
        wm.style.transform = 'translate(' + shiftX + 'px,' + Math.ceil(gap + 2) + 'px) scaleY(' + stretch + ')';
        hero.style.setProperty('--wmh', baseFromTop * 0.92 * stretch + 'px');
    }
    // The name is only shown once the real font is in (it is preloaded), so it is never measured or drawn in a fallback.
    function ready() { fit(); document.documentElement.classList.add('fit-ready'); }
    if (document.fonts && document.fonts.load) {
        Promise.race([document.fonts.load('800 100px "Bricolage Grotesque"', 'Talha Khalid'), new Promise(function (r) { setTimeout(r, 2500); })]).then(ready, ready);
    } else ready();
    addEventListener('resize', fit);

    // Lenis smooth scroll.
    if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var lenis = window.lenis = new Lenis({ duration: 1.1, smoothWheel: true });
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }

    // Navbar: rides with the hero and is never shown inside it. Below the hero it hides on scroll
    // down, shows on scroll up, and slides in once as you cross the hero's bottom edge.
    var nav = document.getElementById('nav');
    if (nav) {
        var last = scrollY, crossed = false;
        function navTick() {
            var y = Math.max(0, scrollY), h = nav.offsetHeight, heroH = hero.offsetHeight;
            if (y <= h) {                       // top of the page: moves with the hero
                nav.style.transition = 'none';
                nav.style.transform = 'translateY(' + -y + 'px)';
                nav.classList.remove('solid', 'dark', 'hide');
                crossed = false;
            } else {
                nav.style.transition = '';
                nav.style.transform = '';
                nav.classList.remove('dark');
                if (y < heroH - h) {            // anywhere inside the hero (except the very top): never shown
                    nav.classList.remove('solid');
                    nav.classList.add('hide');
                    crossed = false;
                } else {                        // below the hero: slides in on scroll up, hides on scroll down
                    nav.classList.add('solid');
                    if (!crossed) { crossed = true; nav.classList.remove('hide'); }   // just crossed the hero: show
                    else if (y > last + 4) nav.classList.add('hide');                 // scrolling down: hide
                    else if (y < last - 4) nav.classList.remove('hide');              // scrolling up: show
                }
            }
            if (Math.abs(y - last) > 4) last = y;
        }
        addEventListener('scroll', navTick, { passive: true });
        addEventListener('resize', navTick);
        navTick();
    }

    // Hero parallax: layers drift at different speeds while the hero scrolls away.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var ticking = false;
        function parallax() {
            ticking = false;
            var p = Math.min(Math.max(scrollY, 0), hero.offsetHeight);
            hero.style.setProperty('--py', p + 'px');
            hero.style.setProperty('--pf', Math.max(0, 1 - p / (hero.offsetHeight * 0.55)).toFixed(3));
        }
        addEventListener('scroll', function () {
            if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
        }, { passive: true });
        parallax();
    }

    // Custom scroll indicator.
    var bar = document.querySelector('.scroll'), thumb = bar && bar.firstElementChild;
    function onScroll() {
        if (!bar) return;
        var max = document.documentElement.scrollHeight - innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
        thumb.style.transform = 'translateY(' + p * (bar.clientHeight - thumb.clientHeight) + 'px)';
        var ct = document.getElementById('contact');
        var overContact = ct && scrollY + innerHeight / 2 > ct.offsetTop;
        bar.classList.toggle('light', scrollY > hero.offsetHeight - innerHeight / 2 && !overContact);
    }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();

    // Drag the indicator (or click the track) to scroll.
    if (bar) {
        var dragging = false;
        function scrollToRatio(clientY) {
            var r = bar.getBoundingClientRect(), th = thumb.offsetHeight;
            var t = Math.min(1, Math.max(0, (clientY - r.top - th / 2) / (r.height - th)));
            var y = t * (document.documentElement.scrollHeight - innerHeight);
            if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true });
            else scrollTo(0, y);
        }
        bar.addEventListener('pointerdown', function (e) {
            dragging = true;
            bar.classList.add('drag');
            bar.setPointerCapture(e.pointerId);
            scrollToRatio(e.clientY);
            e.preventDefault();
        });
        bar.addEventListener('pointermove', function (e) { if (dragging) scrollToRatio(e.clientY); });
        function stop() { dragging = false; bar.classList.remove('drag'); }
        bar.addEventListener('pointerup', stop);
        bar.addEventListener('pointercancel', stop);
    }

    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Fade the about blocks in.
    if ('IntersectionObserver' in window && !still) {
        var io = new IntersectionObserver(function (list) {
            list.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add('in');
                io.unobserve(e.target);
            });
        }, { threshold: .15 });
        document.querySelectorAll('[data-r]').forEach(function (el) { io.observe(el); });
    } else {
        document.querySelectorAll('[data-r]').forEach(function (el) { el.classList.add('in'); });
    }
})();

// Copy-to-clipboard buttons (contact email).
document.querySelectorAll('[data-copy]').forEach(function (b) {
    var label = b.querySelector('span'), t;
    b.addEventListener('click', function () {
        var text = b.getAttribute('data-copy');
        var ok = function () {
            label.textContent = 'Copied';
            b.classList.add('done');
            clearTimeout(t);
            t = setTimeout(function () { label.textContent = 'Copy'; b.classList.remove('done'); }, 1800);
        };
        var legacy = function () {
            var ta = document.createElement('textarea');
            ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select();
            try { if (document.execCommand('copy')) ok(); } catch (e) {}
            ta.remove();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, legacy);
        else legacy();
    });
});

// Phone menu: the links open as a panel under the bar.
(function () {
    var nav = document.getElementById('nav') || document.querySelector('.nav');
    var btn = nav && nav.querySelector('.menu');
    if (!btn) return;
    function set(open) { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    btn.addEventListener('click', function () { set(!nav.classList.contains('open')); });
    nav.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();

// Local time in Islamabad, next to the city name in the hero.
(function () {
    var el = document.getElementById('clock');
    if (!el || !window.Intl) return;
    var f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Karachi' });
    function tick() { el.textContent = '· ' + f.format(new Date()); }
    tick(); setInterval(tick, 20000);
})();
