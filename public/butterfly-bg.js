// ASCII butterflies breaking through glass. Canvas port of butterfly.py by @jin_22ee.
(function () {
  var cv = document.createElement("canvas"), x = cv.getContext("2d");
  cv.id = "bflyCanvas";
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;opacity:.35";
  document.body.appendChild(cv);
  var W, H, rnd = Math.random, TAU = Math.PI * 2;
  function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
  size(); addEventListener("resize", size);

  // wing outline: forewing + hindwing, sampled once
  var FORE = [[0,.06],[.3,.42],[.78,.62],[1.02,.52],[.9,.2],[.5,0]], HIND = [[0,-.02],[.5,-.04],[.68,-.3],[.5,-.6],[.22,-.66],[.04,-.3]];
  function inside(px, py, P) {
    for (var h = false, i = 0, j = P.length - 1; i < P.length; j = i++)
      if ((P[i][1] > py) != (P[j][1] > py) && px < (P[j][0] - P[i][0]) * (py - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) h = !h;
    return h;
  }
  var WING = [];
  while (WING.length < 160) { var a = rnd() * 1.05, b = rnd() * 1.32 - .68; if (inside(a, b, FORE) || inside(a, b, HIND)) WING.push([a, b, "08B$#&%Qaeoun{}<>"[rnd() * 17 | 0]]); }

  var LOOP = 20, HITS = [.7, 1.3, 1.9, 2.5];
  var FLY = [], n = innerWidth < 700 ? 9 : 18;
  for (var i = 0; i < n; i++) FLY.push({ born: 2.6 + i * .3, hx: rnd(), hy: rnd(), w: .2 + rnd() * .3, v: .2 + rnd() * .3, p: rnd() * TAU, beat: 2.4 + rnd(), s: 16 + rnd() * 22 });
  var CRACKS = [];
  for (i = 0; i < 10; i++) {
    var ang = i / 10 * TAU + rnd() * .3, px = 0, py = 0, pts = [[0, 0]];
    for (var k = 0; k < 24; k++) { ang += rnd() * .36 - .18; px += Math.cos(ang) * 12; py += Math.sin(ang) * 12; pts.push([px, py]); }
    CRACKS.push(pts);
  }
  var glitter = [];

  function where(f, t) {
    var u = Math.min((t - f.born) / 2.8, 1); u = u * u * (3 - 2 * u);
    var rx = W * (.1 + .8 * f.hx) + Math.sin(f.w * t + f.p) * W * .25, ry = H * (.1 + .7 * f.hy) + Math.sin(f.v * t + f.p) * H * .18;
    return [W / 2 * (1 - u) + rx * u, H * .42 * (1 - u) + ry * u];
  }

  function draw(t) {
    // fade the last frame: leaves a short trail, keeps the canvas see-through
    x.globalCompositeOperation = "destination-out"; x.fillStyle = "rgba(0,0,0,.6)"; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "source-over"; x.font = "11px Consolas,Menlo,monospace";

    // glass: cracks run further on each hit, then fade away
    var hits = HITS.filter(function (h) { return t >= h; }).length;
    if (hits && t < 7) {
      x.fillStyle = "rgba(120,196,255," + Math.min(1, (7 - t) / 2) + ")";
      CRACKS.forEach(function (c) {
        for (var i = 1; i <= hits * 6; i++) {
          var dx = c[i][0] - c[i - 1][0], dy = c[i][1] - c[i - 1][1];
          x.fillText(Math.abs(dy) < Math.abs(dx) * .4 ? "_" : Math.abs(dx) < Math.abs(dy) * .4 ? "|" : dx * dy > 0 ? "\\" : "/", W / 2 + c[i][0], H * .42 + c[i][1]);
        }
      });
    }

    FLY.forEach(function (f) {
      if (t < f.born) return;
      var p = where(f, t), lift = -.3 + 1.55 * (.5 + .5 * Math.sin((f.beat * t + f.p) * TAU));
      var s = f.s * Math.min(1, .2 + (t - f.born)), c = Math.cos(lift), sn = Math.sin(lift);
      x.fillStyle = "#b2e4ff";
      WING.forEach(function (w) {
        for (var side = -1; side <= 1; side += 2)
          x.fillText(w[2], p[0] + side * w[0] * c * s, p[1] - (w[1] * .7 + w[0] * sn * .6) * s);
      });
      x.fillStyle = "#f6fcff"; x.fillText("|", p[0] - 3, p[1]); x.fillText("|", p[0] - 3, p[1] + 7);
      if (rnd() < .6) glitter.push([p[0] + rnd() * 16 - 8, p[1] + rnd() * 16 - 8, 0]);
    });

    glitter = glitter.filter(function (g) {
      g[2] += .05; g[1] += g[2] * 1.5;
      x.fillStyle = "rgba(214,240,244," + Math.max(0, 1 - g[2] / 2) + ")";
      x.fillText(g[2] < .5 ? "*" : g[2] < 1.2 ? "+" : ".", g[0], g[1]);
      return g[2] < 2;
    });
  }

  var start = performance.now(), last = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    var off = document.hidden || document.body.classList.contains("reduced-motion") || matchMedia("(prefers-reduced-motion:reduce)").matches;
    cv.style.display = off ? "none" : "";
    if (off || now - last < 45) return; // ~20 fps is plenty
    last = now;
    draw(Math.max(0, now - start) / 1000 % LOOP);
  })(start);
})();
