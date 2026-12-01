/* ==========================================================================
   Cybernetic Engineering Lab — Interactive Visual Engines
   1. Interactive ASCII Electromagnetic & Terrain Field (createAsciiFieldController)
   2. Interactive 3D Neural Point-Cloud Projection (createPointCloudController)
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CyberneticFX = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function prefersReducedMotion(win) {
    var w = win || (typeof window !== 'undefined' ? window : null);
    if (!w || typeof w.matchMedia !== 'function') return false;
    return w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function mapClientToCanvas(clientX, clientY, rect) {
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return { x: 0, y: 0, nx: 0, ny: 0, inside: false };
    }
    var x = clientX - rect.left;
    var y = clientY - rect.top;
    var nx = clamp((x / rect.width) * 2 - 1, -1, 1);
    var ny = clamp((y / rect.height) * 2 - 1, -1, 1);
    var inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
    return { x: x, y: y, nx: nx, ny: ny, inside: inside };
  }

  /* ------------------------------------------------------------------------
     1. INTERACTIVE ASCII FIELD ENGINE
     ------------------------------------------------------------------------ */
  var ASCII_GLYPHS = ['.', ':', '+', '*', '/', '\\', '<', '>', '{', '}', '[', ']', '#', '0', '1'];

  function createAsciiFieldController(options) {
    var canvas = options && options.canvas;
    var host = (options && options.host) || (canvas ? canvas.parentElement : null);
    var win = (options && options.windowObj) || (typeof window !== 'undefined' ? window : null);
    var doc = (options && options.documentObj) || (typeof document !== 'undefined' ? document : null);
    var onFrameStats = options && options.onFrameStats;

    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    var reducedMotion = options && typeof options.reducedMotion === 'boolean'
      ? options.reducedMotion
      : prefersReducedMotion(win);

    var state = {
      width: 0,
      height: 0,
      dpr: 1,
      cols: 0,
      rows: 0,
      cellW: 20,
      cellH: 22,
      time: 0,
      rafId: null,
      lastTs: 0,
      isVisible: true,
      isPageHidden: doc ? Boolean(doc.hidden) : false,
      pointerActive: false,
      pointerTargetX: 0,
      pointerTargetY: 0,
      pointerX: 0,
      pointerY: 0,
      pointerStrength: 0,
      lastRippleX: 0,
      lastRippleY: 0,
      ripples: [],
      displacedCount: 0,
      destroyed: false,
    };

    function measureAndResize() {
      var targetEl = host || canvas;
      var rect = targetEl.getBoundingClientRect ? targetEl.getBoundingClientRect() : { width: 1200, height: 700 };
      var cssW = Math.max(240, Math.round(rect.width || (win ? win.innerWidth : 1200)));
      var cssH = Math.max(280, Math.round(rect.height || (win ? win.innerHeight : 700)));
      var dpr = win && win.devicePixelRatio ? Math.min(win.devicePixelRatio, 2) : 1;

      state.width = cssW;
      state.height = cssH;
      state.dpr = dpr;

      var isCompact = cssW < 768;
      state.cellW = isCompact ? 24 : 20;
      state.cellH = isCompact ? 24 : 22;
      state.cols = Math.max(10, Math.ceil(cssW / state.cellW));
      state.rows = Math.max(10, Math.ceil(cssH / state.cellH));

      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';

      if (!state.pointerActive) {
        state.pointerX = cssW * 0.68;
        state.pointerY = cssH * 0.48;
        state.pointerTargetX = state.pointerX;
        state.pointerTargetY = state.pointerY;
      }

      renderFrame(0);
    }

    function pushRipple(x, y, strength) {
      if (state.ripples.length > 6) {
        state.ripples.shift();
      }
      state.ripples.push({
        x: x,
        y: y,
        radius: 6,
        maxRadius: Math.min(state.width, 280),
        speed: 220,
        strength: strength || 1,
      });
    }

    function setPointerClient(clientX, clientY) {
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: state.width, height: state.height };
      var mapped = mapClientToCanvas(clientX, clientY, rect);
      state.pointerTargetX = mapped.x;
      state.pointerTargetY = mapped.y;
      state.pointerActive = true;

      var moved = Math.hypot(mapped.x - state.lastRippleX, mapped.y - state.lastRippleY);
      if (moved > 32) {
        pushRipple(mapped.x, mapped.y, 1.0);
        state.lastRippleX = mapped.x;
        state.lastRippleY = mapped.y;
      }
      if (reducedMotion) {
        state.pointerX = mapped.x;
        state.pointerY = mapped.y;
        state.pointerStrength = 0.85;
        renderFrame(0);
      }
    }

    function clearPointer() {
      state.pointerActive = false;
      if (reducedMotion) {
        state.pointerStrength = 0;
        renderFrame(0);
      }
    }

    function updateSimulation(dt) {
      var stepDt = clamp(dt, 0, 0.05);
      state.time += stepDt;

      var ease = 1 - Math.exp(-stepDt * 11);
      state.pointerX = lerp(state.pointerX, state.pointerTargetX, ease);
      state.pointerY = lerp(state.pointerY, state.pointerTargetY, ease);
      var targetStrength = state.pointerActive ? 1 : 0;
      state.pointerStrength = lerp(state.pointerStrength, targetStrength, 1 - Math.exp(-stepDt * 6.5));

      for (var i = state.ripples.length - 1; i >= 0; i--) {
        var r = state.ripples[i];
        r.radius += r.speed * stepDt;
        r.strength *= Math.exp(-stepDt * 2.2);
        if (r.radius > r.maxRadius || r.strength < 0.04) {
          state.ripples.splice(i, 1);
        }
      }
    }

    function renderFrame(dt) {
      if (state.destroyed || !state.width || !state.height) return;
      if (dt > 0) updateSimulation(dt);

      ctx.save();
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      ctx.clearRect(0, 0, state.width, state.height);

      ctx.font = '500 ' + (state.width < 768 ? 11 : 12) + 'px "JetBrains Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      var influenceRadius = state.width < 768 ? 135 : 195;
      var t = state.time;
      var displaced = 0;

      for (var row = 0; row < state.rows; row++) {
        var baseY = (row + 0.5) * state.cellH;
        var ny = baseY / state.height;

        for (var col = 0; col < state.cols; col++) {
          var baseX = (col + 0.5) * state.cellW;
          var nx = baseX / state.width;

          // Structured computational terrain / electromagnetic interferogram field
          var waveA = Math.sin(nx * 5.2 + t * 0.95 + Math.cos(ny * 3.4 - t * 0.45));
          var waveB = Math.cos(ny * 4.8 - t * 0.75 + Math.sin(nx * 3.1 + t * 0.35));
          var harmonic = (waveA * 0.55 + waveB * 0.45 + 1) * 0.5; // 0..1

          // Keep left hero headline column subtle so typography stays razor-sharp
          var heroTextMask = state.width >= 900 ? smoothstepMask(nx, 0.05, 0.52) : 0.72;
          var energy = harmonic * (0.28 + 0.72 * heroTextMask);

          var dispX = Math.sin(ny * 7 + t * 1.1) * 1.6;
          var dispY = Math.cos(nx * 6 - t * 0.9) * 1.6;
          var rippleBoost = 0;

          // Expanding ripples triggered by pointer trail
          for (var ri = 0; ri < state.ripples.length; ri++) {
            var rp = state.ripples[ri];
            var rdx = baseX - rp.x;
            var rdy = baseY - rp.y;
            var rdist = Math.hypot(rdx, rdy);
            var band = Math.abs(rdist - rp.radius);
            if (band < 38) {
              var ringFactor = (1 - band / 38) * rp.strength;
              rippleBoost = Math.max(rippleBoost, ringFactor);
              if (rdist > 0.01) {
                dispX += (rdx / rdist) * ringFactor * 5.5;
                dispY += (rdy / rdist) * ringFactor * 5.5;
              }
            }
          }

          // Local pointer distortion and glyph density modulation
          var pointerProx = 0;
          if (state.pointerStrength > 0.01) {
            var dx = baseX - state.pointerX;
            var dy = baseY - state.pointerY;
            var dist = Math.hypot(dx, dy);
            if (dist < influenceRadius) {
              var falloff = 1 - dist / influenceRadius;
              var quad = falloff * falloff * state.pointerStrength;
              pointerProx = quad;
              if (dist > 0.01) {
                var push = quad * 14;
                dispX += (dx / dist) * push - (dy / dist) * quad * 4.5;
                dispY += (dy / dist) * push + (dx / dist) * quad * 4.5;
              }
              displaced++;
            }
          }

          var totalEnergy = clamp(energy * 0.55 + pointerProx * 0.9 + rippleBoost * 0.65, 0, 1);
          if (totalEnergy < 0.08) continue;

          var glyphIdx = Math.min(
            ASCII_GLYPHS.length - 1,
            Math.floor(totalEnergy * (ASCII_GLYPHS.length - 1)),
          );
          var ch = ASCII_GLYPHS[glyphIdx];

          // Colour temperature hierarchy: dim cyan -> electric blue -> bright cyan -> violet/magenta highlights
          var alpha;
          if (pointerProx > 0.35 || rippleBoost > 0.45) {
            alpha = clamp(0.45 + totalEnergy * 0.5, 0.25, 0.92);
            if ((col + row) % 7 === 0 && rippleBoost > 0.25) {
              ctx.fillStyle = 'rgba(232, 121, 249, ' + alpha.toFixed(3) + ')'; // selective magenta highlight
            } else {
              ctx.fillStyle = 'rgba(84, 246, 255, ' + alpha.toFixed(3) + ')';
            }
          } else if (harmonic > 0.65) {
            alpha = clamp(0.18 + energy * 0.34, 0.1, 0.5);
            ctx.fillStyle = (col + row) % 5 === 0
              ? 'rgba(139, 92, 246, ' + alpha.toFixed(3) + ')'
              : 'rgba(67, 139, 255, ' + alpha.toFixed(3) + ')';
          } else {
            alpha = clamp(0.1 + energy * 0.24, 0.08, 0.34);
            ctx.fillStyle = 'rgba(84, 246, 255, ' + alpha.toFixed(3) + ')';
          }

          ctx.fillText(ch, baseX + dispX, baseY + dispY);
        }
      }

      state.displacedCount = displaced;
      if (typeof onFrameStats === 'function') {
        onFrameStats({
          cols: state.cols,
          rows: state.rows,
          displacedCount: displaced,
          pointerStrength: state.pointerStrength,
        });
      }
      ctx.restore();
    }

    function smoothstepMask(x, edge0, edge1) {
      var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    }

    function loop(ts) {
      if (state.destroyed || reducedMotion || !state.isVisible || state.isPageHidden) {
        state.rafId = null;
        return;
      }
      var dt = state.lastTs ? (ts - state.lastTs) / 1000 : 1 / 60;
      state.lastTs = ts;
      renderFrame(dt);
      state.rafId = win.requestAnimationFrame(loop);
    }

    function startLoop() {
      if (state.destroyed || reducedMotion || state.rafId !== null || !win) return;
      if (!state.isVisible || state.isPageHidden) return;
      state.lastTs = 0;
      state.rafId = win.requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (state.rafId !== null && win && typeof win.cancelAnimationFrame === 'function') {
        win.cancelAnimationFrame(state.rafId);
      }
      state.rafId = null;
    }

    var onPointerMove = function (e) {
      setPointerClient(e.clientX, e.clientY);
    };
    var onPointerDown = function (e) {
      setPointerClient(e.clientX, e.clientY);
      pushRipple(state.pointerTargetX, state.pointerTargetY, 1.15);
    };
    var onPointerLeave = function () {
      clearPointer();
    };
    var onVisibilityChange = function () {
      state.isPageHidden = doc ? Boolean(doc.hidden) : false;
      if (state.isPageHidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    var listenEl = host || canvas;
    listenEl.addEventListener('pointermove', onPointerMove, { passive: true });
    listenEl.addEventListener('pointerdown', onPointerDown, { passive: true });
    listenEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    if (doc) doc.addEventListener('visibilitychange', onVisibilityChange);

    var resizeObserver = null;
    var onWinResize = null;
    if (win && typeof win.ResizeObserver === 'function') {
      resizeObserver = new win.ResizeObserver(function () {
        measureAndResize();
      });
      resizeObserver.observe(host || canvas);
    } else if (win) {
      onWinResize = function () {
        measureAndResize();
      };
      win.addEventListener('resize', onWinResize);
    }

    var intersectionObserver = null;
    if (win && typeof win.IntersectionObserver === 'function') {
      intersectionObserver = new win.IntersectionObserver(
        function (entries) {
          for (var i = 0; i < entries.length; i++) {
            if (entries[i].target === listenEl) {
              state.isVisible = entries[i].isIntersecting;
              if (state.isVisible) startLoop();
              else stopLoop();
            }
          }
        },
        { threshold: 0.02 },
      );
      intersectionObserver.observe(listenEl);
    }

    measureAndResize();
    if (!reducedMotion) startLoop();

    return {
      getState: function () {
        return {
          width: state.width,
          height: state.height,
          dpr: state.dpr,
          cols: state.cols,
          rows: state.rows,
          pointerX: state.pointerX,
          pointerY: state.pointerY,
          pointerStrength: state.pointerStrength,
          displacedCount: state.displacedCount,
          rippleCount: state.ripples.length,
          running: state.rafId !== null,
          reducedMotion: reducedMotion,
          destroyed: state.destroyed,
        };
      },
      setPointerClient: setPointerClient,
      clearPointer: clearPointer,
      step: function (dt) {
        renderFrame(dt || 1 / 60);
      },
      resize: measureAndResize,
      destroy: function () {
        if (state.destroyed) return;
        state.destroyed = true;
        stopLoop();
        listenEl.removeEventListener('pointermove', onPointerMove);
        listenEl.removeEventListener('pointerdown', onPointerDown);
        listenEl.removeEventListener('pointerleave', onPointerLeave);
        if (doc) doc.removeEventListener('visibilitychange', onVisibilityChange);
        if (resizeObserver) resizeObserver.disconnect();
        if (intersectionObserver) intersectionObserver.disconnect();
        if (onWinResize && win) win.removeEventListener('resize', onWinResize);
      },
    };
  }

  /* ------------------------------------------------------------------------
     2. INTERACTIVE 3D POINT-CLOUD VISUALIZATION ENGINE
     ------------------------------------------------------------------------ */
  function generatePointCloudGeometry(isCompact) {
    var sphereCount = isCompact ? 150 : 250;
    var ringCount = isCompact ? 60 : 96;
    var points = [];

    // Golden spiral Fibonacci sampling across a 3D geodesic sphere
    var goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < sphereCount; i++) {
      var y = 1 - (i / Math.max(1, sphereCount - 1)) * 2;
      var radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = goldenAngle * i;
      var x = Math.cos(theta) * radiusAtY;
      var z = Math.sin(theta) * radiusAtY;

      // Classify node color roles (cyan structural, violet neural, selective magenta focal)
      var role = i % 19 === 0 ? 'magenta' : i % 3 === 0 ? 'violet' : 'cyan';
      points.push({
        bx: x,
        by: y,
        bz: z,
        layer: 'sphere',
        phase: i * 0.27,
        role: role,
        focal: i % 19 === 0,
        ox: 0,
        oy: 0,
        oz: 0,
      });
    }

    // Two mutually inclined orbital telemetry rings for computational depth
    for (var j = 0; j < ringCount; j++) {
      var a = (j / ringCount) * Math.PI * 2;
      var tilt = j % 2 === 0 ? 0.58 : -0.72;
      var r = 1.24;
      var rx = Math.cos(a) * r;
      var ry = Math.sin(a) * Math.sin(tilt) * r;
      var rz = Math.sin(a) * Math.cos(tilt) * r;

      points.push({
        bx: rx,
        by: ry,
        bz: rz,
        layer: 'orbit',
        phase: j * 0.31,
        role: j % 8 === 0 ? 'magenta' : j % 2 === 0 ? 'blue' : 'cyan',
        focal: j % 12 === 0,
        ox: 0,
        oy: 0,
        oz: 0,
      });
    }

    // Precompute sparse nearest-neighbor topology edges (bounded degree <= 3) for O(N) rendering
    var edges = [];
    var maxDistSq = isCompact ? 0.23 : 0.17;
    var maxEdgesPerNode = 3;
    var counts = new Array(points.length);
    for (var c = 0; c < counts.length; c++) counts[c] = 0;

    for (var p = 0; p < points.length; p++) {
      for (var q = p + 1; q < points.length; q++) {
        if (counts[p] >= maxEdgesPerNode || counts[q] >= maxEdgesPerNode) continue;
        if (points[p].layer !== points[q].layer && (p + q) % 5 !== 0) continue;
        var dx = points[p].bx - points[q].bx;
        var dy = points[p].by - points[q].by;
        var dz = points[p].bz - points[q].bz;
        var d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < maxDistSq) {
          edges.push([p, q]);
          counts[p]++;
          counts[q]++;
        }
      }
    }

    return { points: points, edges: edges };
  }

  function createPointCloudController(options) {
    var canvas = options && options.canvas;
    var host = (options && options.host) || (canvas ? canvas.parentElement : null);
    var win = (options && options.windowObj) || (typeof window !== 'undefined' ? window : null);
    var doc = (options && options.documentObj) || (typeof document !== 'undefined' ? document : null);
    var onTelemetry = options && options.onTelemetry;

    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    var reducedMotion = options && typeof options.reducedMotion === 'boolean'
      ? options.reducedMotion
      : prefersReducedMotion(win);

    var state = {
      width: 0,
      height: 0,
      dpr: 1,
      time: 0,
      rafId: null,
      lastTs: 0,
      isVisible: true,
      isPageHidden: doc ? Boolean(doc.hidden) : false,
      pointerInside: false,
      pointerX: 0,
      pointerY: 0,
      normX: 0,
      normY: 0,
      smoothNormX: 0,
      smoothNormY: 0,
      proximity: 0,
      idleYaw: 0.4,
      rotY: 0.4,
      rotX: 0.22,
      mode: 'neural', // 'neural' | 'orbital' | 'field'
      points: [],
      edges: [],
      projected: [],
      displacedVertices: 0,
      destroyed: false,
    };

    function rebuildGeometry() {
      var isCompact = state.width > 0 && state.width < 360;
      var geom = generatePointCloudGeometry(isCompact);
      state.points = geom.points;
      state.edges = geom.edges;
      state.projected = new Array(state.points.length);
    }

    function measureAndResize() {
      var targetEl = host || canvas;
      var rect = targetEl.getBoundingClientRect ? targetEl.getBoundingClientRect() : { width: 440, height: 400 };
      var cssW = Math.max(220, Math.round(rect.width || 440));
      var cssH = Math.max(220, Math.round(rect.height || 400));
      var dpr = win && win.devicePixelRatio ? Math.min(win.devicePixelRatio, 2) : 1;

      var sizeChanged = state.width !== cssW || state.height !== cssH;
      state.width = cssW;
      state.height = cssH;
      state.dpr = dpr;

      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';

      if (sizeChanged || state.points.length === 0) {
        rebuildGeometry();
      }
      renderFrame(0);
    }

    function setPointerClient(clientX, clientY) {
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: state.width, height: state.height };
      var mapped = mapClientToCanvas(clientX, clientY, rect);
      state.pointerX = mapped.x;
      state.pointerY = mapped.y;
      state.normX = mapped.nx;
      state.normY = mapped.ny;
      state.pointerInside = true;

      if (reducedMotion) {
        state.smoothNormX = mapped.nx;
        state.smoothNormY = mapped.ny;
        state.proximity = 0.85;
        state.rotY = state.idleYaw + state.smoothNormX * 1.15;
        state.rotX = 0.22 - state.smoothNormY * 0.85;
        renderFrame(0);
      }
    }

    function clearPointer() {
      state.pointerInside = false;
      state.normX = 0;
      state.normY = 0;
      if (reducedMotion) {
        state.smoothNormX = 0;
        state.smoothNormY = 0;
        state.proximity = 0;
        state.rotY = state.idleYaw;
        state.rotX = 0.22;
        renderFrame(0);
      }
    }

    function setMode(nextMode) {
      if (nextMode === 'neural' || nextMode === 'orbital' || nextMode === 'field') {
        state.mode = nextMode;
        if (reducedMotion) renderFrame(0);
      }
    }

    function recenter() {
      state.normX = 0;
      state.normY = 0;
      state.smoothNormX = 0;
      state.smoothNormY = 0;
      state.proximity = 0;
      state.idleYaw = 0.4;
      state.rotY = 0.4;
      state.rotX = 0.22;
      if (reducedMotion) renderFrame(0);
    }

    function updateSimulation(dt) {
      var stepDt = clamp(dt, 0, 0.05);
      state.time += stepDt;

      var pointerEase = 1 - Math.exp(-stepDt * 7.5);
      state.smoothNormX = lerp(state.smoothNormX, state.normX, pointerEase);
      state.smoothNormY = lerp(state.smoothNormY, state.normY, pointerEase);
      state.proximity = lerp(state.proximity, state.pointerInside ? 1 : 0, 1 - Math.exp(-stepDt * 5.0));

      state.idleYaw += stepDt * (state.mode === 'orbital' ? 0.34 : 0.22);
      var targetRotY = state.idleYaw + state.smoothNormX * 1.15;
      var targetRotX = 0.22 - state.smoothNormY * 0.85;

      var rotEase = 1 - Math.exp(-stepDt * 6.5);
      state.rotY = lerp(state.rotY, targetRotY, rotEase);
      state.rotX = lerp(state.rotX, targetRotX, rotEase);
    }

    function renderFrame(dt) {
      if (state.destroyed || !state.width || !state.height || state.points.length === 0) return;
      if (dt > 0) updateSimulation(dt);

      ctx.save();
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      ctx.clearRect(0, 0, state.width, state.height);

      var cx = state.width * 0.5;
      var cy = state.height * 0.5;
      var scaleRadius = Math.min(state.width, state.height) * 0.31;
      var focalDist = 3.2;

      var cosY = Math.cos(state.rotY);
      var sinY = Math.sin(state.rotY);
      var cosX = Math.cos(state.rotX);
      var sinX = Math.sin(state.rotX);

      // Subtle atmospheric spherical glow behind cloud
      var bgAura = ctx.createRadialGradient(cx, cy, 4, cx, cy, scaleRadius * 1.45);
      bgAura.addColorStop(0, 'rgba(84, 246, 255, 0.09)');
      bgAura.addColorStop(0.5, 'rgba(139, 92, 246, 0.06)');
      bgAura.addColorStop(1, 'rgba(5, 8, 22, 0)');
      ctx.fillStyle = bgAura;
      ctx.fillRect(0, 0, state.width, state.height);

      var hoverRadiusPx = Math.min(state.width, state.height) * 0.24;
      var springEase = 0.16;
      var displacedCount = 0;

      for (var i = 0; i < state.points.length; i++) {
        var p = state.points[i];

        // Organic breathing wave & mode modulation
        var modeScale = 1;
        if (state.mode === 'field') {
          modeScale = 1 + 0.12 * Math.sin(p.phase + state.time * 1.6);
        } else if (state.mode === 'orbital' && p.layer === 'orbit') {
          modeScale = 1.12;
        }
        var breath = modeScale + 0.03 * Math.sin(state.time * 1.4 + p.phase) + state.proximity * 0.05;

        var x0 = p.bx * breath;
        var y0 = p.by * breath;
        var z0 = p.bz * breath;

        // Rotate around Y axis then X axis
        var x1 = x0 * cosY - z0 * sinY;
        var z1 = x0 * sinY + z0 * cosY;
        var y2 = y0 * cosX - z1 * sinX;
        var z2 = y0 * sinX + z1 * cosX;

        // First-pass perspective projection to test cursor proximity in screen space
        var invZ = focalDist / (focalDist - z2);
        var projX = cx + x1 * scaleRadius * invZ;
        var projY = cy + y2 * scaleRadius * invZ;

        // Local cursor perturbation with spring recovery
        var targetOx = 0;
        var targetOy = 0;
        var excitement = 0;
        if (state.proximity > 0.02) {
          var mdx = projX - state.pointerX;
          var mdy = projY - state.pointerY;
          var mdist = Math.hypot(mdx, mdy);
          if (mdist < hoverRadiusPx) {
            var k = (1 - mdist / hoverRadiusPx) * state.proximity;
            excitement = k;
            if (mdist > 0.01) {
              var force = k * 24;
              targetOx = (mdx / mdist) * force;
              targetOy = (mdy / mdist) * force;
            }
            displacedCount++;
          }
        }

        p.ox = lerp(p.ox, targetOx, reducedMotion ? 1 : springEase);
        p.oy = lerp(p.oy, targetOy, reducedMotion ? 1 : springEase);

        var finalX = projX + p.ox;
        var finalY = projY + p.oy;
        var depthNorm = clamp((z2 + 1.35) / 2.7, 0, 1); // 0=back, 1=front

        state.projected[i] = {
          index: i,
          x: finalX,
          y: finalY,
          z: z2,
          depthNorm: depthNorm,
          invZ: invZ,
          excitement: excitement,
          role: p.role,
          focal: p.focal,
        };
      }

      state.displacedVertices = displacedCount;

      // Draw interconnected edges (responsive brightness near pointer-excited nodes)
      ctx.lineWidth = 0.85;
      for (var e = 0; e < state.edges.length; e++) {
        var pair = state.edges[e];
        var a = state.projected[pair[0]];
        var b = state.projected[pair[1]];
        if (!a || !b) continue;

        var avgDepth = (a.depthNorm + b.depthNorm) * 0.5;
        var edgeExcite = Math.max(a.excitement, b.excitement);
        var edgeAlpha = clamp(0.06 + avgDepth * 0.24 + edgeExcite * 0.52, 0.04, 0.85);

        if (edgeExcite > 0.25) {
          ctx.strokeStyle = edgeExcite > 0.6
            ? 'rgba(232, 121, 249, ' + edgeAlpha.toFixed(3) + ')'
            : 'rgba(84, 246, 255, ' + edgeAlpha.toFixed(3) + ')';
        } else {
          ctx.strokeStyle = (a.role === 'violet' || b.role === 'violet')
            ? 'rgba(139, 92, 246, ' + edgeAlpha.toFixed(3) + ')'
            : 'rgba(67, 139, 255, ' + edgeAlpha.toFixed(3) + ')';
        }

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Depth-sort points back-to-front so nearer particles occlude cleanly
      var sorted = state.projected.slice().sort(function (u, v) {
        return u.z - v.z;
      });

      for (var s = 0; s < sorted.length; s++) {
        var pt = sorted[s];
        var radius = clamp((1.15 + pt.depthNorm * 2.15 + pt.excitement * 1.45) * (pt.focal ? 1.25 : 1), 1, 5.2);
        var alpha = clamp(0.2 + pt.depthNorm * 0.72 + pt.excitement * 0.3, 0.18, 1);

        var rgb = '84, 246, 255';
        if (pt.role === 'violet') rgb = '139, 92, 246';
        else if (pt.role === 'blue') rgb = '67, 139, 255';
        else if (pt.role === 'magenta') rgb = '232, 121, 249';

        // Glow halo for front focal particles or pointer-excited particles
        if ((pt.focal && pt.depthNorm > 0.55) || pt.excitement > 0.25) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + rgb + ', ' + (alpha * 0.22).toFixed(3) + ')';
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ', ' + alpha.toFixed(3) + ')';
        ctx.fill();
      }

      if (typeof onTelemetry === 'function') {
        onTelemetry({
          rotY: state.rotY,
          rotX: state.rotX,
          nodeCount: state.points.length,
          edgeCount: state.edges.length,
          displacedVertices: state.displacedVertices,
          pointerInside: state.pointerInside,
        });
      }
      ctx.restore();
    }

    function loop(ts) {
      if (state.destroyed || reducedMotion || !state.isVisible || state.isPageHidden) {
        state.rafId = null;
        return;
      }
      var dt = state.lastTs ? (ts - state.lastTs) / 1000 : 1 / 60;
      state.lastTs = ts;
      renderFrame(dt);
      state.rafId = win.requestAnimationFrame(loop);
    }

    function startLoop() {
      if (state.destroyed || reducedMotion || state.rafId !== null || !win) return;
      if (!state.isVisible || state.isPageHidden) return;
      state.lastTs = 0;
      state.rafId = win.requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (state.rafId !== null && win && typeof win.cancelAnimationFrame === 'function') {
        win.cancelAnimationFrame(state.rafId);
      }
      state.rafId = null;
    }

    var onPointerMove = function (e) {
      setPointerClient(e.clientX, e.clientY);
    };
    var onPointerDown = function (e) {
      setPointerClient(e.clientX, e.clientY);
    };
    var onPointerLeave = function () {
      clearPointer();
    };
    var onPointerCancel = function () {
      clearPointer();
    };
    var onVisibilityChange = function () {
      state.isPageHidden = doc ? Boolean(doc.hidden) : false;
      if (state.isPageHidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointercancel', onPointerCancel, { passive: true });
    if (doc) doc.addEventListener('visibilitychange', onVisibilityChange);

    var resizeObserver = null;
    var onWinResize = null;
    if (win && typeof win.ResizeObserver === 'function') {
      resizeObserver = new win.ResizeObserver(function () {
        measureAndResize();
      });
      resizeObserver.observe(host || canvas);
    } else if (win) {
      onWinResize = function () {
        measureAndResize();
      };
      win.addEventListener('resize', onWinResize);
    }

    var intersectionObserver = null;
    if (win && typeof win.IntersectionObserver === 'function') {
      intersectionObserver = new win.IntersectionObserver(
        function (entries) {
          for (var i = 0; i < entries.length; i++) {
            if (entries[i].target === canvas) {
              state.isVisible = entries[i].isIntersecting;
              if (state.isVisible) startLoop();
              else stopLoop();
            }
          }
        },
        { threshold: 0.05 },
      );
      intersectionObserver.observe(canvas);
    }

    measureAndResize();
    if (!reducedMotion) startLoop();

    return {
      getState: function () {
        return {
          width: state.width,
          height: state.height,
          dpr: state.dpr,
          rotX: state.rotX,
          rotY: state.rotY,
          normX: state.normX,
          normY: state.normY,
          smoothNormX: state.smoothNormX,
          smoothNormY: state.smoothNormY,
          proximity: state.proximity,
          nodeCount: state.points.length,
          edgeCount: state.edges.length,
          displacedVertices: state.displacedVertices,
          mode: state.mode,
          running: state.rafId !== null,
          reducedMotion: reducedMotion,
          destroyed: state.destroyed,
        };
      },
      setPointerClient: setPointerClient,
      clearPointer: clearPointer,
      setMode: setMode,
      recenter: recenter,
      step: function (dt) {
        renderFrame(dt || 1 / 60);
      },
      resize: measureAndResize,
      destroy: function () {
        if (state.destroyed) return;
        state.destroyed = true;
        stopLoop();
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointerleave', onPointerLeave);
        canvas.removeEventListener('pointercancel', onPointerCancel);
        if (doc) doc.removeEventListener('visibilitychange', onVisibilityChange);
        if (resizeObserver) resizeObserver.disconnect();
        if (intersectionObserver) intersectionObserver.disconnect();
        if (onWinResize && win) win.removeEventListener('resize', onWinResize);
      },
    };
  }

  return {
    ASCII_GLYPHS: ASCII_GLYPHS,
    mapClientToCanvas: mapClientToCanvas,
    generatePointCloudGeometry: generatePointCloudGeometry,
    createAsciiFieldController: createAsciiFieldController,
    createPointCloudController: createPointCloudController,
  };
});
