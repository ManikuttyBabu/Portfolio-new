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

    var repoBase = 'https://github.com/eyesofnydh/';
    var data = {
      'block-ballet': {
        title: 'Block Ballet', category: 'Web Application', img: 'images/optimized/pic--1.webp',
        purpose: 'Block Ballet is an e-voting platform built to make casting a vote simple while keeping every vote trustworthy and tamper-resistant.',
        role: 'I worked across development and testing, focusing on validating the voting flow end to end and making sure the results people saw matched what they actually submitted.',
        testing: ['Functional Testing', 'Regression Testing', 'API Testing', 'Cross-browser Testing'],
        scenarios: [
          'Verified a voter can cast exactly one valid vote and cannot submit duplicates',
          'Checked authentication and session handling around the voting flow',
          'Validated API responses for vote submission and tallying using Postman',
          'Confirmed the interface behaves consistently across major browsers'
        ],
        tools: ['Manual Testing', 'Postman', 'Browser DevTools'],
        challenges: 'The trickiest part was reasoning about edge cases around vote integrity — duplicate submissions, interrupted sessions and unexpected inputs — so that is where I spent most of my testing time.',
        repo: repoBase + 'e-vote/blob/main/README.md'
      },
      'handrix': {
        title: 'Handrix', category: 'Web Game', img: 'images/optimized/pic--4.webp',
        purpose: 'Handrix is an interactive, browser-based game where smooth input handling and responsiveness make or break the experience.',
        role: 'I both built and tested it, concentrating on how it feels to play and whether the controls stay responsive across devices and screen sizes.',
        testing: ['Functional Testing', 'Exploratory Testing', 'Cross-browser Testing', 'Mobile Application Testing'],
        scenarios: [
          'Explored game states and transitions to surface edge-case bugs',
          'Checked input handling for both keyboard and touch',
          'Validated layout and controls across different screen sizes',
          'Confirmed consistent behaviour across Chrome, Firefox and Edge'
        ],
        tools: ['Manual Testing', 'Browser DevTools', 'Responsive testing'],
        challenges: 'Games carry a lot of hidden states, so exploratory testing was key — I kept finding issues by trying unusual sequences rather than only the happy path.',
        repo: repoBase + 'Handrix/blob/main/README.md'
      },
      'fit-track': {
        title: 'Fit-Track', category: 'Management System', img: 'images/optimized/pic--6.webp',
        purpose: 'Fit-Track is an online gym management system that handles members, plans and bookings in one place.',
        role: 'As the tester I mapped out the main workflows and worked through them end to end — from creating a member to managing their plan — to catch breaks before they reached users.',
        testing: ['Functional Testing', 'Regression Testing', 'Integration Testing', 'UAT'],
        scenarios: [
          'Validated create, read, update and delete flows for members, plans and bookings',
          'Ran regression passes after changes to shared modules',
          'Checked data consistency between related screens and the database',
          'Walked through realistic end-user journeys for sign-off'
        ],
        tools: ['Jira', 'SQL', 'Manual Testing'],
        challenges: 'With several connected modules, a change in one place could ripple into another, so I leaned on regression and integration checks to keep the whole system consistent.',
        repo: repoBase + 'Fit-track/blob/main/README.md'
      },
      'portfolio': {
        title: 'Portfolio', category: 'Website', img: 'images/optimized/pic--2.webp',
        purpose: 'This portfolio is a personal site built to present my work clearly and perform well on any device.',
        role: 'I designed, built and tested it myself, paying close attention to responsiveness, accessibility and consistent behaviour across browsers.',
        testing: ['Responsive Testing', 'Accessibility Testing', 'Cross-browser Testing', 'Functional Testing'],
        scenarios: [
          'Checked layouts from large desktops down to small phones',
          'Tested keyboard navigation and screen-reader friendliness',
          'Verified links, buttons and the contact form behave as expected',
          'Confirmed a consistent look and feel across browsers'
        ],
        tools: ['Manual Testing', 'Browser DevTools', 'JAWS Screen Reader'],
        challenges: 'Keeping a rich, animated layout accessible and smooth on low-powered phones took careful, repeated testing on different screen sizes.',
        repo: repoBase + 'profile/blob/main/README.md'
      },
      'house-price': {
        title: 'House Price Prediction', category: 'Machine Learning', img: 'images/optimized/pic--3.webp',
        purpose: 'A machine-learning project that estimates house prices from their features.',
        role: 'My focus here was on the data and the sanity of the model’s output — making sure inputs were clean and predictions stayed reasonable.',
        testing: ['Data Validation', 'Functional Testing'],
        scenarios: [
          'Checked the dataset for missing and out-of-range values',
          'Validated that predictions stayed within a sensible range for given inputs',
          'Compared outputs against held-out samples to spot obvious errors'
        ],
        tools: ['Python'],
        challenges: 'The main challenge was trusting the results, so I focused on validating inputs and spot-checking predictions rather than assuming the model was right.',
        repo: repoBase + 'PRODIGY_ML_TASK01/blob/main/README.md'
      },
      'svm': {
        title: 'SVM Image Classification', category: 'Machine Learning', img: 'images/optimized/pic--5.webp',
        purpose: 'An SVM model that classifies images as cats or dogs.',
        role: 'I focused on validating the model’s behaviour — confirming it classified held-out images correctly and investigating the cases it got wrong.',
        testing: ['Model Validation', 'Functional Testing'],
        scenarios: [
          'Evaluated predictions against a held-out set of labelled images',
          'Reviewed misclassified samples to understand failure patterns',
          'Checked the pipeline handled different image inputs without errors'
        ],
        tools: ['Python'],
        challenges: 'Image data is messy, so much of the work was understanding why certain images were misclassified rather than just reading an overall score.',
        repo: repoBase + 'PRODIGY_ML_TASK03/blob/main/README.md'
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
      if (d.challenges) { el.challenges.textContent = d.challenges; el.challengesBlock.hidden = false; }
      else { el.challengesBlock.hidden = true; }
      el.repo.href = d.repo;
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

    // --- Milestone data (from the CV; Stackatronix role/dates are placeholders) ---
    var STACKATRONIX_ROLE = 'Software Test Engineer'; // TODO: confirm actual designation
    var STACKATRONIX_DURATION = '';                    // TODO: add confirmed employment dates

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
          'Developed and maintained 50+ automated regression scripts using Katalon Studio.',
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
        meta: ['Remote', 'Restaurant Management / POS'].concat(STACKATRONIX_DURATION ? [STACKATRONIX_DURATION] : []),
        overview: 'Stackatronix builds a restaurant management and POS product. I focused on testing the core restaurant workflows — from placing an order through to billing and payment — making sure day-to-day restaurant operations stay accurate and run smoothly.',
        responsibilities: [
          'Performed functional testing of restaurant management workflows — order creation, modifications, billing, payment processing and order status updates.',
          'Validated menu configurations, item availability, pricing, discounts, tax calculations and inventory workflows for data accuracy and consistency.'
        ],
        methodologies: ['Functional', 'Workflow validation', 'Regression', 'Exploratory'],
        tools: ['Manual Testing', 'POS workflows'],
        skills: ['Restaurant / POS domain testing', 'Billing & tax validation', 'Inventory workflow testing'],
        note: 'Designation and employment dates are placeholders — share your confirmed details and I’ll update them.'
      },
      webandcrafts: {
        logo: 'WC', title: 'Webandcrafts', sub: 'Test Engineer — Current',
        meta: ['Sep 2026 – Present', 'Infopark, Kochi', 'On-site'],
        overview: 'Webandcrafts is my current role. I work on accessibility and functional testing for client websites, including accessibility evaluation of the RBI website and functional testing of Shopify-based sites.',
        responsibilities: [
          'Performed accessibility testing of the RBI website using the JAWS screen reader — evaluating keyboard navigation, screen-reader interactions and accessibility-related issues.',
          'Conducted functional testing of Shopify-based websites — validating application functionality, user workflows and interface behaviour.',
          'Executed test scenarios, documented test results, reported defects and supported retesting and verification of fixes.'
        ],
        methodologies: ['Accessibility', 'Functional', 'Workflow validation', 'Retesting & verification'],
        tools: ['JAWS Screen Reader', 'Shopify', 'Manual Testing'],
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
