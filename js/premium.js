// Premium interactions: testing-expertise carousel + section reveals.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Cinematic hero entrance helpers ---------- */
  (function heroEntrance() {
    var root = document.documentElement;
    var avatar = document.querySelector('.character1');

    // When the avatar's entrance finishes, switch it to the gentle float.
    if (avatar) {
      avatar.addEventListener('animationend', function (e) {
        if (/^avatar-in/.test(e.animationName)) avatar.classList.add('is-settled');
      });
    }

    // Safety net: if the loader never hands off (e.g. it errored), reveal anyway.
    window.setTimeout(function () {
      if (!root.classList.contains('hero-in')) root.classList.add('hero-in');
    }, 6000);
  })();

  /* ---------- Testing Expertise orbital selector ---------- */
  (function orbital() {
    var root = document.getElementById('xp-orbital');
    if (!root) return;
    var nodes = Array.prototype.slice.call(root.querySelectorAll('.xp-node'));
    var details = Array.prototype.slice.call(root.querySelectorAll('.xp-detail'));
    if (!nodes.length) return;

    // Priority order drives which orbit slot the non-active nodes take.
    var order = nodes.map(function (n) { return n.getAttribute('data-key'); });
    var active = order[0];

    function setActive(key, focus) {
      if (!order.indexOf) return;
      active = key;
      var slotClasses = ['is-center', 'is-orbit-a', 'is-orbit-b'];
      // active node = centre; the remaining keys, in priority order, fill the orbit slots.
      var others = order.filter(function (k) { return k !== key; });
      nodes.forEach(function (node) {
        var k = node.getAttribute('data-key');
        node.classList.remove('is-center', 'is-orbit-a', 'is-orbit-b');
        var slot = k === key ? 0 : others.indexOf(k) + 1;
        node.classList.add(slotClasses[slot]);
        var on = k === key;
        node.setAttribute('aria-selected', String(on));
        node.tabIndex = on ? 0 : -1;
      });
      details.forEach(function (d) {
        var on = d.getAttribute('data-key') === key;
        d.classList.toggle('is-active', on);
        d.hidden = !on;
      });
      if (focus) {
        var centreNode = nodes.filter(function (n) { return n.getAttribute('data-key') === key; })[0];
        if (centreNode) { try { centreNode.focus({ preventScroll: true }); } catch (e) {} }
      }
    }

    function step(dir, focus) {
      var i = order.indexOf(active);
      setActive(order[(i + dir + order.length) % order.length], focus);
    }

    nodes.forEach(function (node) {
      node.addEventListener('click', function () { setActive(node.getAttribute('data-key'), true); });
    });

    // Arrow-key navigation across the orbital tablist.
    var stage = root.querySelector('.xp-orbit-stage');
    if (stage) {
      stage.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); step(1, true); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); step(-1, true); }
      });
    }

    // Mobile: swipe on the detail panel to change specialisation.
    var panel = document.getElementById('xp-panel');
    if (panel) {
      var x0 = null;
      panel.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      panel.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
        x0 = null;
      }, { passive: true });
    }

    setActive(order[0]);
  })();

  /* ---------- Section reveal on scroll ---------- */
  (function reveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = document.querySelectorAll('.proj-card, .skill-card1234, .skills-box');
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-inview'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el, i) {
      el.classList.add('reveal-up');
      el.style.transitionDelay = (Math.min(i % 6, 5) * 60) + 'ms';
      io.observe(el);
    });
  })();

  /* ---------- Project case-study modal ---------- */
  (function projectModal() {
    var modal = document.getElementById('proj-modal');
    var grid = document.querySelector('.proj-grid');
    if (!modal || !grid) return;

    var data = {
      'rbi': {
        title: 'RBI Website', category: 'Banking · Accessibility & Performance', img: 'images/projects/banking.svg',
        purpose: 'Accessibility and performance testing of the RBI website: checking that it works with assistive technology and evaluating how it behaves under different concurrent-user loads.',
        role: 'Test Engineer. I carried out the accessibility testing with the JAWS screen reader and ran performance and load tests with JMeter.',
        testing: ['Accessibility Testing', 'Screen Reader Testing', 'Keyboard Navigation Testing', 'Performance Testing', 'Load Testing'],
        scenarios: [
          'Tested the website with the JAWS screen reader, validating screen-reader interactions',
          'Validated keyboard navigation through the site',
          'Identified and reported accessibility-related issues',
          'Ran JMeter load tests at different concurrent-user levels and evaluated application behaviour'
        ],
        tools: ['JAWS Screen Reader', 'JMeter'],
        loads: ['50 concurrent users', '100 concurrent users', '200 concurrent users', '500 concurrent users']
      },
      'shopify': {
        title: 'Shopify & E-commerce', category: 'E-commerce Testing', img: 'images/projects/ecommerce.svg',
        purpose: 'Functional testing of Shopify-based e-commerce websites.',
        role: 'Test Engineer. I validated application functionality, user workflows and interface behaviour, documented defects and supported retesting and verification of fixes.',
        testing: ['Functional Testing', 'UI Testing', 'Usability Testing', 'Regression Testing'],
        scenarios: [
          'Validated application functionality and user workflows',
          'Checked interface behaviour',
          'Documented defects',
          'Supported retesting and verification of fixes'
        ],
        tools: ['Jira']
      },
      'geteater': {
        title: 'Get Eater', category: 'Restaurant Billing & POS', img: 'images/projects/restaurant-pos.svg',
        purpose: 'Get Eater is a restaurant billing and POS software covering the full restaurant flow, from placing an order through to billing and payment, along with menu, pricing, tax and inventory management.',
        role: 'QA Lead. I led the testing of the product and mentored junior testers, alongside hands-on functional, performance and AI chatbot testing.',
        testing: ['Functional Testing', 'Workflow Validation', 'Regression Testing', 'Exploratory Testing', 'Performance Testing', 'AI / Chatbot Testing'],
        scenarios: [
          'Tested order creation, modifications, billing, payment processing and order status updates',
          'Validated menu configuration, item availability and pricing',
          'Verified discounts and tax calculations on bills',
          'Validated inventory workflows for data accuracy and consistency',
          'Performance testing of the application',
          'Tested AI chatbot features: conversation flows and the responses returned',
          'Led the QA effort and mentored junior testers'
        ],
        tools: ['Manual Testing', 'AI Testing']
      },
      'salesboost': {
        title: 'SalesBoost', category: 'EdTech · Web & Mobile', img: 'images/projects/edtech.svg',
        purpose: 'An EdTech platform used by learners and instructors across web and mobile applications.',
        role: 'Test Engineer. I performed end-to-end testing across web and mobile, maintained Katalon Studio automation scripts and carried out performance testing with JMeter and BlazeMeter.',
        testing: ['Functional Testing', 'Regression Testing', 'Integration Testing', 'Exploratory Testing', 'Performance Testing', 'Automation Testing'],
        scenarios: [
          'End-to-end testing across web and mobile applications',
          'Covered functional, regression and integration scenarios',
          'Explored edge cases',
          'Maintained Katalon Studio automation scripts',
          'Performance testing with JMeter and BlazeMeter'
        ],
        tools: ['Jira', 'Xray', 'Confluence', 'Katalon Studio', 'JMeter', 'BlazeMeter']
      },
      'wecare': {
        title: 'WeCare', category: 'Healthcare · Mother & Child', img: 'images/projects/healthcare.svg',
        purpose: 'A mother and child healthcare application on web and mobile platforms.',
        role: 'Test Engineer. I performed manual testing across web and mobile, and compatibility and usability testing on Android and iOS devices.',
        testing: ['Functional Testing', 'Regression Testing', 'Usability Testing', 'Mobile Compatibility Testing'],
        scenarios: [
          'Validated appointment booking',
          'Validated health tracking',
          'Validated push notifications',
          'Validated digital report viewing',
          'Compatibility and usability testing across Android and iOS devices'
        ],
        tools: ['Jira', 'Xray', 'Android Studio', 'BrowserStack']
      },
      'mobile': {
        title: 'Mobile Application Testing', category: 'Mobile · Android & iOS', img: 'images/projects/mobile.svg',
        purpose: 'A summary of my experience testing mobile applications across Android and iOS platforms.',
        role: 'Test Engineer across projects. This card summarises my mobile testing experience; it is not a separate client project.',
        testing: ['Functional Testing', 'Regression Testing', 'Exploratory Testing', 'Cross-Device Compatibility Testing'],
        scenarios: [
          'Functional validation of mobile applications',
          'Regression scenarios',
          'Usability checks',
          'Device compatibility across Android and iOS',
          'Identifying platform-specific issues'
        ],
        tools: ['Android Studio', 'BrowserStack', 'Jira'],
        notesTitle: 'About this card',
        challenges: 'This is an experience summary drawn from my project work, not a single named client project.'
      }
    };

    var el = {
      img: document.getElementById('proj-modal-img'),
      cat: document.getElementById('proj-modal-cat'),
      title: document.getElementById('proj-modal-title'),
      purpose: document.getElementById('proj-modal-purpose'),
      role: document.getElementById('proj-modal-role'),
      testing: document.getElementById('proj-modal-testing'),
      scenarios: document.getElementById('proj-modal-scenarios'),
      tools: document.getElementById('proj-modal-tools'),
      challenges: document.getElementById('proj-modal-challenges'),
      challengesBlock: document.getElementById('proj-modal-challenges-block'),
      challengesTitle: document.getElementById('proj-modal-challenges-title'),
      loads: document.getElementById('proj-modal-loads'),
      loadsBlock: document.getElementById('proj-modal-loads-block'),
      repo: document.getElementById('proj-modal-repo'),
      dialog: modal.querySelector('.proj-modal-dialog'),
      closeBtn: modal.querySelector('.proj-modal-close')
    };
    var lastTrigger = null;

    function fill(list, items) {
      list.textContent = '';
      items.forEach(function (text) {
        var li = document.createElement('li');
        li.textContent = text;
        list.appendChild(li);
      });
    }
    function open(key, trigger) {
      var d = data[key];
      if (!d) return;
      lastTrigger = trigger || null;
      el.img.src = d.img; el.img.alt = d.title + ' preview';
      el.cat.textContent = d.category;
      el.title.textContent = d.title;
      el.purpose.textContent = d.purpose;
      el.role.textContent = d.role;
      fill(el.testing, d.testing);
      fill(el.scenarios, d.scenarios);
      fill(el.tools, d.tools);
      if (el.loadsBlock) { if (d.loads) { fill(el.loads, d.loads); el.loadsBlock.hidden = false; } else { el.loadsBlock.hidden = true; } }
      if (el.challengesTitle) el.challengesTitle.textContent = d.notesTitle || 'Notes';
      if (d.challenges) { el.challenges.textContent = d.challenges; el.challengesBlock.hidden = false; }
      else { el.challengesBlock.hidden = true; }
      if (el.repo && d.repo) el.repo.href = d.repo;
      modal.hidden = false;
      document.body.classList.add('dialog-open');
      requestAnimationFrame(function () {
        modal.classList.add('is-open');
        try { el.closeBtn.focus({ preventScroll: true }); } catch (e) {}
      });
    }
    function close() {
      modal.classList.remove('is-open');
      document.body.classList.remove('dialog-open');
      var done = function () {
        modal.hidden = true;
        modal.removeEventListener('transitionend', done);
      };
      modal.addEventListener('transitionend', done);
      setTimeout(done, 400);
      if (lastTrigger) { try { lastTrigger.focus({ preventScroll: true }); } catch (e) {} }
    }

    grid.addEventListener('click', function (e) {
      if (e.target.closest('a')) return; // let the in-card repo link work
      var card = e.target.closest('.proj-card');
      if (card && card.dataset.key) open(card.dataset.key, card);
    });
    grid.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var card = e.target.closest('.proj-card');
      if (card && card.dataset.key) { e.preventDefault(); open(card.dataset.key, card); }
    });

    modal.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-proj-close')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') {
        var focusable = el.dialog.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  })();

  /* ---------- Career journey: road draw, reveals & milestone modal ---------- */
  (function journey() {
    var roadmap = document.getElementById('roadmap');
    var modal = document.getElementById('exp-modal');
    if (!roadmap) return;

    // --- Road draw + milestone reveal on scroll ---
    var milestones = Array.prototype.slice.call(roadmap.querySelectorAll('.milestone'));
    if ('IntersectionObserver' in window && !reduce) {
      var roadIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { roadmap.classList.add('is-drawn'); roadIO.unobserve(en.target); }
        });
      }, { threshold: 0.15 });
      roadIO.observe(roadmap);

      var msIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('ms-in'); msIO.unobserve(en.target); }
        });
      }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
      milestones.forEach(function (m, i) {
        m.classList.add('ms-hidden');
        m.style.transitionDelay = (i * 120) + 'ms';
        msIO.observe(m);
      });
    } else {
      roadmap.classList.add('is-drawn');
    }

    // --- Milestone data (from the CV) ---
    var STACKATRONIX_ROLE = 'QA Lead';
    var STACKATRONIX_DURATION = 'Sep 2025 – Sep 2026';

    var data = {
      experion: {
        logo: 'EX', title: 'Experion Technologies',
        sub: 'Trainee → Associate Test Engineer → Test Engineer',
        meta: ['Dec 2022 – Sep 2025', 'Technopark, Trivandrum', 'On-site'],
        positions: [
          { role: 'Test Engineer', dates: 'Apr 2024 – Sep 2025 · Technopark, Trivandrum' },
          { role: 'Associate Test Engineer', dates: 'Apr 2023 – Apr 2024 · Trivandrum' },
          { role: 'Trainee', dates: 'Dec 2022 – Mar 2023 · Kochi' }
        ],
        overview: 'Experion Technologies is where my QA career grew from the ground up. Over nearly three years I progressed from Trainee to Associate Test Engineer and then Test Engineer, working across EdTech and Healthcare web and mobile applications in Agile Scrum teams.',
        responsibilities: [
          'Executed 200+ test cases per sprint across web and mobile applications in EdTech and Healthcare domains.',
          'Developed and maintained 150+ automated regression scripts using Katalon Studio.',
          'Ran load and performance tests with JMeter and BlazeMeter (100–500 concurrent users), analysing response times and bottlenecks.',
          'Designed, reviewed and executed functional and regression test cases from requirements and acceptance criteria.',
          'Performed integration, system, smoke, sanity and exploratory testing across application workflows.',
          'Collaborated with developers, business analysts and product owners to identify defects, validate fixes and support sprint releases.'
        ],
        methodologies: ['Functional', 'Regression', 'Integration', 'System', 'Smoke', 'Sanity', 'Exploratory', 'Performance & Load', 'Agile Scrum'],
        tools: ['Katalon Studio', 'JMeter', 'BlazeMeter', 'Postman', 'Jira', 'Xray'],
        contributions: [
          'Performed API testing using Postman.',
          'Managed defects using Jira and Xray.',
          'Supported release validation and production deployment verification.'
        ],
        skills: ['Test automation', 'Performance testing', 'Defect management', 'Agile collaboration', 'Release validation'],
        achievements: [
          'Received client appreciation for QA contributions.',
          'Progressed from Trainee to Test Engineer within the organisation.'
        ]
      },
      stackatronix: {
        logo: 'ST', title: 'Stackatronix Technologies',
        sub: STACKATRONIX_ROLE,
        meta: [STACKATRONIX_DURATION, 'Remote', 'Restaurant Management / POS'],
        overview: 'Stackatronix builds a restaurant management and POS product. As QA Lead, I led testing of the core restaurant workflows — from placing an order through to billing and payment — mentored junior testers, and also covered performance testing and testing of AI chatbot features.',
        responsibilities: [
          'Performed functional testing of restaurant management workflows — order creation, modifications, billing, payment processing and order status updates.',
          'Validated menu configurations, item availability, pricing, discounts, tax calculations and inventory workflows for data accuracy and consistency.',
          'Led the QA effort for the product and mentored junior testers.',
          'Performed performance testing of the application.',
          'Tested AI chatbot features — validating conversation flows and the responses the chatbot returns.'
        ],
        methodologies: ['Functional', 'Workflow validation', 'Regression', 'Exploratory', 'Performance', 'AI / Chatbot testing'],
        tools: ['Manual Testing', 'POS workflows', 'AI Testing'],
        skills: ['QA leadership', 'Mentoring junior testers', 'Restaurant / POS domain testing', 'Billing & tax validation', 'Inventory workflow testing', 'AI chatbot testing']
      },
      webandcrafts: {
        logo: 'WC', title: 'Webandcrafts', sub: 'Test Engineer — Current',
        meta: ['Sep 2026 – Present', 'Infopark, Kochi', 'On-site'],
        overview: 'Webandcrafts is my current role. I work on accessibility and functional testing for client websites, including accessibility evaluation of the RBI website and functional testing of Shopify-based sites.',
        responsibilities: [
          'Performed accessibility testing of the RBI website using the JAWS screen reader — evaluating keyboard navigation, screen-reader interactions and accessibility-related issues.',
          'Conducted load testing of the RBI website using JMeter — running 50, 100, 200 and 500 concurrent-user scenarios and analysing response times.',
          'Conducted functional testing of Shopify-based websites — validating application functionality, user workflows and interface behaviour.',
          'Executed test scenarios, documented test results, reported defects and supported retesting and verification of fixes.'
        ],
        methodologies: ['Accessibility', 'Load / Performance', 'Functional', 'Workflow validation', 'Retesting & verification'],
        tools: ['JAWS Screen Reader', 'JMeter', 'Shopify', 'Manual Testing'],
        skills: ['Accessibility testing', 'Screen-reader testing', 'E-commerce (Shopify) testing'],
        achievements: []
      }
    };

    // --- Modal ---
    if (!modal) return;
    var body = document.getElementById('exp-modal-body');
    var titleEl = document.getElementById('exp-modal-title');
    var logoEl = document.getElementById('exp-modal-logo');
    var subEl = document.getElementById('exp-modal-sub');
    var metaEl = document.getElementById('exp-modal-meta');
    var dialog = modal.querySelector('.exp-modal-dialog');
    var closeBtn = modal.querySelector('.exp-modal-close');
    var lastTrigger = null;

    function elt(tag, cls, html) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (html != null) n.innerHTML = html;
      return n;
    }
    function listBlock(title, icon, items, cls) {
      if (!items || !items.length) return null;
      var block = elt('section', 'exp-block');
      block.appendChild(elt('h4', null, '<i class="fas ' + icon + '"></i> ' + title));
      var ul = elt('ul', cls || 'exp-list');
      items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
      block.appendChild(ul);
      return block;
    }
    function build(d) {
      body.textContent = '';
      // Overview
      if (d.overview) {
        var ov = elt('section', 'exp-block');
        ov.appendChild(elt('h4', null, '<i class="fas fa-building"></i> Company overview'));
        ov.appendChild(elt('p', null, '')).textContent = d.overview;
        body.appendChild(ov);
      }
      // Internal positions timeline
      if (d.positions && d.positions.length) {
        var pb = elt('section', 'exp-block');
        pb.appendChild(elt('h4', null, '<i class="fas fa-chart-line"></i> Career progression'));
        var wrap = elt('div', 'exp-positions');
        d.positions.forEach(function (p) {
          var row = elt('div', 'exp-pos');
          row.appendChild(elt('span', 'exp-pos-dot'));
          var txt = elt('div');
          var s = document.createElement('strong'); s.textContent = p.role; txt.appendChild(s);
          var em = document.createElement('em'); em.textContent = p.dates; txt.appendChild(em);
          row.appendChild(txt);
          wrap.appendChild(row);
        });
        pb.appendChild(wrap);
        body.appendChild(pb);
      }
      var blocks = [
        listBlock('Job responsibilities', 'fa-clipboard-list', d.responsibilities),
        listBlock('Testing methodologies', 'fa-vial', d.methodologies, 'exp-chips'),
        listBlock('Tools & technologies', 'fa-toolbox', d.tools, 'exp-chips is-tools'),
        listBlock('Major contributions', 'fa-star', d.contributions),
        listBlock('Skills developed', 'fa-seedling', d.skills, 'exp-chips'),
        listBlock('Achievements', 'fa-award', d.achievements)
      ];
      blocks.forEach(function (b) { if (b) body.appendChild(b); });
      if (d.note) {
        var nb = elt('section', 'exp-block');
        nb.appendChild(elt('p', 'exp-note', '')).textContent = d.note;
        body.appendChild(nb);
      }
    }
    function open(key, trigger) {
      var d = data[key];
      if (!d) return;
      lastTrigger = trigger || null;
      logoEl.textContent = d.logo;
      titleEl.textContent = d.title;
      subEl.textContent = d.sub || '';
      metaEl.textContent = '';
      (d.meta || []).forEach(function (m) {
        var icon = /present|20\d\d|–|-/.test(m) ? 'fa-calendar-alt' : (/remote/i.test(m) ? 'fa-wifi' : (/pos|restaurant/i.test(m) ? 'fa-utensils' : (/site/i.test(m) ? 'fa-building' : 'fa-map-marker-alt')));
        var span = document.createElement('span');
        span.innerHTML = '<i class="fas ' + icon + '"></i> ';
        span.appendChild(document.createTextNode(m));
        metaEl.appendChild(span);
      });
      build(d);
      modal.hidden = false;
      document.body.classList.add('dialog-open');
      requestAnimationFrame(function () {
        modal.classList.add('is-open');
        try { closeBtn.focus({ preventScroll: true }); } catch (e) {}
      });
    }
    function close() {
      modal.classList.remove('is-open');
      document.body.classList.remove('dialog-open');
      var done = function () { modal.hidden = true; modal.removeEventListener('transitionend', done); };
      modal.addEventListener('transitionend', done);
      setTimeout(done, 400);
      if (lastTrigger) { try { lastTrigger.focus({ preventScroll: true }); } catch (e) {} }
    }

    roadmap.addEventListener('click', function (e) {
      var card = e.target.closest('.ms-card');
      if (card && card.dataset.exp) open(card.dataset.exp, card);
    });
    roadmap.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var card = e.target.closest('.ms-card');
      if (card && card.dataset.exp) { e.preventDefault(); open(card.dataset.exp, card); }
    });
    modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-exp-close')) close(); });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') {
        var f = dialog.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  })();
})();
