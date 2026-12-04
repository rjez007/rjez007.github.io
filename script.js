(function () {
  var THEME_KEY = 'portfolio-theme';
  var root = document.documentElement;
  var header = document.getElementById('site-header');
  var themeRadios = document.querySelectorAll('[data-theme-choice]');
  var menuToggle = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  var copyBtn = document.getElementById('copy-email');
  var yearEl = document.getElementById('year');

  /* Header surface separation on scroll */
  function syncHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  /* Light / Dark theme segmented control */
  function getTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function setTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    themeRadios.forEach(function (btn) {
      btn.setAttribute('aria-checked', String(btn.getAttribute('data-theme-choice') === theme));
    });
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {}
    }
  }

  setTheme(getTheme(), false);

  themeRadios.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var choice = btn.getAttribute('data-theme-choice');
      if (choice === 'light' || choice === 'dark') {
        setTheme(choice, true);
      }
    });
  });

  /* Keyboard shortcut: D toggles theme outside text inputs */
  document.addEventListener('keydown', function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    var tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (event.target && event.target.isContentEditable)) {
      return;
    }
    if (event.key === 'd' || event.key === 'D') {
      setTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
    }
  });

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

  /* Mobile navigation */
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

  /* Interactive Cadence preview stage tabs */
  var stageTabs = document.querySelectorAll('[data-stage-tab]');
  var stagePanels = document.querySelectorAll('[data-stage-panel]');
  stageTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-stage-tab');
      stageTabs.forEach(function (t) {
        t.setAttribute('aria-selected', String(t === tab));
      });
      stagePanels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-stage-panel') !== target;
      });
    });
  });

  /* Interactive Focus Tasks counter */
  var taskList = document.getElementById('demo-task-list');
  var taskSummary = document.getElementById('demo-task-summary');
  function updateTaskSummary() {
    if (!taskList || !taskSummary) return;
    var inputs = taskList.querySelectorAll('input[type="checkbox"]');
    var done = 0;
    inputs.forEach(function (cb) {
      if (cb.checked) done += 1;
    });
    taskSummary.textContent = done + ' of ' + inputs.length + ' completed';
  }
  if (taskList) {
    taskList.addEventListener('change', updateTaskSummary);
    updateTaskSummary();
  }

  /* Interactive 16x4 Habit Heatmap */
  var heatmapEl = document.getElementById('preview-heatmap');
  var streakEl = document.getElementById('demo-streak-count');
  if (heatmapEl) {
    var pattern = [
      1, 2, 0, 3, 2, 1, 4, 3, 2, 0, 1, 3, 4, 3, 2, 4,
      2, 3, 2, 1, 4, 3, 2, 1, 3, 4, 2, 2, 3, 4, 3, 3,
      0, 1, 3, 4, 3, 2, 1, 3, 4, 3, 1, 2, 4, 3, 4, 4,
      2, 2, 4, 3, 2, 3, 4, 2, 1, 3, 4, 3, 2, 4, 3, 4
    ];
    var activeDays = pattern.filter(function (v) { return v > 0; }).length;
    var frag = document.createDocumentFragment();
    pattern.forEach(function (level, idx) {
      var cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'heat-cell';
      cell.setAttribute('data-level', String(level));
      cell.setAttribute('aria-label', 'Day ' + (idx + 1) + ', intensity ' + level + ' of 4');
      cell.addEventListener('click', function () {
        var current = Number(cell.getAttribute('data-level') || '0');
        var next = (current + 1) % 5;
        if (current === 0 && next > 0) activeDays += 1;
        if (current > 0 && next === 0) activeDays -= 1;
        cell.setAttribute('data-level', String(next));
        cell.setAttribute('aria-label', 'Day ' + (idx + 1) + ', intensity ' + next + ' of 4');
        if (streakEl) {
          streakEl.textContent = activeDays + ' active days logged';
        }
      });
      frag.appendChild(cell);
    });
    heatmapEl.appendChild(frag);
  }

  /* Tools category segmented tabs */
  var toolTabs = document.querySelectorAll('[data-tool-tab]');
  var toolPanels = document.querySelectorAll('[data-tool-panel]');
  toolTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-tool-tab');
      toolTabs.forEach(function (t) {
        t.setAttribute('aria-selected', String(t === tab));
      });
      toolPanels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-tool-panel') !== target;
      });
    });
  });

  /* Selected Work category filter */
  var workTabs = document.querySelectorAll('[data-work-filter]');
  var workItems = document.querySelectorAll('[data-work-category]');
  workTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var filter = tab.getAttribute('data-work-filter');
      workTabs.forEach(function (t) {
        t.setAttribute('aria-selected', String(t === tab));
      });
      workItems.forEach(function (item) {
        item.hidden = filter !== 'all' && item.getAttribute('data-work-category') !== filter;
      });
    });
  });

  /* Lightbox preview modal */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxTriggers = document.querySelectorAll('[data-lightbox-src]');
  var lightboxClosers = document.querySelectorAll('[data-lightbox-close]');
  var lastFocused = null;

  function openLightbox(src, caption, alt) {
    if (!lightbox || !lightboxImg) return;
    lastFocused = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || caption || '';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  lightboxTriggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = btn.querySelector('img');
      openLightbox(
        btn.getAttribute('data-lightbox-src'),
        btn.getAttribute('data-lightbox-caption'),
        img ? img.alt : ''
      );
    });
  });

  lightboxClosers.forEach(function (el) {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeLightbox();
    }
  });

  /* Copy email action */
  if (copyBtn) {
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
        copyBtn.textContent = 'Email copied';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyBtn.textContent = 'Copy email address';
        }, 2000);
      }
    });
  }

  /* Footer year */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
