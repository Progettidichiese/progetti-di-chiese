/* Galassia dei relatori — solo computer (schermo largo e mouse). Decorativa (aria-hidden).
   I nomi orbitano attorno al Politecnico con una piccola chiesa al posto del pianeta e una scia.
   A turno, in ordine alfabetico, un relatore vola al centro (con nome e affiliazione), resta 2 s e torna in orbita.
   In più: polvere di stelle nei colori del convegno, la galassia si inclina seguendo il mouse,
   il nome sotto il mouse si accende, un'onda lime parte dal centro a ogni arrivo.
   Si ferma quando non è visibile; con "riduci movimento" mostra un fotogramma fisso. */
(function () {
  var tela = document.querySelector(".galassia");
  if (!tela) return;
  if (!window.matchMedia("(min-width: 900px) and (hover: hover)").matches) return;
  var fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dati = [];
  try { dati = JSON.parse(tela.getAttribute("data-relatori") || "[]"); } catch (e) { return; }
  if (!dati.length) return;

  var ctx = tela.getContext("2d");
  var css = getComputedStyle(document.documentElement);
  function v(n, d) { return css.getPropertyValue(n).trim() || d; }
  var C = { inchiostro: v("--inchiostro", "#111111"), viola: v("--viola", "#7B2560"), lime: v("--lime", "#B2CC2A"),
            malva: v("--malva", "#D3B6C9"), carta: v("--carta", "#FCFBF8"), serif: v("--serif", "serif"), geo: v("--geo", "sans-serif") };
  function rgba(hex, a) {
    var h = hex.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&");
    return "rgba(" + parseInt(h.substr(0, 2), 16) + "," + parseInt(h.substr(2, 2), 16) + "," + parseInt(h.substr(4, 2), 16) + "," + a + ")";
  }

  /* --- mondo --- */
  var DIST = 1600, RAGGI = [150, 215, 280, 345, 410, 475], PER_ANELLO = [3, 4, 4, 5, 5, 5];
  var seme = 7;
  function caso() { seme = (seme * 16807) % 2147483647; return (seme - 1) / 2147483646; }
  var corpi = [], k = 0;
  for (var a = 0; a < RAGGI.length && k < dati.length; a++)
    for (var j = 0; j < PER_ANELLO[a] && k < dati.length; j++, k++)
      corpi.push({ i: k, nome: dati[k].n, aff: dati[k].a || "", r: RAGGI[a],
        fase: (j / PER_ANELLO[a]) * Math.PI * 2 + caso() * 0.9 + a,
        w: 0.15 * Math.pow(150 / RAGGI[a], 1.5) * (a % 2 ? -1 : 1), inc: (caso() - 0.5) * 0.12 });
  while (k < dati.length) { corpi.push({ i: k, nome: dati[k].n, aff: dati[k].a || "", r: 530, fase: k, w: 0.05, inc: 0 }); k++; }

  // polvere di stelle: punti su un disco, ruotano piano con la galassia
  var stelle = [];
  for (var s = 0; s < 170; s++) {
    var rr = 90 + Math.pow(caso(), 0.7) * 520;
    stelle.push({ r: rr, fase: caso() * Math.PI * 2, h: (caso() - 0.5) * 60, d: 0.4 + caso() * 1.3,
      col: caso() < 0.18 ? C.lime : (caso() < 0.5 ? C.viola : C.malva), tw: caso() * 6.28, w: 0.02 + 0.03 * (150 / rr) });
  }

  // inclinazione e rotazione seguono il mouse (con dolcezza)
  var incl = 0.38, inclMira = 0.38, giroMouse = 0, giroMira = 0, mx = -1, my = -1, sopra = null;
  var L = 0, H = 0, cx = 0, cy = 0, dpr = 1;
  function misura() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    L = tela.clientWidth; H = tela.clientHeight;
    tela.width = Math.round(L * dpr); tela.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = L / 2; cy = H / 2 - 5;
  }
  function proietta(r, ang, inc, alt) {
    ang += giroMouse;
    var x = r * Math.cos(ang), z = r * Math.sin(ang), y = z * inc + (alt || 0);
    var sc = DIST / (DIST + z * 0.9);
    return { x: cx + x * sc, y: cy - (z * incl + y) * sc, s: sc, z: z };
  }
  tela.addEventListener("mousemove", function (ev) {
    var b = tela.getBoundingClientRect(); mx = ev.clientX - b.left; my = ev.clientY - b.top;
    inclMira = 0.30 + 0.18 * (my / b.height); giroMira = (mx / b.width - 0.5) * 0.5;
  });
  tela.addEventListener("mouseleave", function () { mx = my = -1; inclMira = 0.38; giroMira = 0; });

  /* --- disegni a linee --- */
  function chiesa(x, y, s, colore, spessore, pieno) {
    var w = 13 * s, h = 9 * s;
    ctx.lineJoin = "round"; ctx.lineWidth = spessore; ctx.strokeStyle = colore;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x - w / 2, y - h / 2); ctx.lineTo(x - w / 2 - 1.5 * s, y - h / 2);
    ctx.lineTo(x, y - h / 2 - 6 * s); ctx.lineTo(x + w / 2 + 1.5 * s, y - h / 2); ctx.lineTo(x + w / 2, y - h / 2);
    ctx.lineTo(x + w / 2, y + h / 2); ctx.closePath();
    if (pieno) { ctx.fillStyle = pieno; ctx.fill(); }
    ctx.moveTo(x, y - h / 2 - 6 * s); ctx.lineTo(x, y - h / 2 - 11 * s);
    ctx.moveTo(x - 2.2 * s, y - h / 2 - 9 * s); ctx.lineTo(x + 2.2 * s, y - h / 2 - 9 * s);
    ctx.moveTo(x - 1.8 * s, y + h / 2); ctx.lineTo(x - 1.8 * s, y + h / 2 - 4.5 * s);
    ctx.lineTo(x + 1.8 * s, y + h / 2 - 4.5 * s); ctx.lineTo(x + 1.8 * s, y + h / 2);
    ctx.stroke();
  }
  function politecnico(x, y, alfa, t) {
    ctx.save(); ctx.globalAlpha = alfa;
    // anello tratteggiato che gira piano attorno al centro
    ctx.strokeStyle = rgba(C.viola, 0.35); ctx.lineWidth = 1; ctx.setLineDash([3, 7]); ctx.lineDashOffset = -t * 8;
    ctx.beginPath(); ctx.ellipse(x, y + 6, 150, 150 * incl, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    var b = y + 30;
    ctx.fillStyle = C.carta; ctx.fillRect(x - 100, b - 62, 200, 62);     // copre le orbite dietro l'edificio
    ctx.strokeStyle = C.inchiostro; ctx.lineWidth = 1.4; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.rect(x - 96, b - 40, 56, 40); ctx.rect(x + 40, b - 40, 56, 40); ctx.rect(x - 40, b - 58, 80, 58);
    ctx.moveTo(x - 44, b - 58); ctx.lineTo(x + 44, b - 58); ctx.moveTo(x - 40, b - 50); ctx.lineTo(x + 40, b - 50);
    for (var c = 0; c < 5; c++) { var xc = x - 30 + c * 15; ctx.moveTo(xc, b - 50); ctx.lineTo(xc, b - 6); }
    ctx.moveTo(x - 44, b - 6); ctx.lineTo(x + 44, b - 6);
    for (var r = 0; r < 2; r++) for (var f = 0; f < 3; f++) { var fy = b - 32 + r * 15; ctx.rect(x - 90 + f * 17, fy, 9, 9); ctx.rect(x + 47 + f * 17, fy, 9, 9); }
    ctx.moveTo(x - 120, b); ctx.lineTo(x + 120, b);
    ctx.stroke();
    ctx.fillStyle = C.viola; ctx.fillRect(x - 3, b - 96, 6, 34);           // piccola croce viola/lime sul tetto
    ctx.fillStyle = C.lime; ctx.fillRect(x - 12, b - 86, 24, 6);
    ctx.fillStyle = C.lime; ctx.fillRect(x - 120, b + 8, 240, 6);
    ctx.fillStyle = C.inchiostro; ctx.font = "700 12px " + C.geo; ctx.textAlign = "center"; ctx.textBaseline = "top";
    if ("letterSpacing" in ctx) ctx.letterSpacing = "2.5px";
    ctx.fillText("AULA DE DONATO", x, b + 24);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.restore();
  }

  /* --- relatore in primo piano --- */
  var ENTRA = 1.8, RESTA = 2.2, ESCE = 1.6, PAUSA = 0.5, CICLO = ENTRA + RESTA + ESCE + PAUSA;
  var ordine = corpi.slice().sort(function (p, q) { return p.i - q.i; });   // stesso ordine (per cognome) dell'elenco
  function morbido(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

  var posizioni = [];
  function fotogramma(t) {
    incl += (inclMira - incl) * 0.06; giroMouse += (giroMira - giroMouse) * 0.06;
    ctx.clearRect(0, 0, L, H);
    var giro = Math.floor(t / CICLO), dentro = t - giro * CICLO;
    var scelto = fermo ? null : ordine[giro % ordine.length];
    var p = 0;
    if (dentro < ENTRA) p = morbido(dentro / ENTRA);
    else if (dentro < ENTRA + RESTA) p = 1;
    else if (dentro < ENTRA + RESTA + ESCE) p = 1 - morbido((dentro - ENTRA - RESTA) / ESCE);

    // stelle
    stelle.forEach(function (st) {
      var q = proietta(st.r, st.fase + st.w * t, 0, st.h);
      var luce = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + st.tw));
      ctx.fillStyle = rgba(st.col, (luce * (0.6 + 0.4 * q.s)).toFixed(3));
      ctx.beginPath(); ctx.arc(q.x, q.y, st.d * q.s, 0, Math.PI * 2); ctx.fill();
    });

    // anelli: metà davanti più marcata, metà dietro più leggera
    RAGGI.forEach(function (r) {
      for (var met = 0; met < 2; met++) {
        ctx.strokeStyle = met ? "rgba(17,17,17,0.12)" : "rgba(17,17,17,0.05)"; ctx.lineWidth = met ? 1 : 0.8;
        ctx.beginPath();
        for (var i = 0; i <= 48; i++) {
          var an = (met ? Math.PI : 0) + i / 48 * Math.PI - giroMouse, q = proietta(r, an, 0);
          i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
        }
        ctx.stroke();
      }
    });

    // onda lime dal centro all'arrivo del relatore
    if (scelto && dentro > ENTRA * 0.85 && dentro < ENTRA * 0.85 + 1.4) {
      var o = (dentro - ENTRA * 0.85) / 1.4;
      ctx.strokeStyle = rgba(C.lime, (0.7 * (1 - o)).toFixed(3)); ctx.lineWidth = 3 * (1 - o) + 0.5;
      ctx.beginPath(); ctx.ellipse(cx, cy + 6, 60 + o * 420, (60 + o * 420) * incl, 0, 0, Math.PI * 2); ctx.stroke();
    }

    var vista = corpi.map(function (c) { var ang = c.fase + c.w * t; return { c: c, ang: ang, q: proietta(c.r, ang, c.inc) }; })
      .sort(function (u, w) { return w.q.z - u.q.z; });
    posizioni = vista;
    // il nome sotto il mouse
    sopra = null;
    if (mx >= 0) {
      var meglio = 34;
      vista.forEach(function (vv) { var dx = mx - (vv.q.x + 40 * vv.q.s), dy = my - vv.q.y, d = Math.sqrt(dx * dx * 0.35 + dy * dy); if (d < meglio) { meglio = d; sopra = vv.c; } });
    }
    tela.style.cursor = "default";

    var dietro = vista.filter(function (x) { return x.q.z > 0; }), davanti = vista.filter(function (x) { return x.q.z <= 0; });
    dietro.forEach(disegnaCorpo);
    politecnico(cx, cy, 1 - 0.35 * p, t);
    davanti.forEach(disegnaCorpo);

    function disegnaCorpo(vv) {
      var c = vv.c, q = vv.q, prof = Math.max(0, Math.min(1, (q.s - 0.79) / 0.58));
      if (c === scelto && p > 0) return;
      var alfa = (0.3 + 0.7 * prof) * (1 - 0.55 * p), acceso = c === sopra;
      if (acceso) alfa = 1;
      // scia: viola che sfuma, più lunga e spessa davanti
      var lunga = 0.9 * (c.w > 0 ? 1 : -1), passi = 22;
      for (var i = 0; i < passi; i++) {
        var a0 = vv.ang - lunga * (1 - i / passi), a1 = vv.ang - lunga * (1 - (i + 1) / passi);
        var p0 = proietta(c.r, a0, c.inc), p1 = proietta(c.r, a1, c.inc), f = i / passi;
        ctx.strokeStyle = rgba(acceso ? C.lime : C.viola, (0.55 * f * f * alfa).toFixed(3));
        ctx.lineWidth = (0.6 + 2.6 * f) * q.s; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
      ctx.save(); ctx.globalAlpha = alfa;
      var sc = q.s * (acceso ? 1.35 : 1);
      chiesa(q.x, q.y, sc, C.viola, 1.2 + (acceso ? 0.6 : 0), C.carta);
      ctx.fillStyle = acceso ? C.viola : C.inchiostro;
      ctx.font = "700 " + Math.round((acceso ? 17 : 13) * q.s) + "px " + C.serif;
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(c.nome, q.x + 12 * sc, q.y - 2 * q.s);
      if (acceso && c.aff) {
        ctx.font = "400 " + Math.round(12 * q.s) + "px " + C.geo; ctx.fillStyle = C.inchiostro;
        ctx.fillText(c.aff, q.x + 12 * sc, q.y + 15 * q.s);
      }
      ctx.restore();
    }

    // relatore che vola al centro, su una curva, con nome e affiliazione
    if (scelto && p > 0) {
      var orb = proietta(scelto.r, scelto.fase + scelto.w * t, scelto.inc);
      var tx = cx, ty = cy - 200;
      var kx = (orb.x + tx) / 2 + (orb.y - ty) * 0.25, ky = Math.min(orb.y, ty) - 40;   // punto di controllo della curva
      function lungo(u) { var m = 1 - u; return { x: m * m * orb.x + 2 * m * u * kx + u * u * tx, y: m * m * orb.y + 2 * m * u * ky + u * u * ty }; }
      // scia del volo
      for (var i2 = 0; i2 < 16; i2++) {
        var u0 = Math.max(0, p - 0.35 * (1 - i2 / 16)), u1 = Math.max(0, p - 0.35 * (1 - (i2 + 1) / 16));
        var a0p = lungo(u0), a1p = lungo(u1), f2 = i2 / 16;
        ctx.strokeStyle = rgba(C.lime, (0.8 * f2 * (p < 1 ? 1 : 0)).toFixed(3)); ctx.lineWidth = 1 + 3 * f2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(a0p.x, a0p.y); ctx.lineTo(a1p.x, a1p.y); ctx.stroke();
      }
      var pos = lungo(p), x = pos.x, y = pos.y;
      var sc2 = orb.s + (2.3 - orb.s) * p, dim = 13 * orb.s + (42 - 13 * orb.s) * p;
      ctx.save();
      ctx.font = "700 " + Math.round(dim) + "px " + C.serif;
      var larg = ctx.measureText(scelto.nome).width;
      var affDim = Math.round(15 * p);
      if (scelto.aff && affDim > 4) { ctx.font = "400 " + affDim + "px " + C.geo; larg = Math.max(larg, ctx.measureText(scelto.aff).width); ctx.font = "700 " + Math.round(dim) + "px " + C.serif; }
      var top = y + 8 * sc2 + 6, alt = dim * 1.3 + (scelto.aff ? affDim * 1.6 : 0);
      ctx.globalAlpha = p; ctx.fillStyle = C.malva;
      ctx.fillRect(x - larg / 2 - 26, top, larg + 52, alt + 8);
      ctx.fillStyle = C.lime; ctx.fillRect(x - larg / 2 - 26, top + alt + 8, (larg + 52) * p, 5);   // filo lime che si allunga
      ctx.globalAlpha = 1;
      chiesa(x, y, sc2, C.viola, 1.2 + 0.9 * p, C.carta);
      ctx.fillStyle = C.inchiostro; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(scelto.nome, x, top + dim * 0.14);
      if (scelto.aff && affDim > 4) {
        ctx.globalAlpha = p; ctx.font = "400 " + affDim + "px " + C.geo; ctx.fillStyle = C.inchiostro;
        ctx.fillText(scelto.aff, x, top + dim * 1.2);
      }
      ctx.restore();
    }
  }

  /* --- ciclo di animazione: gira solo quando la galassia è sullo schermo --- */
  var inVista = false, ultimo = 0, tempo = 0, idRaf = 0;
  function passo(ora) {
    var dt = Math.min(0.05, (ora - ultimo) / 1000 || 0); ultimo = ora; tempo += dt;
    fotogramma(tempo);
    if (inVista && !document.hidden) idRaf = requestAnimationFrame(passo);
  }
  function parti() { cancelAnimationFrame(idRaf); ultimo = performance.now(); idRaf = requestAnimationFrame(passo); }

  misura();
  window.addEventListener("resize", function () { misura(); if (fermo) fotogramma(0); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    fotogramma(0);
    if (fermo) return;
    new IntersectionObserver(function (voci) { inVista = voci[0].isIntersecting; if (inVista) parti(); }, { threshold: 0.05 }).observe(tela);
    document.addEventListener("visibilitychange", function () { if (!document.hidden && inVista) parti(); });
  });
})();
