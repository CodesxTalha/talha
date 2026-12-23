(function () {
    'use strict';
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
})();
