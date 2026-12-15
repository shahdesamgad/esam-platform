(function () {
  'use strict';
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* grade stage picker */
  all('.stagebar').forEach(function (bar) {
    bar.addEventListener('click', function (e) {
      var s = e.target.closest('.sg');
      if (!s) return;
      e.preventDefault();
      all('.sg', bar).forEach(function (x) { x.classList.remove('on'); });
      s.classList.add('on');
    });
  });
  all('.years').forEach(function (grid) {
    grid.addEventListener('click', function (e) {
      var y = e.target.closest('.yr');
      if (!y) return;
      e.preventDefault();
      all('.yr', grid).forEach(function (x) { x.classList.remove('on'); });
      y.classList.add('on');
    });
  });

  /* course subject filters */
  all('.frow').forEach(function (row) {
    row.addEventListener('click', function (e) {
      var p = e.target.closest('.fpill');
      if (!p) return;
      all('.fpill', row).forEach(function (x) { x.classList.remove('on'); });
      p.classList.add('on');
    });
  });

  /* home course carousel */
  var car = document.querySelector('.carwrap');
  if (car) {
    var keys = ['nx', 'm', 'pr'];
    function move(dir) {
      var cards = all('.cc', car);
      var cur = cards.map(function (c) {
        for (var i = 0; i < keys.length; i++) if (c.classList.contains(keys[i])) return i;
        return 1;
      });
      cards.forEach(function (c, i) {
        keys.forEach(function (k) { c.classList.remove(k); });
        c.classList.add(keys[(cur[i] + dir + keys.length) % keys.length]);
      });
    }
    all('.cbtn.l', car).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); move(-1); }); });
    all('.cbtn.r', car).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); move(1); }); });
  }

  /* exam answers */
  all('.opts').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var o = e.target.closest('.opt');
      if (!o) return;
      all('.opt', box).forEach(function (x) { x.classList.remove('sel'); });
      o.classList.add('sel');
    });
  });

  /* signup: show / hide the password */
  var eye = document.getElementById('eye');
  var pass = document.querySelector('input[name="password"]');
  if (eye && pass) {
    eye.addEventListener('click', function () {
      var show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      eye.style.opacity = show ? '1' : '.6';
    });
  }

  /* signup: التالي stores the registration in Supabase, WhatsApp stays as the fallback */
  var WA_PHONE = '966567146937';
  var SUPA_URL = 'https://kzuazeqnymafyphcdwnx.supabase.co';
  var SUPA_KEY = 'sb_publishable_RUAuQ3l5XVDOj0A6V8iO0w_ScvnsVJ5';
  var next = document.getElementById('next');
  var phone = document.querySelector('input[name="phone"]');
  function normalizePhone(v) {
    return (v || '').replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (d) {
      var c = d.charCodeAt(0);
      return String(c >= 0x06F0 ? c - 0x06F0 : c - 0x0660);
    }).replace(/\D/g, '');
  }
  function openWhatsApp(url) {
    var w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (err) {} return; }
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function toHex(bytes) {
    return Array.prototype.map.call(new Uint8Array(bytes), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }
  function newSalt() {
    var a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return toHex(a);
  }
  function hashPassword(pw, saltHex) {
    var enc = new TextEncoder();
    var salt = new Uint8Array(saltHex.match(/../g).map(function (h) { return parseInt(h, 16); }));
    return crypto.subtle.importKey('raw', enc.encode(pw), { name: 'PBKDF2' }, false, ['deriveBits'])
      .then(function (key) {
        return crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
      })
      .then(toHex);
  }
  function saveStudent(digits, pw) {
    var salt = newSalt();
    return hashPassword(pw, salt).then(function (hash) {
      return fetch(SUPA_URL + '/rest/v1/students', {
        method: 'POST',
        headers: {
          'apikey': SUPA_KEY,
          'Authorization': 'Bearer ' + SUPA_KEY,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ phone: digits, password_hash: hash, password_salt: salt })
      });
    });
  }
  if (next && phone) {
    var passBox = pass ? pass.closest('.box') : null;
    var phoneBox = phone.closest('.box');
    var hint = phone.parentNode.querySelector('.errhint');
    var HINT_FORMAT = hint ? hint.textContent : '';
    var busy = false;
    function mark(box, on) {
      if (!box) return;
      if (on) { box.classList.add('err'); } else { box.classList.remove('err'); }
    }
    function setHint(text) { if (hint) hint.textContent = text; }
    next.addEventListener('click', function (e) {
      e.preventDefault();
      if (busy) return;
      var digits = normalizePhone(phone.value);
      var pw = pass ? pass.value : '';
      if (!/^01\d{9}$/.test(digits)) {
        setHint(HINT_FORMAT);
        mark(phoneBox, true);
        phone.focus();
        return;
      }
      mark(phoneBox, false);
      if (pw.length < 6) {
        mark(passBox, true);
        if (pass) pass.focus();
        return;
      }
      mark(passBox, false);
      busy = true;
      saveStudent(digits, pw).then(function (res) {
        busy = false;
        if (res.ok) {
          window.location.href = next.getAttribute('href');
          return;
        }
        if (res.status === 409) {
          setHint('الرقم ده متسجل قبل كده');
          mark(phoneBox, true);
          phone.focus();
          return;
        }
        throw new Error('save failed: ' + res.status);
      }).catch(function () {
        busy = false;
        openWhatsApp('https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(
          'تسجيل جديد في منصة الشهد\nرقم الموبايل: ' + digits));
        window.location.href = next.getAttribute('href');
      });
    });
    phone.addEventListener('input', function () {
      setHint(HINT_FORMAT);
      mark(phoneBox, false);
    });
    if (pass) {
      pass.addEventListener('input', function () { mark(passBox, false); });
    }
  }
})();
