(function () {
  var THEME_KEY = 'portfolio-theme';
  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var menuToggle = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  var copyBtn = document.getElementById('copy-email');
  var copyLabel = document.getElementById('copy-email-label');
  var yearEl = document.getElementById('year');

  function getTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function setTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {}
    }
  }

  function toggleTheme() {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
  }

  // Sync aria-label with initial theme
  setTheme(getTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  // Keyboard shortcut: press 'D' (outside inputs) to toggle light/dark mode
  document.addEventListener('keydown', function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    var tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (event.target && event.target.isContentEditable)) {
      return;
    }
    if (event.key === 'd' || event.key === 'D') {
      toggleTheme();
    }
  });

  // Follow OS theme changes if user hasn't explicitly chosen one
  var mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  if (mediaQuery && mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', function (e) {
      try {
        if (!localStorage.getItem(THEME_KEY)) {
          setTheme(e.matches ? 'dark' : 'light', false);
        }
      } catch (err) {}
    });
  }

  // Mobile navigation toggle
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // Copy email button
  if (copyBtn && copyLabel) {
    var resetTimer = null;
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || 'rjezmark@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied, fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        var input = document.createElement('input');
        input.value = email;
        document.body.appendChild(input);
        input.select();
        try {
          document.execCommand('copy');
          showCopied();
        } catch (e) {}
        document.body.removeChild(input);
      }

      function showCopied() {
        copyLabel.textContent = 'Copied!';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyLabel.textContent = 'Copy Email';
        }, 2000);
      }
    });
  }

  // Generate deterministic 16x4 mini activity heatmap for the Cadence preview card
  var heatmapEl = document.getElementById('preview-heatmap');
  if (heatmapEl) {
    var pattern = [
      1, 2, 0, 3, 2, 1, 4, 3, 2, 0, 1, 3, 4, 3, 2, 4,
      2, 3, 2, 1, 4, 3, 2, 1, 3, 4, 2, 2, 3, 4, 3, 3,
      0, 1, 3, 4, 3, 2, 1, 3, 4, 3, 1, 2, 4, 3, 4, 4,
      2, 2, 4, 3, 2, 3, 4, 2, 1, 3, 4, 3, 2, 4, 3, 4
    ];
    var frag = document.createDocumentFragment();
    pattern.forEach(function (level) {
      var cell = document.createElement('span');
      cell.className = 'heat-cell';
      if (level > 0) cell.setAttribute('data-level', String(level));
      frag.appendChild(cell);
    });
    heatmapEl.appendChild(frag);
  }

  // Dynamic footer year
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
