// Scroll-linked motion: the lead sentence fills in word by word, and each project video
// grows from an inset frame to its full size as it comes into view.
(function () {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // 1. Lead statement: words fill from muted to full colour while it crosses the screen.
    var lead = document.querySelector('.lead');
    var words = [];
    if (lead) {
        var text = lead.textContent.trim().split(/\s+/);
        lead.textContent = '';
        text.forEach(function (w, i) {
            var s = document.createElement('span');
            s.className = 'fw';
            s.textContent = w;
            lead.appendChild(s);
            if (i < text.length - 1) lead.appendChild(document.createTextNode(' '));
            words.push(s);
        });
    }

    // 2. Project videos.
    var shots = [].slice.call(document.querySelectorAll('.proj .shot'));
    var ticking = false;
    var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
    var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

    function update() {
        ticking = false;
        var vh = innerHeight;
        if (lead && words.length) {
            var r = lead.getBoundingClientRect();
            var p = clamp((vh * 0.88 - r.top) / (vh * 0.88 - vh * 0.22 + r.height * 0.5));
            var n = words.length, f = p * n;
            for (var i = 0; i < n; i++) words[i].style.setProperty('--f', clamp(f - i).toFixed(3));
        }
        for (var j = 0; j < shots.length; j++) {
            var s = shots[j], b = s.getBoundingClientRect();
            if (b.bottom < -200 || b.top > vh + 200) continue;
            // 0 when the top edge enters the screen, 1 once it has reached about 30% from the top.
            var t = ease(clamp((vh - b.top) / (vh * 0.7)));
            s.style.scale = (0.82 + 0.18 * t).toFixed(4);
            s.style.borderRadius = (22 - 14 * t).toFixed(1) + 'px';
        }
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    if (window.lenis && window.lenis.on) window.lenis.on('scroll', req);
    update();
})();
