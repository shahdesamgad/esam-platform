(function () {
  'use strict';
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ================= home: stage tabs, grade chips, subject cards ================= */
  var STAGES = {
    'الابتدائي': ['الثالث', 'الرابع', 'الخامس', 'السادس'],
    'الإعدادي': ['الأول', 'الثاني', 'الثالث'],
    'الثانوي': ['الأول', 'الثاني', 'الثالث']
  };
  var stageBar = document.querySelector('.stagebar');
  var yearsBox = document.querySelector('.years');
  var subsBox = document.querySelector('.subs');

  function selectedStage() {
    var s = stageBar ? stageBar.querySelector('.sg.on') : null;
    return s ? s.textContent.trim() : '';
  }
  function selectedYear() {
    var y = yearsBox ? yearsBox.querySelector('.yr.on') : null;
    return y ? y.textContent.trim() : '';
  }
  function coursesHref(subject) {
    var q = [];
    if (selectedStage()) q.push('stage=' + encodeURIComponent(selectedStage()));
    if (selectedYear()) q.push('year=' + encodeURIComponent(selectedYear()));
    if (subject) q.push('subject=' + encodeURIComponent(subject));
    return 'courses.html' + (q.length ? '?' + q.join('&') : '');
  }
  function refreshHomeLinks() {
    if (subsBox) {
      all('.sub', subsBox).forEach(function (a) {
        var b = a.querySelector('b');
        a.setAttribute('href', coursesHref(b ? b.textContent.trim() : ''));
      });
    }
    all('.more, .pill').forEach(function (a) { a.setAttribute('href', coursesHref('')); });
  }
  function renderYears() {
    if (!yearsBox) return;
    var list = STAGES[selectedStage()] || ['الأول', 'الثاني', 'الثالث'];
    yearsBox.innerHTML = '';
    list.forEach(function (label, i) {
      var a = document.createElement('a');
      a.className = 'yr' + (i === 0 ? ' on' : '');
      a.setAttribute('href', '#');
      a.textContent = label;
      yearsBox.appendChild(a);
    });
  }
  if (stageBar) {
    stageBar.addEventListener('click', function (e) {
      var s = e.target.closest('.sg');
      if (!s) return;
      e.preventDefault();
      all('.sg', stageBar).forEach(function (x) { x.classList.remove('on'); });
      s.classList.add('on');
      renderYears();
      refreshHomeLinks();
    });
    renderYears();
  }
  if (yearsBox) {
    yearsBox.addEventListener('click', function (e) {
      var y = e.target.closest('.yr');
      if (!y) return;
      e.preventDefault();
      all('.yr', yearsBox).forEach(function (x) { x.classList.remove('on'); });
      y.classList.add('on');
      refreshHomeLinks();
    });
  }
  refreshHomeLinks();

  /* ================= courses: subject filter ================= */
  var frow = document.querySelector('.frow');
  var clist = document.querySelector('.clist');
  function applyFilter(label) {
    if (!clist) return;
    all('.ccv', clist).forEach(function (card) {
      var cat = card.querySelector('.cat');
      var text = cat ? cat.textContent : '';
      var show = !label || label === 'الكل' || text.indexOf(label) >= 0;
      card.style.display = show ? '' : 'none';
    });
  }
  if (frow) {
    frow.addEventListener('click', function (e) {
      var p = e.target.closest('.fpill');
      if (!p) return;
      e.preventDefault();
      all('.fpill', frow).forEach(function (x) { x.classList.remove('on'); });
      p.classList.add('on');
      applyFilter(p.textContent.trim());
    });
    var want = '';
    try { want = new URLSearchParams(location.search).get('subject') || ''; } catch (err) {}
    if (want) {
      var match = all('.fpill', frow).filter(function (x) { return x.textContent.trim() === want; })[0];
      if (match) {
        all('.fpill', frow).forEach(function (x) { x.classList.remove('on'); });
        match.classList.add('on');
        applyFilter(want);
      }
    }
  }

  /* ================= home course carousel ================= */
  var car = document.querySelector('.carwrap');
  if (car) {
    var keys = ['nx', 'm', 'pr'];
    var move = function (dir) {
      var cards = all('.cc', car);
      var cur = cards.map(function (c) {
        for (var i = 0; i < keys.length; i++) if (c.classList.contains(keys[i])) return i;
        return 1;
      });
      cards.forEach(function (c, i) {
        keys.forEach(function (k) { c.classList.remove(k); });
        c.classList.add(keys[(cur[i] + dir + keys.length) % keys.length]);
      });
    };
    all('.cbtn.l', car).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); move(-1); }); });
    all('.cbtn.r', car).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); move(1); }); });
  }

  /* ================= exam: answer selection ================= */
  all('.opts').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var o = e.target.closest('.opt');
      if (!o) return;
      all('.opt', box).forEach(function (x) { x.classList.remove('sel'); });
      o.classList.add('sel');
    });
  });

  /* ================= controls with nothing behind them yet ================= */
  /* the lesson has no video file and the exam has one question, so these are
     shown as not available rather than left looking pressable */
  function notYet(el) {
    el.setAttribute('aria-disabled', 'true');
    el.style.opacity = '.45';
    el.style.cursor = 'default';
    el.addEventListener('click', function (e) { e.preventDefault(); });
  }
  all('.video .pb').forEach(notYet);
  all('.xact a.btn, a.skip').forEach(notYet);

  /* ================= signup: show / hide the password ================= */
  var eye = document.getElementById('eye');
  var pass = document.querySelector('input[name="password"]');
  if (eye && pass) {
    eye.addEventListener('click', function () {
      var show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      eye.style.opacity = show ? '1' : '.6';
    });
  }

  /* ================= signup: step 1 stages, step 2 writes ================= */
  var SU_WA = '966567146937';
  var SU_URL = 'https://kzuazeqnymafyphcdwnx.supabase.co';
  var SU_KEY = 'sb_publishable_RUAuQ3l5XVDOj0A6V8iO0w_ScvnsVJ5';
  var SU_STAGE_KEY = 'esam_signup_stage';
  var suNext = document.getElementById('next');
  var suCreate = document.getElementById('create');
  var suPhone = document.querySelector('input[name="phone"]');
  var suPass = pass;
  var suName = document.querySelector('input[name="name"]');

  function suNormalizePhone(v) {
    return (v || '').replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (d) {
      var c = d.charCodeAt(0);
      return String(c >= 0x06F0 ? c - 0x06F0 : c - 0x0660);
    }).replace(/\D/g, '');
  }
  function suOpenWhatsApp(url) {
    var w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (err) {} return; }
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function suHex(bytes) {
    return Array.prototype.map.call(new Uint8Array(bytes), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }
  function suNewSalt() {
    var a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return suHex(a);
  }
  function suHash(pw, saltHex) {
    var enc = new TextEncoder();
    var salt = new Uint8Array(saltHex.match(/../g).map(function (h) { return parseInt(h, 16); }));
    return crypto.subtle.importKey('raw', enc.encode(pw), { name: 'PBKDF2' }, false, ['deriveBits'])
      .then(function (key) {
        return crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
      })
      .then(suHex);
  }
  function suHeaders() {
    return {
      'apikey': SU_KEY,
      'Authorization': 'Bearer ' + SU_KEY,
      'Content-Type': 'application/json'
    };
  }
  function suPhoneTaken(digits) {
    return fetch(SU_URL + '/rest/v1/rpc/phone_taken', {
      method: 'POST', headers: suHeaders(), body: JSON.stringify({ p_phone: digits })
    }).then(function (res) {
      if (!res.ok) throw new Error('check failed: ' + res.status);
      return res.json();
    }).then(function (v) { return v === true; });
  }
  function suMark(box, on) {
    if (!box) return;
    if (on) { box.classList.add('err'); } else { box.classList.remove('err'); }
  }
  function suStage(digits, pw) {
    var salt = suNewSalt();
    return suHash(pw, salt).then(function (hash) {
      try {
        sessionStorage.setItem(SU_STAGE_KEY, JSON.stringify({ phone: digits, hash: hash, salt: salt }));
      } catch (err) {}
      window.location.href = suNext.getAttribute('href');
    });
  }
  if (suNext && suPhone) {
    var suPhoneBox = suPhone.closest('.box');
    var suPassBox = suPass ? suPass.closest('.box') : null;
    var suHintField = suPhone.closest('.fld');
    var suHint = suHintField ? suHintField.querySelector('.errhint') : null;
    var suHintDefault = suHint ? suHint.textContent : '';
    var suBusy1 = false;
    var suSetHint = function (t) { if (suHint) suHint.textContent = t; };
    suNext.addEventListener('click', function (e) {
      e.preventDefault();
      if (suBusy1) return;
      var digits = suNormalizePhone(suPhone.value);
      var pw = suPass ? suPass.value : '';
      if (!/^01\d{9}$/.test(digits)) {
        suSetHint(suHintDefault);
        suMark(suPhoneBox, true);
        suPhone.focus();
        return;
      }
      suMark(suPhoneBox, false);
      if (pw.length < 6) {
        suMark(suPassBox, true);
        if (suPass) suPass.focus();
        return;
      }
      suMark(suPassBox, false);
      suBusy1 = true;
      suPhoneTaken(digits).then(function (taken) {
        if (taken) {
          suBusy1 = false;
          suSetHint('الرقم ده متسجل قبل كده');
          suMark(suPhoneBox, true);
          suPhone.focus();
          return;
        }
        return suStage(digits, pw);
      }).catch(function () {
        suBusy1 = false;
        suStage(digits, pw);
      });
    });
    suPhone.addEventListener('input', function () {
      suSetHint(suHintDefault);
      suMark(suPhoneBox, false);
    });
    if (suPass) {
      suPass.addEventListener('input', function () { suMark(suPassBox, false); });
    }
  }

  if (suCreate) {
    var suChips = all('.chips span');
    var suGrade = '';
    suChips.forEach(function (chip) {
      if (chip.classList.contains('on')) suGrade = chip.textContent.trim();
      chip.addEventListener('click', function (e) {
        e.preventDefault();
        suChips.forEach(function (x) { x.classList.remove('on'); });
        chip.classList.add('on');
        suGrade = chip.textContent.trim();
      });
    });
    var suNameBox = suName ? suName.closest('.box') : null;
    var suBusy2 = false;
    if (suName) {
      suName.addEventListener('input', function () { suMark(suNameBox, false); });
    }
    suCreate.addEventListener('click', function (e) {
      e.preventDefault();
      if (suBusy2) return;
      var nm = suName ? suName.value.trim() : '';
      if (!nm) {
        suMark(suNameBox, true);
        if (suName) suName.focus();
        return;
      }
      suMark(suNameBox, false);
      var stage = null;
      try { stage = JSON.parse(sessionStorage.getItem(SU_STAGE_KEY) || 'null'); } catch (err) {}
      if (!stage || !stage.phone || !stage.hash) {
        window.location.href = 'signup.html';
        return;
      }
      var done = suCreate.getAttribute('href');
      suBusy2 = true;
      var headers = suHeaders();
      headers['Prefer'] = 'return=minimal';
      fetch(SU_URL + '/rest/v1/students', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          phone: stage.phone,
          password_hash: stage.hash,
          password_salt: stage.salt,
          name: nm,
          grade: suGrade
        })
      }).then(function (res) {
        suBusy2 = false;
        if (res.ok) {
          try { sessionStorage.removeItem(SU_STAGE_KEY); } catch (err) {}
          window.location.href = done;
          return;
        }
        if (res.status === 409) {
          try { sessionStorage.removeItem(SU_STAGE_KEY); } catch (err) {}
          window.location.href = 'signup.html';
          return;
        }
        throw new Error('save failed: ' + res.status);
      }).catch(function () {
        suBusy2 = false;
        var msg = 'تسجيل جديد في منصة الشهد\nرقم الموبايل: ' + stage.phone + '\nالاسم: ' + nm;
        if (suGrade) msg += '\nالصف: ' + suGrade;
        suOpenWhatsApp('https://wa.me/' + SU_WA + '?text=' + encodeURIComponent(msg));
        try { sessionStorage.removeItem(SU_STAGE_KEY); } catch (err) {}
        window.location.href = done;
      });
    });
  }
  /* ================= intro overlay: once per session ================= */
  var intro = document.getElementById('intro');
  if (intro) {
    var introVideo = document.getElementById('introV');
    var introSkip = document.getElementById('introSkip');
    var INTRO_KEY = 'esam_intro_seen';
    var introDone = false;
    var introSeen = false;
    try { introSeen = sessionStorage.getItem(INTRO_KEY) === '1'; } catch (err) {}
    function introFinish() {
      if (introDone) return;
      introDone = true;
      try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (err) {}
      intro.classList.add('out');
      setTimeout(function () {
        if (intro.parentNode) intro.parentNode.removeChild(intro);
        document.body.classList.remove('intro-on');
      }, 500);
    }
    if (introSeen) {
      intro.parentNode.removeChild(intro);
    } else {
      document.body.classList.add('intro-on');
      introVideo.addEventListener('ended', introFinish);
      introVideo.addEventListener('error', introFinish);
      introVideo.addEventListener('stalled', function () {});
      if (introSkip) introSkip.addEventListener('click', introFinish);
      var introPlay = introVideo.play();
      if (introPlay && introPlay.catch) {
        introPlay.catch(function () { introFinish(); });
      }
      /* if the video never starts (blocked, no data), still land on the site */
      setTimeout(function () {
        if (introVideo.paused && introVideo.currentTime === 0) introFinish();
      }, 6000);
      /* hard stop in case 'ended' never fires */
      setTimeout(introFinish, 45000);
    }
  }
})();
