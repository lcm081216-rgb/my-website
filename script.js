/* =========================================================
   李宸铭 · 个人主页
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 滚动渐显 ---------- */
  function initReveal() {
    var items = doc.querySelectorAll('.smooth-reveal');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      });
    }, { root: null, rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

    items.forEach(function (el) { io.observe(el); });

    // 兜底：首屏在 1.2s 内仍未触发时直接显示
    window.setTimeout(function () {
      items.forEach(function (el) { el.classList.add('visible'); });
    }, 1200);
  }

  /* ---------- 中国地图 ---------- */
  var visitedProvinces = {
    'beijing': 2, 'shanghai': 5, 'nei-mongol': 1, 'jilin': 2, 'sichuan': 1,
    'yunnan': 2, 'jiangsu': 10, 'zhejiang': 5, 'anhui': 4, 'shandong': 2,
    'guangdong': 3, 'guangxi-zhuang': 1, 'hainan': 4, 'hong-kong': 3,
    'macau': 2, 'xinjiang-uygur': 1, 'liaoning': 1, 'fujian': 1,
    'hubei': 1, 'hunan': 1
  };

  function levelOf(count) {
    if (count >= 5) return 'level-5';
    if (count >= 4) return 'level-4';
    if (count >= 3) return 'level-3';
    if (count >= 2) return 'level-2';
    if (count >= 1) return 'level-1';
    return 'level-0';
  }

  function loadMap(id, file, apply) {
    var wrap = doc.getElementById(id);
    if (!wrap) return;
    fetch(file)
      .then(function (res) { return res.text(); })
      .then(function (text) {
        wrap.innerHTML = text;
        var svg = wrap.querySelector('svg');
        if (!svg) return;
        svg.removeAttribute('width');
        svg.removeAttribute('height');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        apply(svg);
      })
      .catch(function (err) { console.warn('地图加载失败：' + file, err); });
  }

  function initMaps() {
    loadMap('mapWrapper', 'assets/china-map.svg', function (svg) {
      svg.classList.add('china-map-svg');
      svg.querySelectorAll('path[id]').forEach(function (path) {
        var count = visitedProvinces[path.id];
        if (count) {
          path.classList.add('visited', levelOf(count));
        }
      });
    });

    var visitedCountries = ['us', 'nz', 'au', 'kr', 'jp', 'cn', 'th', 'mv', 'mu', 'my', 'sg', 'id'];
    loadMap('worldMapWrapper', 'assets/world-map.svg', function (svg) {
      svg.classList.add('world-map-svg');
      svg.querySelectorAll('path[id]').forEach(function (path) {
        if (visitedCountries.indexOf(path.id) !== -1) path.classList.add('visited');
      });
    });
  }

  /* ---------- 爱好相册 ---------- */
  var hobbyData = {
    '摄影': ['hobby1-1.jpg', 'hobby1-2.jpg', 'hobby1-3.jpg', 'hobby1-4.jpg', 'hobby1-5.jpeg', 'hobby1-6.jpg', 'hobby1-7.jpg', 'hobby1-8.jpg'],
    '旅游': ['hobby2-1.jpg', 'hobby2-3.jpg', 'hobby2-4.jpg', 'hobby2-5.jpg', 'hobby2-6.jpg', 'hobby2-7.jpg', 'hobby2-9.jpg'],
    '骑车': ['hobby3-3.jpg', 'hobby3-4.jpg', 'hobby3.jpg'],
    '主机游戏': ['hobby4.jpg'],
    '画画': ['hobby5.jpg'],
    '滑雪': ['hobby6.jpg'],
    '数码': ['hobby7.jpg']
  };

  function initModal() {
    var modal = doc.getElementById('hobbyModal');
    if (!modal) return;

    var title = doc.getElementById('hobbyModalTitle');
    var body = doc.getElementById('hobbyModalBody');
    var closeBtn = modal.querySelector('.modal-close');
    var lastTrigger = null;

    function open(name, trigger) {
      var files = hobbyData[name];
      if (!files) return;

      lastTrigger = trigger || null;
      title.textContent = name;
      body.innerHTML = '';

      files.forEach(function (file, index) {
        var img = doc.createElement('img');
        img.src = 'assets/' + file;
        img.alt = name + ' · 照片 ' + (index + 1);
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () { img.remove(); });
        body.appendChild(img);
      });

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      doc.body.classList.add('is-locked');
      window.setTimeout(function () { closeBtn.focus({ preventScroll: true }); }, 60);
    }

    function close() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      doc.body.classList.remove('is-locked');
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    }

    doc.querySelectorAll('.hobby').forEach(function (card) {
      card.addEventListener('click', function () {
        open(card.getAttribute('data-hobby'), card);
      });
    });

    closeBtn.addEventListener('click', close);

    modal.addEventListener('click', function (event) {
      if (event.target === modal) close();
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
  }

  /* ---------- 复制 ---------- */
  function initCopy() {
    var toast = doc.getElementById('toast');
    var timer = null;

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise(function (resolve, reject) {
        var area = doc.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        doc.body.appendChild(area);
        area.select();
        try {
          doc.execCommand('copy') ? resolve() : reject();
        } catch (err) {
          reject(err);
        } finally {
          area.remove();
        }
      });
    }

    function showToast(text) {
      if (!toast) return;
      toast.textContent = text;
      toast.classList.add('is-visible');
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        toast.classList.remove('is-visible');
      }, 1800);
    }

    doc.querySelectorAll('[data-copy]').forEach(function (el) {
      el.addEventListener('click', function () {
        var value = el.getAttribute('data-copy');
        copyText(value).then(function () {
          showToast('已复制 · ' + value);
        }).catch(function () {
          showToast('复制失败，请手动选择');
        });
      });
    });
  }

  /* ---------- 指针柔光 ---------- */
  function initPointerLight() {
    var el = doc.querySelector('.pointer-light');
    if (!el || reduceMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var targetX = window.innerWidth / 2;
    var targetY = window.innerHeight * 0.32;
    var x = targetX;
    var y = targetY;
    var active = false;

    window.addEventListener('pointermove', function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        x = targetX;
        y = targetY;
        el.classList.add('on');
      }
    }, { passive: true });

    doc.addEventListener('mouseleave', function () {
      el.classList.remove('on');
      active = false;
    });

    (function loop() {
      x += (targetX - x) * 0.075;
      y += (targetY - y) * 0.075;
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      window.requestAnimationFrame(loop);
    })();
  }

  /* ---------- 竖排边注轻微视差 ---------- */
  function initRailParallax() {
    var rail = doc.querySelector('.rail');
    if (!rail || reduceMotion) return;
    var ticking = false;
    function update() {
      var y = window.scrollY * -0.035;
      rail.style.transform = 'translateY(calc(-50% + ' + y.toFixed(1) + 'px))';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* ---------- 启动 ---------- */
  doc.addEventListener('DOMContentLoaded', function () {
    initReveal();
    initMaps();
    initModal();
    initCopy();
    initPointerLight();
    initRailParallax();
  });
})();
