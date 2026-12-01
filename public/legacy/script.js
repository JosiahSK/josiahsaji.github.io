/* ======================================
   Josiah Saji Portfolio - script.js
   ====================================== */

// ---- CYBERNETIC HERO FX (Interactive ASCII Field + 3D Point Cloud) -----
try {
  (function initCyberneticHero() {
    var fx = window.CyberneticFX;
    if (!fx) return;

    var heroSection = document.getElementById('hero') || document.querySelector('.cs-hero') || document.querySelector('.error-wrapper');
    var asciiCanvas = document.getElementById('asciiCanvas') || document.getElementById('csAsciiCanvas');
    var pcCanvas = document.getElementById('pointCloudCanvas');
    var pcWrap = document.getElementById('pointCloudWrap');
    var stageCoords = document.getElementById('stageCoords');

    var asciiCtrl = asciiCanvas
      ? fx.createAsciiFieldController({
          canvas: asciiCanvas,
          host: heroSection || asciiCanvas.parentElement,
        })
      : null;

    var lastTelemDomUpdate = 0;
    var pcCtrl = pcCanvas
      ? fx.createPointCloudController({
          canvas: pcCanvas,
          host: pcWrap || pcCanvas.parentElement,
          onTelemetry: function (info) {
            if (!stageCoords) return;
            var now = typeof performance !== 'undefined' ? performance.now() : Date.now();
            if (now - lastTelemDomUpdate < 90) return;
            lastTelemDomUpdate = now;
            var yawStr = (info.rotY >= 0 ? '+' : '') + info.rotY.toFixed(2);
            var pitchStr = (info.rotX >= 0 ? '+' : '') + info.rotX.toFixed(2);
            stageCoords.textContent = '[YAW ' + yawStr + ' // PITCH ' + pitchStr + ' // ' + info.nodeCount + ' PTS]';
          },
        })
      : null;

    var modeChips = document.querySelectorAll('#heroStage .telem-chip[data-pc-mode]');
    for (var i = 0; i < modeChips.length; i++) {
      (function (chip) {
        chip.setAttribute('tabindex', '0');
        chip.setAttribute('role', 'button');
        chip.setAttribute('aria-pressed', chip.classList.contains('active') ? 'true' : 'false');

        function activateMode() {
          var nextMode = chip.getAttribute('data-pc-mode');
          if (!pcCtrl) return;
          if (nextMode === 'reset') {
            pcCtrl.recenter();
            return;
          }
          for (var j = 0; j < modeChips.length; j++) {
            var m = modeChips[j].getAttribute('data-pc-mode');
            if (m !== 'reset') {
              modeChips[j].classList.remove('active');
              modeChips[j].setAttribute('aria-pressed', 'false');
            }
          }
          chip.classList.add('active');
          chip.setAttribute('aria-pressed', 'true');
          pcCtrl.setMode(nextMode);
        }

        chip.addEventListener('click', activateMode);
        chip.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activateMode();
          }
        });
      })(modeChips[i]);
    }

    window.__cyberneticFx = {
      ascii: asciiCtrl,
      pointCloud: pcCtrl,
    };

    window.addEventListener('pagehide', function () {
      if (asciiCtrl) asciiCtrl.destroy();
      if (pcCtrl) pcCtrl.destroy();
    });
  })();
} catch (e) {}


// ---- NAVBAR ------------------------------------------------------------
try {
  (function initNav() {
    var navbar = document.getElementById('navbar');
    var hamburger = document.getElementById('hamburger');
    var mobileMenu = document.getElementById('mobileMenu');
    if (!navbar || !hamburger || !mobileMenu) return;

    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-controls', 'mobileMenu');

    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) {
        navbar.style.background = 'rgba(5,8,22,0.94)';
        navbar.style.boxShadow = '0 4px 30px rgba(0,0,0,0.45)';
      } else {
        navbar.style.background = 'rgba(5,8,22,0.82)';
        navbar.style.boxShadow = 'none';
      }
    });

    function openMobileMenu() {
      mobileMenu.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Close menu');
      var firstLink = mobileMenu.querySelector('.mobile-link');
      if (firstLink && typeof firstLink.focus === 'function') {
        firstLink.focus();
      }
    }

    function closeMobileMenu(returnFocus) {
      if (!mobileMenu.classList.contains('open')) return;
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Open menu');
      if (returnFocus !== false && typeof hamburger.focus === 'function') {
        hamburger.focus();
      }
    }

    hamburger.addEventListener('click', function() {
      if (mobileMenu.classList.contains('open')) {
        closeMobileMenu(true);
      } else {
        openMobileMenu();
      }
    });

    hamburger.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (mobileMenu.classList.contains('open')) {
          closeMobileMenu(true);
        } else {
          openMobileMenu();
        }
      }
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        e.preventDefault();
        closeMobileMenu(true);
      }
    });

    // Navigation disclosure: clicking any navigation link closes the menu
    var mobileLinks = mobileMenu.querySelectorAll('.mobile-link');
    for (var i = 0; i < mobileLinks.length; i++) {
      mobileLinks[i].addEventListener('click', function() {
        var href = this.getAttribute('href') || '';
        closeMobileMenu(false);
        if (href.startsWith('#') && href.length > 1) {
          var targetId = href.substring(1);
          var targetEl = document.getElementById(targetId);
          if (targetEl) {
            if (!targetEl.hasAttribute('tabindex')) {
              targetEl.setAttribute('tabindex', '-1');
            }
            setTimeout(function() {
              if (typeof targetEl.focus === 'function') {
                targetEl.focus({ preventScroll: true });
              }
            }, 60);
          }
        }
      });
    }

    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-links a');

    if (typeof IntersectionObserver !== 'undefined') {
      var navObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function(l) { l.classList.remove('active'); });
            var active = document.querySelector('.nav-links a[href="#' + entry.target.id + '"]');
            if (active) active.classList.add('active');
          }
        });
      }, { threshold: 0.4 });
      sections.forEach(function(s) { navObserver.observe(s); });
    }
  })();
} catch(e) {}


// ---- SCROLL REVEAL -----------------------------------------------------
try {
  (function initReveal() {
    var reveals = document.querySelectorAll('.reveal');

    var heroReveals = document.querySelectorAll('#hero .reveal');
    for (var i = 0; i < heroReveals.length; i++) {
      heroReveals[i].classList.add('visible');
    }

    if (typeof IntersectionObserver !== 'undefined') {
      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -10px 0px' });

      for (var i = 0; i < reveals.length; i++) {
        observer.observe(reveals[i]);
      }
    } else {
      for (var i = 0; i < reveals.length; i++) {
        reveals[i].classList.add('visible');
      }
    }

    setTimeout(function() {
      var hidden = document.querySelectorAll('.reveal:not(.visible)');
      for (var i = 0; i < hidden.length; i++) {
        hidden[i].classList.add('visible');
      }
    }, 1500);
  })();
} catch(e) {
  var reveals = document.querySelectorAll('.reveal');
  for (var i = 0; i < reveals.length; i++) {
    reveals[i].classList.add('visible');
  }
}


// ---- SKILL BARS (removed — skills are now pill tags) ------------------
// Skill bars replaced with grouped pill layout; no JS required.


// ---- CONTACT FORM (Formspree) ------------------------------------------
// To activate: set data-form-id="xyzabc" on the <form id="contactForm"> element.
// Get a free form ID at formspree.io → New Form.
try {
  (function initForm() {
    var form = document.getElementById('contactForm');
    var note = document.getElementById('formNote');
    var btn  = document.getElementById('formSubmit');
    if (!form) return;

    var formId = form.getAttribute('data-form-id') || '';
    var formConfigured = formId && formId.length > 4;

    if (!formConfigured) {
      // Show a graceful setup state — form is visible but submitting directs to email
      if (btn) {
        btn.textContent = 'Send via Email →';
      }
      if (note) {
        note.textContent = 'Or email me directly: josiahsaji2k03@gmail.com';
        note.style.color = 'var(--text-dim)';
      }

      function handleMailtoFallback(e) {
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        var name    = (document.getElementById('formName')    || {}).value || '';
        var subject = (document.getElementById('formSubject') || {}).value || 'Portfolio contact';
        var message = (document.getElementById('formMessage') || {}).value || '';
        var cleanSubject = subject.trim() || ('Portfolio contact from ' + name.trim());
        var mailto  = 'mailto:josiahsaji2k03@gmail.com'
          + '?subject=' + encodeURIComponent(cleanSubject)
          + '&body='    + encodeURIComponent(message.trim());
        window.location.href = mailto;
      }

      if (btn) {
        btn.addEventListener('click', handleMailtoFallback);
      }
      form.addEventListener('submit', handleMailtoFallback);
      return;
    }

    var submitted = false;

    form.addEventListener('submit', function(e) {
      e.preventDefault();
      if (submitted) return; // prevent double-submit

      // Client-side validation
      var name    = (document.getElementById('formName')    || {}).value || '';
      var email   = (document.getElementById('formEmail')   || {}).value || '';
      var message = (document.getElementById('formMessage') || {}).value || '';
      var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name.trim()) {
        if (note) { note.textContent = 'Please enter your name.'; note.style.color = '#ef4444'; }
        document.getElementById('formName').focus();
        return;
      }
      if (!emailRe.test(email.trim())) {
        if (note) { note.textContent = 'Please enter a valid email address.'; note.style.color = '#ef4444'; }
        document.getElementById('formEmail').focus();
        return;
      }
      if (!message.trim()) {
        if (note) { note.textContent = 'Please enter a message.'; note.style.color = '#ef4444'; }
        document.getElementById('formMessage').focus();
        return;
      }

      btn.textContent = 'Sending\u2026';
      btn.disabled = true;
      if (note) { note.textContent = ''; note.style.color = ''; }

      fetch('https://formspree.io/f/' + formId, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      })
      .then(function(res) {
        if (res.ok) {
          submitted = true;
          if (note) { note.textContent = '\u2713 Message sent! I will get back to you soon.'; note.style.color = '#22c55e'; }
          form.reset();
        } else {
          return res.json().then(function(data) {
            throw new Error((data.errors || []).map(function(e) { return e.message; }).join(', ') || 'Submission failed.');
          });
        }
      })
      .catch(function(err) {
        if (note) {
          note.textContent = 'Could not send \u2014 ' + err.message + ' Try emailing me directly at josiahsaji2k03@gmail.com';
          note.style.color = '#ef4444';
        }
      })
      ['finally'](function() {
        if (!submitted) {
          btn.textContent = 'Send Message \u2192';
          btn.disabled = false;
        }
      });
    });
  })();
} catch(e) {}


// ---- IMAGE CAROUSELS ---------------------------------------------------
try {
  (function initCarousels() {
    var carousels = document.querySelectorAll('[data-carousel]');
    for (var ci = 0; ci < carousels.length; ci++) {
      (function(carousel) {
        var track       = carousel.querySelector('.carousel-track');
        var items       = track ? track.querySelectorAll('figure') : [];
        var placeholder = carousel.querySelector('.carousel-placeholder');
        var prevBtn     = carousel.querySelector('.carousel-prev');
        var nextBtn     = carousel.querySelector('.carousel-next');

        carousel.setAttribute('role', 'region');
        carousel.setAttribute('aria-roledescription', 'carousel');
        carousel.setAttribute('aria-label', 'Project Media Showcase');

        if (!items.length) {
          // No images — show placeholder, hide arrow buttons
          if (placeholder) placeholder.style.display = 'flex';
          if (prevBtn) prevBtn.style.display = 'none';
          if (nextBtn) nextBtn.style.display = 'none';
          return;
        }

        // Has images — hide placeholder, show arrows
        if (placeholder) placeholder.style.display = 'none';
        if (prevBtn) prevBtn.style.display = '';
        if (nextBtn) nextBtn.style.display = '';

        // Graceful broken image handler to prevent layout shift
        var imgs = track ? track.querySelectorAll('img') : [];
        for (var mi = 0; mi < imgs.length; mi++) {
          (function(img) {
            img.addEventListener('error', function() {
              this.style.display = 'none';
              var fig = this.closest('figure');
              if (fig && !fig.querySelector('.media-err-notice')) {
                var errNotice = document.createElement('div');
                errNotice.className = 'media-err-notice';
                errNotice.style.cssText = 'padding:32px 16px;text-align:center;color:var(--text-dim);font-family:var(--font-mono);font-size:0.75rem;background:var(--surface2);';
                errNotice.innerHTML = '<span>⚙️</span><p style="margin-top:6px;">Media pending verification</p><code style="color:var(--accent2);">' + (img.getAttribute('src') || '') + '</code>';
                fig.insertBefore(errNotice, fig.firstChild);
              }
            });
          })(imgs[mi]);
        }

        var current = 0;
        var total   = items.length;

        function goTo(idx) {
          current = (idx + total) % total;
          if (track) track.style.transform = 'translateX(-' + (current * 100) + '%)';
          for (var i = 0; i < items.length; i++) {
            items[i].setAttribute('aria-hidden', String(i !== current));
          }
        }

        if (prevBtn) {
          prevBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            goTo(current - 1);
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            goTo(current + 1);
          });
        }

        // Touch / swipe
        var swipeStartX = 0;
        if (track) {
          track.addEventListener('touchstart', function(e) {
            swipeStartX = e.touches[0].clientX;
          }, { passive: true });
          track.addEventListener('touchend', function(e) {
            var diff = swipeStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
          }, { passive: true });
        }

        // Keyboard navigation when carousel is focused
        carousel.setAttribute('tabindex', '0');
        carousel.addEventListener('keydown', function(e) {
          if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
          if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
        });

        goTo(0);
      })(carousels[ci]);
    }
  })();
} catch(e) {}


// ---- PROJECT CARDS (clean industrial hover handled via CSS) -----------



// ---- NAV ACTIVE STYLE --------------------------------------------------
try {
  var s = document.createElement('style');
  s.textContent = '.nav-links a.active{color:#fff!important}.nav-links a.active::after{transform:scaleX(1)!important}';
  document.head.appendChild(s);
} catch(e) {}


// ---- RESUME AVAILABILITY CHECK -----------------------------------------
// Shows resume download buttons only if the PDF actually exists (avoids 404 downloads).
try {
  (function checkResume() {
    var resumePath = '../assets/resume/resume.pdf';
    fetch(resumePath, { method: 'HEAD' })
      .then(function(res) {
        if (res.ok) {
          var ids = ['heroResume', 'navResumeBtn', 'mobileResumeBtn'];
          ids.forEach(function(id) {
            var el = document.getElementById(id);
            if (el) el.style.display = '';
          });
        }
        // If 404, buttons stay hidden — no broken download link presented to visitor
      })
      .catch(function() { /* network error: leave buttons hidden */ });
  })();
} catch(e) {}


// ---- HERO STAGE INTERACTIVE TELEMETRY -----------------------------------
try {
  (function initHeroStage() {
    var stage = document.getElementById('heroStage');
    if (!stage || stage.querySelector('[data-pc-mode]')) return;

    var chips = stage.querySelectorAll('.telem-chip');
    var sweepBeam = document.getElementById('radarSweepBeam');
    var pointCloud = document.getElementById('pointCloudGroup');
    var robotChassis = document.getElementById('robotChassis');

    chips.forEach(function(chip) {
      chip.setAttribute('tabindex', '0');
      chip.setAttribute('role', 'button');
      chip.setAttribute('aria-pressed', chip.classList.contains('active') ? 'true' : 'false');

      function activate() {
        chips.forEach(function(c) {
          c.classList.remove('active');
          c.setAttribute('aria-pressed', 'false');
        });
        chip.classList.add('active');
        chip.setAttribute('aria-pressed', 'true');

        if (chip.id === 'telemLidar') {
          if (sweepBeam) sweepBeam.style.filter = 'drop-shadow(0 0 8px #00d4ff)';
          if (pointCloud) pointCloud.style.opacity = '1';
        } else if (chip.id === 'telemOdom') {
          if (robotChassis) robotChassis.style.filter = 'drop-shadow(0 0 10px #8b5cf6)';
        } else if (chip.id === 'telemSlam') {
          if (pointCloud) pointCloud.style.opacity = '1';
        } else if (chip.id === 'telemNav') {
          if (robotChassis) robotChassis.style.filter = 'drop-shadow(0 0 10px #00d4ff)';
        }
      }

      chip.addEventListener('click', activate);
      chip.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });
  })();
} catch(e) {}


// ---- MAGNETIC BUTTONS --------------------------------------------------
try {
  (function initMagneticButtons() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 768) return; // desktop only

    var btns = document.querySelectorAll('.btn-primary, .btn-resume');
    btns.forEach(function(btn) {
      btn.addEventListener('mousemove', function(e) {
        var rect = btn.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = 'translate(' + (x * 0.18) + 'px, ' + (y * 0.18) + 'px)';
      });
      btn.addEventListener('mouseleave', function() {
        btn.style.transform = '';
      });
    });
  })();
} catch(e) {}


// ---- REDUCED MOTION SUPPORT --------------------------------------------
// Disable non-essential animations for users who prefer reduced motion.
try {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var rm = document.createElement('style');
    rm.textContent = [
      '.reveal { transition: none !important; opacity: 1 !important; transform: none !important; }',
      '.reveal.visible { transition: none !important; }',
      '.avatar-ring { animation: none !important; }',
      '.badge-dot { animation: none !important; }',
      '.scroll-line { animation: none !important; }',
    ].join('');
    document.head.appendChild(rm);
  }
} catch(e) {}

