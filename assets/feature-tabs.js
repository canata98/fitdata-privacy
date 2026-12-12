(function () {
  'use strict';
  // "New in 4.0": each tile is a tab; selecting one shows its screenshot in the phone.
  document.querySelectorAll('[data-feature-tabs]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var shots = root.querySelectorAll('.neu-shot');
    var panel = root.querySelector('[role="tabpanel"]');
    if (!tabs.length || !shots.length) return;

    function select(index, focus) {
      current = index;
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
      });
      shots.forEach(function (shot) {
        var on = shot.getAttribute('data-shot') === String(index);
        shot.classList.toggle('is-active', on);
        if (on) {
          var img = shot.querySelector('img');
          if (img) img.loading = 'eager';
        }
      });
      if (panel) panel.setAttribute('aria-labelledby', tabs[index].id);
      if (focus) {
        tabs[index].focus();
        tabs[index].scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i, false); });
      tab.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % tabs.length;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next !== null) { event.preventDefault(); select(next, true); }
      });
    });

    // Phone width: the tiles scroll sideways; the centred tile selects its screenshot.
    var list = root.querySelector('[role="tablist"]');
    var current = 0;
    var timer = null;
    if (list) {
      list.addEventListener('scroll', function () {
        if (list.scrollWidth <= list.clientWidth + 1) return;
        clearTimeout(timer);
        timer = setTimeout(function () {
          var mid = list.getBoundingClientRect().left + list.clientWidth / 2;
          var best = 0, bestDist = Infinity;
          tabs.forEach(function (tab, i) {
            var r = tab.getBoundingClientRect();
            var d = Math.abs(r.left + r.width / 2 - mid);
            if (d < bestDist) { bestDist = d; best = i; }
          });
          if (best !== current) select(best, false);
        }, 120);
      }, { passive: true });
    }

    // Load the other screenshots once the section is close, so switching is instant.
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        root.querySelectorAll('.neu-shot img').forEach(function (img) { img.loading = 'eager'; });
        io.disconnect();
      }, { rootMargin: '400px 0px' });
      io.observe(root);
    }
  });
})();
