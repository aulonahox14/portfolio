/* Story layer: scroll progress, depth shapes, perspective reveals, card tilt, count-ups,
   kinetic headings, reading-pace text, ticker, chapter marker and the pinned career journey.
   Progressive enhancement: skipped entirely when the visitor prefers reduced motion. */
(function () {
  var d = document, root = d.documentElement;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('story');
  var qa = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  function overlayOpen() { return d.querySelector('.case-view.open'); }
  var bar = d.createElement('div'); bar.className = 'story-progress'; bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar);
  qa('.case-hero').forEach(function (host) {
    var w = d.createElement('div'); w.className = 'depth'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<i class="l1"></i><i class="l2"></i><i class="l3"></i>'; host.insertBefore(w, host.firstChild);
  });
  var sel = '.proj-card,.exp-item,.ct-item,.xe,.result-item,.quote,.cred,.case-stats .stat,.case-steps li,.case-media,.case-figure,.case-callout,.more-card';
  var counts = new Map();
  function prep(el, cls) { var p = el.parentElement, i = counts.get(p) || 0; counts.set(p, i + 1); el.style.setProperty('--d', (Math.min(i, 5) * 0.08).toFixed(2) + 's'); el.classList.add(cls); }
  qa(sel).forEach(function (el) { prep(el, 'd3'); });
  qa('.pillars .pillar').forEach(function (el) { prep(el, 'd3y'); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; var el = e.target; io.unobserve(el); el.classList.add('in');
      setTimeout(function () { el.classList.remove('d3', 'd3y', 'in'); el.style.removeProperty('--d'); }, 1500);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  qa('.d3,.d3y').forEach(function (el) { io.observe(el); });
  function split(el) {
    var i = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span'); w.className = 'sw'; var s = d.createElement('span'); s.className = 'sw-i';
            s.style.setProperty('--i', i++); s.textContent = t; w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(el);
    el.classList.add('kin');
  }
  var kinIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); kinIO.unobserve(e.target); } });
  }, { threshold: 0.35 });
  qa('.s-title,.case-hero h1,.hero-name').forEach(function (el) {
    split(el);
    if (el.classList.contains('hero-name') || el.closest('.case-hero')) {
      el.style.setProperty('--base', '.15s');
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    } else kinIO.observe(el);
  });
  var scrubs = qa('.about-l p').slice(0, 2).map(function (p) {
    var words = [];
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return; if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(' ')); return; }
            var s = d.createElement('span'); s.className = 'sc'; s.style.opacity = '0.72'; s.textContent = t; words.push(s); frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(p);
    return { el: p, words: words };
  });
  function scrubUpdate() {
    var vh = window.innerHeight;
    scrubs.forEach(function (s) {
      var r = s.el.getBoundingClientRect(), n = s.words.length, p;
      if (r.top > vh) p = 0; else if (r.bottom < 0) p = 1.2; else p = Math.min(Math.max((vh * 0.88 - r.top) / (r.height + vh * 0.28), 0), 1);
      s.words.forEach(function (w, i) { var o = Math.min(Math.max((p * 1.15 - i / n) * 5, 0), 1); w.style.opacity = (0.72 + 0.28 * o).toFixed(2); });
    });
  }
  var mq = d.querySelector('.marquee-track');
  function mqUpdate() { return; if (!mq) return; var half = mq.scrollWidth / 4 || 1; mq.style.transform = 'translate3d(' + (-((window.scrollY * 0.45) % half)).toFixed(1) + 'px,0,0)'; }
  var chapter = d.createElement('div'); chapter.className = 'chapter'; chapter.setAttribute('aria-hidden', 'true'); d.body.appendChild(chapter);
  var res = d.querySelector('.results'); if (res && !res.id) res.id = 'results';
  var chapters = [['about', 'My story'], ['experience', 'Experience'], ['credentials', 'Credentials'], ['expertise', 'Expertise'], ['projects', 'Projects'], ['reviews', 'Client feedback'], ['results', 'Results'], ['contact', 'Contact']]
    .map(function (c, i) { return { el: d.getElementById(c[0]), name: c[1], n: i + 1 }; }).filter(function (c) { return c.el; });
  var chapIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var c = chapters.filter(function (x) { return x.el === e.target; })[0]; if (!c) return;
      if (e.isIntersecting) { chapter.innerHTML = '<b>' + ('0' + c.n).slice(-2) + '</b><span>' + c.name + '</span>'; chapter.classList.add('show'); chapter.setAttribute('data-id', c.el.id); }
      else if (chapter.getAttribute('data-id') === c.el.id) { chapter.classList.remove('show'); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  chapters.forEach(function (c) { chapIO.observe(c.el); });
  if (fine) {
    qa('.proj-card').forEach(function (c) {
      c.classList.add('tilt');
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        c.style.transform = 'perspective(1000px) rotateX(' + ((0.5 - y) * 5).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 6).toFixed(2) + 'deg) translateY(-3px)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
    window.addEventListener('pointermove', function (e) {
      root.style.setProperty('--mx', ((e.clientX / window.innerWidth - 0.5) * 36).toFixed(1) + 'px');
      root.style.setProperty('--my', ((e.clientY / window.innerHeight - 0.5) * 24).toFixed(1) + 'px');
    }, { passive: true });
  }
  var J = d.querySelector('.journey');
  var jTrack, jSteps = [], jBars = [], jPills = [], jProg, jLast = -1, jCounted = {};
  function countUp(el) {
    var m = /^(\d+)(.*)$/.exec(el.getAttribute('data-t') || el.textContent.trim()); if (!m) return;
    el.setAttribute('data-t', m[0]); var target = +m[1], suf = m[2], t0 = null;
    (function step(ts) { if (!t0) t0 = ts; var p = Math.min((ts - t0) / 900, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(target * e) + suf; if (p < 1) requestAnimationFrame(step); else el.textContent = m[0]; })(performance.now());
  }
  function canPin() { return window.innerHeight >= 600 && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function setPin() { root.classList.toggle('journey-pin', !!J && canPin()); jLast = -1; }
  if (J) { jTrack = J.querySelector('.journey-track'); jSteps = qa('.jstep', J); jBars = qa('.jbar', J); jPills = qa('.jpill', J); jPills.forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-step'), r = jTrack.getBoundingClientRect(), span = Math.max(r.height - window.innerHeight, 1); window.scrollTo({ top: window.scrollY + r.top + span * (i + 0.5) / jSteps.length, behavior: 'smooth' }); }); }); jProg = J.querySelector('.jprogress i'); setPin(); }
  function journeyUpdate() {
    if (!J || !root.classList.contains('journey-pin')) {
      if (J && jLast !== -2) { jSteps.forEach(function (s) { s.classList.remove('is-active', 'is-past'); }); jBars.forEach(function (b, i) { b.classList.remove('is-past'); b.classList.toggle('is-active', i === jBars.length - 1); }); jLast = -2; }
      return;
    }
    var r = jTrack.getBoundingClientRect(), vh = window.innerHeight, span = Math.max(r.height - vh, 1);
    var p = Math.min(Math.max(-r.top / span, 0), 1), idx = Math.min(jSteps.length - 1, Math.floor(p * jSteps.length));
    if (jProg) jProg.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (idx === jLast) return; jLast = idx;
    jSteps.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); s.classList.toggle('is-past', i < idx); });
    jBars.forEach(function (b, i) { b.classList.toggle('is-active', i === idx); b.classList.toggle('is-past', i < idx); });
    jPills.forEach(function (b, i) { b.classList.toggle('is-active', i === idx); if (i === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    var stat = jSteps[idx].querySelector('.jstat b'); if (stat && !jCounted[idx]) { jCounted[idx] = 1; countUp(stat); }
  }
  if (J && 'IntersectionObserver' in window) { new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { J.classList.add('is-seen'); o.disconnect(); } }); }, { threshold: 0.15 }).observe(J); } else if (J) { J.classList.add('is-seen'); }
  var ticking = false;
  function metrics() { var ov = overlayOpen(); if (ov) return { y: ov.scrollTop, max: ov.scrollHeight - ov.clientHeight }; return { y: window.scrollY, max: root.scrollHeight - window.innerHeight }; }
  function frame() {
    ticking = false; var m = metrics();
    bar.style.transform = 'scaleX(' + (m.max > 0 ? Math.min(Math.max(m.y / m.max, 0), 1) : 0).toFixed(4) + ')';
    root.style.setProperty('--sy', Math.min(m.y, 1200).toFixed(0) + 'px');
    if (overlayOpen()) { chapter.classList.remove('show'); return; }
    scrubUpdate(); mqUpdate(); journeyUpdate();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  d.addEventListener('scroll', onScroll, { passive: true, capture: true });
  window.addEventListener('resize', function () { setPin(); onScroll(); }, { passive: true });
  frame();
  if (res) {
    var nums = qa('.result-icon', res).filter(function (n) { return /^\d+%$/.test(n.textContent.trim()); });
    nums.forEach(function (n) { n.setAttribute('data-t', n.textContent.trim()); n.textContent = '0%'; });
    new IntersectionObserver(function (es, o) { if (!es[0].isIntersecting) return; o.disconnect(); nums.forEach(countUp); }, { threshold: 0.35 }).observe(res);
  }
})();
