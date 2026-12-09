/* =============================================================
   李宸铭 · 个人主页 — interactions
   轻量、无依赖、尊重 prefers-reduced-motion
   ============================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- 滚动入场 ---------- */
  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("in");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    items.forEach(function (el, i) {
      el.style.setProperty("--d", Math.min(i * 60, 220) + "ms");
      io.observe(el);
    });
  }

  /* ---------- 顶部导航 / 进度条 ---------- */
  function initChrome() {
    var dock = document.getElementById("dock");
    var bar = document.getElementById("progressBar");
    var ticking = false;

    function paint() {
      var y = window.scrollY || window.pageYOffset;
      if (dock) dock.classList.toggle("scrolled", y > 24);

      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(y / max, 1) : 0;
        bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      }
      ticking = false;
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(paint);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    paint();
  }

  /* ---------- 导航高亮 ---------- */
  function initActiveNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll("[data-nav]"));
    if (!links.length || !("IntersectionObserver" in window)) return;

    var map = {};
    links.forEach(function (link) {
      var id = (link.getAttribute("href") || "").replace("#", "");
      if (id) map[id] = link;
    });

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var link = map[entry.target.id];
          if (!link) return;
          if (entry.isIntersecting) {
            links.forEach(function (l) {
              l.classList.remove("active");
            });
            link.classList.add("active");
          }
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );

    Object.keys(map).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) io.observe(section);
    });
  }

  /* ---------- 跟随指针的柔光 ---------- */
  function initCursorLight() {
    var el = document.getElementById("cursorLight");
    if (!el || !finePointer || reduceMotion) return;

    var tx = window.innerWidth / 2;
    var ty = window.innerHeight * 0.32;
    var x = tx;
    var y = ty;
    var running = false;

    function loop() {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) {
        window.requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }

    window.addEventListener(
      "pointermove",
      function (e) {
        tx = e.clientX;
        ty = e.clientY;
        el.classList.add("on");
        if (!running) {
          running = true;
          window.requestAnimationFrame(loop);
        }
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", function () {
      el.classList.remove("on");
    });
  }

  /* ---------- 中国地图 ---------- */
  function initChinaMap() {
    var visitedProvinces = {
      beijing: 2,
      shanghai: 5,
      "nei-mongol": 1,
      jilin: 2,
      sichuan: 1,
      yunnan: 2,
      jiangsu: 10,
      zhejiang: 5,
      anhui: 4,
      shandong: 2,
      guangdong: 3,
      "guangxi-zhuang": 1,
      hainan: 4,
      "hong-kong": 3,
      macau: 2,
      "xinjiang-uygur": 1,
      liaoning: 1,
      fujian: 1,
      hubei: 1,
      hunan: 1
    };

    function level(count) {
      if (count >= 5) return "level-5";
      if (count >= 4) return "level-4";
      if (count >= 3) return "level-3";
      if (count >= 2) return "level-2";
      return "level-1";
    }

    var wrap = document.getElementById("mapWrapper");
    if (!wrap) return;

    fetch("assets/china-map.svg")
      .then(function (r) {
        return r.text();
      })
      .then(function (svgText) {
        var skeleton = wrap.querySelector(".map-skeleton");
        wrap.insertAdjacentHTML("beforeend", svgText);
        if (skeleton) skeleton.remove();
        var svg = wrap.querySelector("svg");
        if (!svg) return;
        svg.classList.add("china-map-svg");
        svg.querySelectorAll("path[id]").forEach(function (p) {
          if (Object.prototype.hasOwnProperty.call(visitedProvinces, p.id)) {
            p.classList.add("visited", level(visitedProvinces[p.id]));
          }
        });
      })
      .catch(function () {
        var skeleton = wrap.querySelector(".map-skeleton");
        if (skeleton) skeleton.remove();
      });
  }

  /* ---------- 世界地图 ---------- */
  function initWorldMap() {
    var visitedCountries = [
      "us", "nz", "au", "kr", "jp", "cn",
      "th", "mv", "mu", "my", "sg", "id"
    ];

    var wrap = document.getElementById("worldMapWrapper");
    if (!wrap) return;

    fetch("assets/world-map.svg")
      .then(function (r) {
        return r.text();
      })
      .then(function (svgText) {
        var skeleton = wrap.querySelector(".map-skeleton");
        wrap.insertAdjacentHTML("beforeend", svgText);
        if (skeleton) skeleton.remove();
        var svg = wrap.querySelector("svg");
        if (!svg) return;
        svg.classList.add("world-map-svg");
        svg.querySelectorAll("path[id]").forEach(function (p) {
          if (visitedCountries.indexOf(p.id) !== -1) {
            p.classList.add("visited", "level-2");
          }
        });
      })
      .catch(function () {
        var skeleton = wrap.querySelector(".map-skeleton");
        if (skeleton) skeleton.remove();
      });
  }

  /* ---------- 数字缓动 ---------- */
  function initCounters() {
    var nums = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
    if (!nums.length) return;

    function run(el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (reduceMotion) {
        el.textContent = String(target);
        return;
      }
      var start = performance.now();
      var dur = 1400;
      function tick(now) {
        var t = Math.min((now - start) / dur, 1);
        var ease = 1 - Math.pow(1 - t, 4);
        el.textContent = String(Math.round(target * ease));
        if (t < 1) window.requestAnimationFrame(tick);
      }
      window.requestAnimationFrame(tick);
    }

    if (!("IntersectionObserver" in window)) {
      nums.forEach(run);
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          run(entry.target);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    nums.forEach(function (n) {
      io.observe(n);
    });
  }

  /* ---------- 爱好弹窗 ---------- */
  var hobbyData = {
    摄影: ["hobby1-1", "hobby1-2", "hobby1-3", "hobby1-4", "hobby1-5.jpeg", "hobby1-6", "hobby1-7", "hobby1-8"],
    旅游: ["hobby2-1", "hobby2-3", "hobby2-4", "hobby2-5", "hobby2-6", "hobby2-7", "hobby2-8", "hobby2-9", "hobby2-10", "hobby2-11", "hobby2-12"],
    骑车: ["hobby3-3", "hobby3-4"],
    主机游戏: ["hobby4"],
    画画: ["hobby5"],
    滑雪: ["hobby6"],
    数码: ["hobby7"]
  };

  function initModal() {
    var modal = document.getElementById("hobbyModal");
    if (!modal) return;

    var titleEl = document.getElementById("hobbyModalTitle");
    var bodyEl = document.getElementById("hobbyModalBody");
    var closeBtn = modal.querySelector(".modal-close");
    var lastFocus = null;

    function open(name) {
      var list = hobbyData[name] || [];
      titleEl.textContent = name;
      bodyEl.innerHTML = "";

      if (!list.length) {
        var empty = document.createElement("p");
        empty.className = "modal-empty";
        empty.textContent = "照片整理中，稍后再来。";
        bodyEl.appendChild(empty);
      }

      list.forEach(function (file) {
        var img = document.createElement("img");
        img.src = "assets/" + file + (file.indexOf(".") > -1 ? "" : ".jpg");
        img.alt = name;
        img.loading = "lazy";
        img.addEventListener("error", function () {
          if (img.parentNode) img.parentNode.removeChild(img);
        });
        bodyEl.appendChild(img);
      });

      lastFocus = document.activeElement;
      modal.classList.add("open");
      document.body.classList.add("modal-open");
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function close() {
      modal.classList.remove("open");
      document.body.classList.remove("modal-open");
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    document.querySelectorAll("[data-hobby]").forEach(function (card) {
      card.addEventListener("click", function () {
        open(this.getAttribute("data-hobby"));
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);

    modal.addEventListener("click", function (e) {
      if (e.target === modal) close();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("open")) close();
    });
  }

  /* ---------- 复制联系方式 ---------- */
  function initCopy() {
    var toast = document.getElementById("toast");
    var timer = null;

    function showToast(text) {
      if (!toast) return;
      toast.textContent = text;
      toast.classList.add("on");
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        toast.classList.remove("on");
      }, 2000);
    }

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise(function (resolve, reject) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          resolve();
        } catch (err) {
          reject(err);
        } finally {
          document.body.removeChild(ta);
        }
      });
    }

    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-copy");
        var tip = btn.getAttribute("data-tip") || "已复制";
        copyText(text)
          .then(function () {
            showToast(tip);
          })
          .catch(function () {
            showToast(text);
          });
      });
    });
  }

  function boot() {
    initReveal();
    initChrome();
    initActiveNav();
    initCursorLight();
    initChinaMap();
    initWorldMap();
    initCounters();
    initModal();
    initCopy();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
