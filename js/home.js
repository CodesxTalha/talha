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
        ctx.font = cs.fontWeight + ' 100px ' + cs.fontFamily;
        ctx.fontStretch = 'condensed';
        function ink(t) {
            var m = ctx.measureText(t);
            return { l: -m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight };
        }
        var m = ink(words[0].textContent + ' ' + words[1].textContent);
        var size = 100 * box / m.w, shiftX = -m.l * size / 100;
        var stretch = mobile ? 1.35 : 1;      // phones: same one-line name, just taller so it isn't tiny
        wm.style.fontSize = size + 'px';
        // Sit the baseline exactly on the hero's bottom edge.
        if (!wm.mk) {
            wm.mk = document.createElement('i');
            wm.mk.style.cssText = 'display:inline-block;width:0;height:0';
            words[1].appendChild(wm.mk);
        }
        wm.style.transform = 'none';
        var gap = wm.getBoundingClientRect().bottom - wm.mk.getBoundingClientRect().bottom;
        wm.style.transformOrigin = '0 ' + (wm.offsetHeight - gap) + 'px';   // scale about the baseline
        wm.style.transform = 'translate(' + shiftX + 'px,' + (Math.ceil(gap) + 2) + 'px) scaleY(' + stretch + ')';
        hero.style.setProperty('--wmh', (wm.offsetHeight - gap) * 0.92 * stretch + 'px');
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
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
        bar.classList.toggle('light', scrollY > hero.offsetHeight - innerHeight / 2);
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

    // Project videos: the only control is a hairline progress bar.
    // Tap = pause / play, hold = 2x while held. Each video plays only while on screen.
    document.querySelectorAll('.shot video').forEach(function (v) {
        var fig = v.parentNode, userPaused = false, dragging = false, raf = 0;
        var vc = document.createElement('div');
        vc.className = 'vc';
        vc.innerHTML = '<div class="bar" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="trk"><i class="fill"></i></span></div>';
        fig.appendChild(vc);
        var bar = vc.querySelector('.bar');
        v.disablePictureInPicture = true;
        v.setAttribute('controlsList', 'nodownload noplaybackrate nofullscreen noremoteplayback');
        fig.addEventListener('contextmenu', function (e) { e.preventDefault(); });

        function paint() {
            var d = v.duration || 0, p = d ? v.currentTime / d : 0;
            vc.style.setProperty('--p', (p * 100).toFixed(3) + '%');
            bar.setAttribute('aria-valuenow', Math.round(p * 100));
        }
        function loop() { paint(); raf = v.paused ? 0 : requestAnimationFrame(loop); }
        function state() {
            if (!v.paused && !raf) raf = requestAnimationFrame(loop);
            paint();
        }
        function toggle() {
            if (v.paused) { userPaused = false; v.play().catch(function () {}); }
            else { userPaused = true; v.pause(); }
        }
        function seek(x) {
            var r = bar.getBoundingClientRect();
            v.currentTime = Math.min(1, Math.max(0, (x - r.left) / r.width)) * (v.duration || 0);
            paint();
        }
        v.addEventListener('play', state);
        v.addEventListener('pause', state);
        v.addEventListener('loadedmetadata', paint);
        v.addEventListener('durationchange', paint);

        var holdT = 0, held = false;
        fig.addEventListener('pointerdown', function (e) {
            if (e.button || bar.contains(e.target)) return;
            held = false;
            clearTimeout(holdT);
            holdT = setTimeout(function () {
                held = true; holdT = 0;
                v.playbackRate = 2; fig.classList.add('is-fast');
                if (v.paused) v.play().catch(function () {});
            }, 260);
        });
        function release(e) {
            var tap = holdT && e.type === 'pointerup';
            clearTimeout(holdT); holdT = 0;
            if (held) { v.playbackRate = 1; fig.classList.remove('is-fast'); held = false; }
            else if (tap) toggle();
        }
        fig.addEventListener('pointerup', function (e) { if (!bar.contains(e.target)) release(e); });
        fig.addEventListener('pointercancel', release);
        fig.addEventListener('pointerleave', release);

        bar.addEventListener('pointerdown', function (e) {
            dragging = true; fig.classList.add('is-scrub'); bar.setPointerCapture(e.pointerId); seek(e.clientX); e.preventDefault();
        });
        bar.addEventListener('pointermove', function (e) { if (dragging) seek(e.clientX); });
        function endDrag() { dragging = false; fig.classList.remove('is-scrub'); }
        bar.addEventListener('pointerup', endDrag);
        bar.addEventListener('pointercancel', endDrag);
        bar.addEventListener('keydown', function (e) {
            var step = e.key === 'ArrowRight' ? 2 : e.key === 'ArrowLeft' ? -2 : 0;
            if (!step) return;
            v.currentTime = Math.min(v.duration || 0, Math.max(0, v.currentTime + step)); paint(); e.preventDefault();
        });

        state();
        if (still || !('IntersectionObserver' in window)) return;
        new IntersectionObserver(function (l) {
            if (l[0].isIntersecting) { if (!userPaused) v.play().catch(function () {}); }
            else v.pause();
        }, { threshold: .35 }).observe(v);
    });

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
