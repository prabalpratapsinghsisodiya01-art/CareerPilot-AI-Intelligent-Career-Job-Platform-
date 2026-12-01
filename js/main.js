/**
 * Career Copilot — Main Interactive Script
 * Plain vanilla JS (no build step, works directly via file://).
 */

(function () {
  'use strict';

  // Enable progressive enhancement styles for scroll reveal
  document.documentElement.classList.add('js-enabled');

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Dark / Light Theme Toggle (with localStorage persistence)
     ======================================================================== */
  var themeToggleBtn = document.getElementById('theme-toggle');
  var rootEl = document.documentElement;

  function applyTheme(theme) {
    var normalized = theme === 'dark' ? 'dark' : 'light';
    rootEl.setAttribute('data-theme', normalized);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', normalized === 'dark' ? 'true' : 'false');
      themeToggleBtn.setAttribute(
        'aria-label',
        normalized === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    try {
      localStorage.setItem('cc-theme', normalized);
    } catch (err) {
      // Ignore storage errors in restricted environments
    }
  }

  // Sync initial button ARIA state with head script
  applyTheme(rootEl.getAttribute('data-theme') || 'light');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      var current = rootEl.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ========================================================================
     2. Mobile Navigation Drawer & Sticky Header Elevation
     ======================================================================== */
  var siteHeader = document.getElementById('site-header');
  var navToggle = document.getElementById('nav-toggle');
  var navMenu = document.getElementById('nav-menu');

  function setMenuOpen(isOpen) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    navMenu.classList.toggle('is-open', isOpen);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    // Close mobile menu when clicking a link or action inside it
    navMenu.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) {
        setMenuOpen(false);
      }
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    // Reset menu when crossing desktop breakpoint
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && navMenu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  function updateHeaderShadow() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  window.addEventListener('scroll', updateHeaderShadow, { passive: true });
  updateHeaderShadow();

  /* ========================================================================
     3. Dual-Audience Tab Switcher (Students vs Industry Experts)
     ======================================================================== */
  var audienceTabs = Array.prototype.slice.call(document.querySelectorAll('.audience-tab'));
  var audiencePanels = {
    student: document.getElementById('panel-student'),
    expert: document.getElementById('panel-expert')
  };
  var currentAudience = 'student';

  function activateAudience(audienceKey, focusTab) {
    if (!audiencePanels[audienceKey]) return;
    currentAudience = audienceKey;

    audienceTabs.forEach(function (tab) {
      var isTarget = tab.getAttribute('data-audience') === audienceKey;
      tab.classList.toggle('is-active', isTarget);
      tab.setAttribute('aria-selected', isTarget ? 'true' : 'false');
      tab.setAttribute('tabindex', isTarget ? '0' : '-1');
      if (isTarget && focusTab) {
        tab.focus();
      }
    });

    Object.keys(audiencePanels).forEach(function (key) {
      var panel = audiencePanels[key];
      if (panel) {
        panel.hidden = key !== audienceKey;
      }
    });

    updateActiveNavOnScroll();
  }

  audienceTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateAudience(tab.getAttribute('data-audience'), false);
    });

    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var nextIndex = (index + (e.key === 'ArrowRight' ? 1 : -1) + audienceTabs.length) % audienceTabs.length;
        var nextTab = audienceTabs[nextIndex];
        activateAudience(nextTab.getAttribute('data-audience'), true);
      }
    });
  });

  // Navbar and footer links targeting For Students / For Experts switch the tab too
  document.querySelectorAll('[data-nav-audience]').forEach(function (link) {
    link.addEventListener('click', function () {
      var targetAudience = link.getAttribute('data-nav-audience');
      activateAudience(targetAudience, false);
    });
  });

  // Hero & Audience CTAs preselect role in final signup form
  document.querySelectorAll('[data-choose-role]').forEach(function (cta) {
    cta.addEventListener('click', function () {
      var role = cta.getAttribute('data-choose-role');
      var radio = document.querySelector('input[name="user-role"][value="' + role + '"]');
      if (radio) {
        radio.checked = true;
      }
      var emailInput = document.getElementById('cta-email');
      if (emailInput) {
        setTimeout(function () {
          emailInput.focus({ preventScroll: true });
        }, 450);
      }
    });
  });

  /* ========================================================================
     4. Active Nav-Link Highlighting on Scroll
     ======================================================================== */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links .nav-link'));
  var trackedSectionIds = ['features', 'how-it-works', 'audience', 'faq'];

  function updateActiveNavOnScroll() {
    var scrollPos = window.scrollY + 140;
    var activeId = '';

    trackedSectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (section && section.offsetTop <= scrollPos) {
        activeId = id;
      }
    });

    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      var linkAudience = link.getAttribute('data-nav-audience');

      if (href === '#audience' && activeId === 'audience') {
        link.classList.toggle('is-active', linkAudience === currentAudience);
      } else {
        link.classList.toggle('is-active', href === '#' + activeId);
      }
    });
  }

  window.addEventListener('scroll', updateActiveNavOnScroll, { passive: true });
  updateActiveNavOnScroll();

  /* ========================================================================
     5. Interactive AI Skill Matcher (Mock Local Data)
     ======================================================================== */
  var MOCK_ROLES = [
    {
      title: 'Applied AI Engineering Intern',
      company: 'Northstar Labs',
      level: 'Internship',
      location: 'Remote · Paid',
      skills: ['Python', 'Machine Learning', 'FastAPI', 'SQL', 'Git', 'Docker']
    },
    {
      title: 'Data Science & Analytics Intern',
      company: 'Harbor Metrics',
      level: 'Internship',
      location: 'Hybrid · Paid',
      skills: ['Python', 'SQL', 'Pandas', 'Statistics', 'Data Visualization', 'Git']
    },
    {
      title: 'Junior Machine Learning Engineer',
      company: 'VectorPeak AI',
      level: 'Entry-Level',
      location: 'San Francisco / Remote',
      skills: ['Python', 'Machine Learning', 'PyTorch', 'FastAPI', 'SQL', 'Docker']
    },
    {
      title: 'Frontend Engineering Intern',
      company: 'Brightleaf Tech',
      level: 'Internship',
      location: 'Remote · Paid',
      skills: ['React', 'TypeScript', 'CSS', 'HTML', 'Accessibility', 'Git']
    },
    {
      title: 'Junior UI / Frontend Developer',
      company: 'Canvasly Studio',
      level: 'Entry-Level',
      location: 'Hybrid · Full-Time',
      skills: ['React', 'TypeScript', 'CSS', 'HTML', 'Figma', 'Accessibility']
    },
    {
      title: 'Product Design Intern',
      company: 'Looma Health',
      level: 'Internship',
      location: 'Remote · Paid',
      skills: ['Figma', 'User Research', 'Wireframing', 'Prototyping', 'Design Systems']
    },
    {
      title: 'Associate Product Designer',
      company: 'Trailhead Cloud',
      level: 'Entry-Level',
      location: 'New York / Hybrid',
      skills: ['Figma', 'User Research', 'Prototyping', 'Analytics', 'Accessibility']
    },
    {
      title: 'Backend Platform Intern',
      company: 'Relay Systems',
      level: 'Internship',
      location: 'Remote · Paid',
      skills: ['Node.js', 'PostgreSQL', 'Docker', 'REST APIs', 'Linux', 'Git']
    },
    {
      title: 'Junior Cloud & API Engineer',
      company: 'ScaleGrid Inc.',
      level: 'Entry-Level',
      location: 'Austin / Remote',
      skills: ['Node.js', 'PostgreSQL', 'Docker', 'REST APIs', 'Linux', 'CI/CD']
    }
  ];

  var skillsInput = document.getElementById('skills-input');
  var analyzeBtn = document.getElementById('analyze-skills-btn');
  var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.chip-btn[data-preset]'));
  var levelFilterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-pill[data-level]'));
  var matchResultsList = document.getElementById('match-results-list');
  var matchSummary = document.getElementById('match-summary');
  var activeLevelFilter = 'all';

  function parseSkills(rawText) {
    if (!rawText) return [];
    return rawText
      .split(/[,;\n]+/)
      .map(function (s) {
        return s.trim().toLowerCase();
      })
      .filter(function (s, idx, arr) {
        return s.length > 0 && arr.indexOf(s) === idx;
      });
  }

  function scoreRole(role, userSkills) {
    var matched = [];
    var missing = [];

    role.skills.forEach(function (reqSkill) {
      var reqLower = reqSkill.toLowerCase();
      var found = userSkills.some(function (userSkill) {
        return (
          userSkill === reqLower ||
          reqLower.indexOf(userSkill) !== -1 ||
          userSkill.indexOf(reqLower) !== -1
        );
      });

      if (found) {
        matched.push(reqSkill);
      } else {
        missing.push(reqSkill);
      }
    });

    var ratio = matched.length / role.skills.length;
    // Scale realistic scores between 32% and 97% when at least 1 skill matches
    var score = matched.length === 0 ? 0 : Math.min(97, Math.round(32 + ratio * 65));

    return {
      role: role,
      matched: matched,
      missing: missing,
      score: score
    };
  }

  function renderMatchResults() {
    if (!skillsInput || !matchResultsList || !matchSummary) return;

    var userSkills = parseSkills(skillsInput.value);
    matchResultsList.innerHTML = '';

    if (userSkills.length === 0) {
      matchSummary.textContent = 'Enter at least one skill to preview AI role matching.';
      var emptyDiv = document.createElement('div');
      emptyDiv.className = 'match-empty-state';
      emptyDiv.textContent =
        'Type comma-separated skills above (for example: Python, SQL, React, Figma) or select a preset chip.';
      matchResultsList.appendChild(emptyDiv);
      return;
    }

    var filtered = MOCK_ROLES.filter(function (role) {
      return activeLevelFilter === 'all' || role.level === activeLevelFilter;
    });

    var scored = filtered
      .map(function (role) {
        return scoreRole(role, userSkills);
      })
      .filter(function (item) {
        return item.score > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score;
      })
      .slice(0, 3);

    if (scored.length === 0) {
      matchSummary.textContent =
        'No direct overlap found across our 9 sample demo roles for those keywords.';
      var noMatchDiv = document.createElement('div');
      noMatchDiv.className = 'match-empty-state';
      noMatchDiv.textContent =
        'Try broader tech or design skills like Python, SQL, React, CSS, Figma, or Node.js to preview sample matches.';
      matchResultsList.appendChild(noMatchDiv);
      return;
    }

    matchSummary.textContent =
      'Showing top ' +
      scored.length +
      ' matches across ' +
      userSkills.length +
      ' detected skill' +
      (userSkills.length === 1 ? '' : 's') +
      ' (mock preview).';

    scored.forEach(function (item) {
      var card = document.createElement('article');
      card.className = 'match-result-card';

      var top = document.createElement('div');
      top.className = 'match-result-top';

      var info = document.createElement('div');
      var title = document.createElement('h4');
      title.className = 'match-result-title';
      title.textContent = item.role.title;

      var meta = document.createElement('p');
      meta.className = 'match-result-meta';
      meta.textContent = item.role.company + ' · ' + item.role.level + ' · ' + item.role.location;

      info.appendChild(title);
      info.appendChild(meta);

      var badge = document.createElement('span');
      badge.className = 'match-score-badge';
      badge.textContent = item.score + '% Match';

      top.appendChild(info);
      top.appendChild(badge);
      card.appendChild(top);

      var progress = document.createElement('progress');
      progress.className = 'cc-progress';
      progress.value = item.score;
      progress.max = 100;
      progress.setAttribute('aria-label', item.role.title + ' match score ' + item.score + ' percent');
      card.appendChild(progress);

      var tagsWrap = document.createElement('div');
      tagsWrap.className = 'match-skill-tags';

      item.matched.forEach(function (skill) {
        var tag = document.createElement('span');
        tag.className = 'skill-tag skill-tag-matched';
        tag.textContent = '✓ ' + skill;
        tagsWrap.appendChild(tag);
      });

      item.missing.slice(0, 2).forEach(function (gapSkill) {
        var gapTag = document.createElement('span');
        gapTag.className = 'skill-tag skill-tag-missing';
        gapTag.textContent = '+ Gap: ' + gapSkill;
        tagsWrap.appendChild(gapTag);
      });

      card.appendChild(tagsWrap);
      matchResultsList.appendChild(card);
    });
  }

  presetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      presetBtns.forEach(function (b) {
        b.classList.remove('is-active');
      });
      btn.classList.add('is-active');
      if (skillsInput) {
        skillsInput.value = btn.getAttribute('data-preset') || '';
      }
      renderMatchResults();
    });
  });

  levelFilterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      levelFilterBtns.forEach(function (b) {
        b.classList.remove('is-active');
      });
      btn.classList.add('is-active');
      activeLevelFilter = btn.getAttribute('data-level') || 'all';
      renderMatchResults();
    });
  });

  if (analyzeBtn) {
    analyzeBtn.addEventListener('click', renderMatchResults);
  }

  if (skillsInput) {
    skillsInput.addEventListener('input', function () {
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-preset') === skillsInput.value.trim());
      });
      renderMatchResults();
    });
  }

  renderMatchResults();

  /* ========================================================================
     6. Testimonials Slider / Carousel
     ======================================================================== */
  var track = document.getElementById('testimonial-track');
  var prevBtn = document.getElementById('testimonial-prev');
  var nextBtn = document.getElementById('testimonial-next');
  var dotsContainer = document.getElementById('testimonial-dots');
  var cards = track ? Array.prototype.slice.call(track.querySelectorAll('.testimonial-card')) : [];
  var currentSlide = 0;

  function getVisibleCount() {
    return window.innerWidth >= 900 ? 2 : 1;
  }

  function getMaxSlideIndex() {
    return Math.max(0, cards.length - getVisibleCount());
  }

  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    var totalStops = getMaxSlideIndex() + 1;

    for (var i = 0; i < totalStops; i++) {
      (function (idx) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot' + (idx === currentSlide ? ' is-active' : '');
        dot.setAttribute('aria-label', 'Show testimonial group ' + (idx + 1));
        dot.setAttribute('aria-selected', idx === currentSlide ? 'true' : 'false');
        dot.addEventListener('click', function () {
          goToSlide(idx);
        });
        dotsContainer.appendChild(dot);
      })(i);
    }
  }

  function updateSlider() {
    if (!track || cards.length === 0) return;

    var maxIndex = getMaxSlideIndex();
    if (currentSlide > maxIndex) {
      currentSlide = maxIndex;
    }

    var gapPx = parseFloat(window.getComputedStyle(track).gap) || 20;
    var cardWidth = cards[0].getBoundingClientRect().width;
    var offset = currentSlide * (cardWidth + gapPx);
    track.style.transform = 'translateX(-' + offset + 'px)';

    if (prevBtn) prevBtn.disabled = currentSlide === 0;
    if (nextBtn) nextBtn.disabled = currentSlide >= maxIndex;

    if (dotsContainer) {
      var dots = dotsContainer.querySelectorAll('.slider-dot');
      dots.forEach(function (dot, idx) {
        var isActive = idx === currentSlide;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
    }
  }

  function goToSlide(index) {
    var maxIndex = getMaxSlideIndex();
    currentSlide = Math.max(0, Math.min(index, maxIndex));
    updateSlider();
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      goToSlide(currentSlide - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      goToSlide(currentSlide + 1);
    });
  }

  var lastVisibleCount = getVisibleCount();
  buildDots();
  updateSlider();

  window.addEventListener('resize', function () {
    var nextVisibleCount = getVisibleCount();
    if (nextVisibleCount !== lastVisibleCount) {
      lastVisibleCount = nextVisibleCount;
      currentSlide = Math.min(currentSlide, getMaxSlideIndex());
      buildDots();
    }
    updateSlider();
  });

  /* ========================================================================
     7. Accessible FAQ Accordion
     ======================================================================== */
  var faqTriggers = Array.prototype.slice.call(document.querySelectorAll('.faq-trigger'));

  faqTriggers.forEach(function (trigger) {
    // Sync initial open item state
    var initItem = trigger.closest('.faq-item');
    if (initItem && trigger.getAttribute('aria-expanded') === 'true') {
      initItem.classList.add('is-open');
    }

    trigger.addEventListener('click', function () {
      var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      var panelId = trigger.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      var item = trigger.closest('.faq-item');

      trigger.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
      if (panel) {
        panel.hidden = isExpanded;
      }
      if (item) {
        item.classList.toggle('is-open', !isExpanded);
      }
    });
  });

  /* ========================================================================
     8. Email Form Validation (Final CTA Banner + Preview Login Modal)
     ======================================================================== */
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var signupForm = document.getElementById('signup-form');
  var ctaEmailInput = document.getElementById('cta-email');
  var emailFeedback = document.getElementById('email-feedback');

  function showFeedback(el, type, message) {
    if (!el) return;
    el.className = 'form-feedback ' + (type === 'error' ? 'is-error' : 'is-success');
    el.textContent = message;
  }

  if (signupForm && ctaEmailInput && emailFeedback) {
    ctaEmailInput.addEventListener('input', function () {
      if (ctaEmailInput.getAttribute('aria-invalid') === 'true') {
        ctaEmailInput.removeAttribute('aria-invalid');
        emailFeedback.className = 'form-feedback';
        emailFeedback.textContent = '';
      }
    });

    signupForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = ctaEmailInput.value.trim();

      if (!value) {
        ctaEmailInput.setAttribute('aria-invalid', 'true');
        showFeedback(emailFeedback, 'error', 'Please enter your email address before submitting.');
        ctaEmailInput.focus();
        return;
      }

      if (!EMAIL_REGEX.test(value)) {
        ctaEmailInput.setAttribute('aria-invalid', 'true');
        showFeedback(emailFeedback, 'error', 'Please enter a valid email address (e.g. name@domain.com).');
        ctaEmailInput.focus();
        return;
      }

      ctaEmailInput.removeAttribute('aria-invalid');
      var selectedRole = signupForm.querySelector('input[name="user-role"]:checked');
      var roleLabel = selectedRole && selectedRole.value === 'expert' ? 'Industry Expert' : 'Student';

      showFeedback(
        emailFeedback,
        'success',
        'Preview confirmed for ' + value + ' (' + roleLabel + '). Demo mode only—no data was transmitted.'
      );
      ctaEmailInput.value = '';
    });
  }

  // Login Modal Dialog
  var loginModal = document.getElementById('login-modal');
  var openLoginBtns = document.querySelectorAll('[data-open-login]');
  var closeLoginBtn = document.getElementById('close-login-modal');
  var cancelLoginBtn = document.getElementById('modal-cancel-btn');
  var modalLoginForm = document.getElementById('modal-login-form');
  var modalEmail = document.getElementById('modal-email');
  var modalPassword = document.getElementById('modal-password');
  var modalFeedback = document.getElementById('modal-feedback');

  function closeModal() {
    if (loginModal && loginModal.open) {
      loginModal.close();
    }
  }

  if (loginModal) {
    openLoginBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (modalFeedback) {
          modalFeedback.className = 'form-feedback';
          modalFeedback.textContent = '';
        }
        if (typeof loginModal.showModal === 'function') {
          loginModal.showModal();
        }
      });
    });

    if (closeLoginBtn) closeLoginBtn.addEventListener('click', closeModal);
    if (cancelLoginBtn) cancelLoginBtn.addEventListener('click', closeModal);

    // Close when clicking outside modal card
    loginModal.addEventListener('click', function (e) {
      if (e.target === loginModal) {
        closeModal();
      }
    });
  }

  if (modalLoginForm && modalEmail && modalPassword && modalFeedback) {
    modalLoginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailVal = modalEmail.value.trim();
      var passVal = modalPassword.value;

      if (!EMAIL_REGEX.test(emailVal)) {
        showFeedback(modalFeedback, 'error', 'Enter a valid email address.');
        modalEmail.focus();
        return;
      }

      if (passVal.length < 6) {
        showFeedback(modalFeedback, 'error', 'Password preview must be at least 6 characters.');
        modalPassword.focus();
        return;
      }

      showFeedback(
        modalFeedback,
        'success',
        'Signed in as ' + emailVal + ' (static preview—no backend session created).'
      );
    });
  }

  /* ========================================================================
     9. Scroll-Reveal Animations via IntersectionObserver
     ======================================================================== */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }
})();

