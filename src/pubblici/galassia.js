/* Galassia dei relatori — solo computer (schermo largo e mouse).
   I nomi orbitano attorno al Politecnico con una piccola chiesa al posto del pianeta e una scia;
   a turno un relatore arriva al centro, resta 2 secondi e torna in orbita.
   Si ferma quando non è visibile; con "riduci movimento" mostra un fotogramma fisso. */
(function () {
  var tela = document.querySelector(".galassia");
  if (!tela) return;
  var adatto = window.matchMedia("(min-width: 900px) and (hover: hover)");
  if (!adatto.matches) return;
  var fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nomi = [];
  try { nomi = JSON.parse(tela.getAttribute("data-nomi") || "[]"); } catch (e) { return; }
  if (!nomi.length) return;

  var ctx = tela.getContext("2d");
  var css = getComputedStyle(document.documentElement);
  var C = {
    inchiostro: css.getPropertyValue("--inchiostro").trim() || "#111111",
    viola: css.getPropertyValue("--viola").trim() || "#7B2560",
    lime: css.getPropertyValue("--lime").trim() || "#B2CC2A",
    malva: css.getPropertyValue("--malva").trim() || "#D3B6C9",
    serif: css.getPropertyValue("--serif").trim() || "serif",
    grot: css.getPropertyValue("--grot").trim() || "sans-serif"
  };

  /* --- mondo: anelli inclinati visti di tre quarti --- */
  var INCL = 0.38, DIST = 1600;          // schiacciamento delle ellissi e distanza della "camera"
  var RAGGI = [150, 215, 280, 345, 410, 475];
  var PER_ANELLO = [3, 4, 4, 5, 5, 5];
  var corpi = [], k = 0, seme = 7;
  function caso() { seme = (seme * 16807) % 2147483647; return (seme - 1) / 2147483646; }
  for (var a = 0; a < RAGGI.length && k < nomi.length; a++) {
    for (var j = 0; j < PER_ANELLO[a] && k < nomi.length; j++, k++) {
      corpi.push({
        nome: nomi[k], r: RAGGI[a],
        fase: (j / PER_ANELLO[a]) * Math.PI * 2 + caso() * 0.9 + a,
        w: 0.16 * Math.pow(150 / RAGGI[a], 1.5) * (a % 2 ? -1 : 1),
        inc: (caso() - 0.5) * 0.12
      });
    }
  }
  while (k < nomi.length) { corpi.push({ nome: nomi[k], r: 520, fase: k, w: 0.05, inc: 0 }); k++; }

  var L = 0, H = 0, cx = 0, cy = 0, dpr = 1;
  function misura() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    L = tela.clientWidth; H = tela.clientHeight;
    tela.width = Math.round(L * dpr); tela.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = L / 2; cy = H / 2 - 40;            // la prospettiva allunga la parte vicina (in basso)
  }
  function proietta(r, ang, inc) {
    var x = r * Math.cos(ang), z = r * Math.sin(ang), y = z * inc;
    var s = DIST / (DIST + z * 0.9);
    return { x: cx + x * s, y: cy - (z * INCL + y) * s, s: s, z: z };   // lontano = in alto, vicino = in basso
  }

  /* --- disegni a linee --- */
  function chiesa(x, y, s, colore, spessore) {
    var w = 13 * s, h = 9 * s;
    ctx.strokeStyle = colore; ctx.lineWidth = spessore; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.rect(x - w / 2, y - h / 2, w, h);                      // aula
    ctx.moveTo(x - w / 2 - 1.5 * s, y - h / 2); ctx.lineTo(x, y - h / 2 - 6 * s); ctx.lineTo(x + w / 2 + 1.5 * s, y - h / 2); // tetto
    ctx.moveTo(x, y - h / 2 - 6 * s); ctx.lineTo(x, y - h / 2 - 11 * s);    // croce
    ctx.moveTo(x - 2.2 * s, y - h / 2 - 9 * s); ctx.lineTo(x + 2.2 * s, y - h / 2 - 9 * s);
    ctx.moveTo(x - 1.8 * s, y + h / 2); ctx.lineTo(x - 1.8 * s, y + h / 2 - 4.5 * s); // porta
    ctx.lineTo(x + 1.8 * s, y + h / 2 - 4.5 * s); ctx.lineTo(x + 1.8 * s, y + h / 2);
    ctx.stroke();
  }
  function politecnico(x, y, alfa) {
    /* edificio con portico centrale a colonne e due ali, a linee */
    ctx.save(); ctx.globalAlpha = alfa;
    ctx.strokeStyle = C.inchiostro; ctx.lineWidth = 1.4; ctx.lineJoin = "round";
    var b = y + 30;                                   // linea di terra
    ctx.beginPath();
    ctx.rect(x - 96, b - 40, 56, 40); ctx.rect(x + 40, b - 40, 56, 40);          // ali
    ctx.rect(x - 40, b - 58, 80, 58);                                             // corpo centrale
    ctx.moveTo(x - 44, b - 58); ctx.lineTo(x + 44, b - 58);                       // cornicione
    ctx.moveTo(x - 40, b - 50); ctx.lineTo(x + 40, b - 50);                       // trabeazione
    for (var c = 0; c < 5; c++) { var cxl = x - 30 + c * 15; ctx.moveTo(cxl, b - 50); ctx.lineTo(cxl, b - 6); } // colonne
    ctx.moveTo(x - 44, b - 6); ctx.lineTo(x + 44, b - 6);                         // scalinata
    for (var r = 0; r < 2; r++) for (var f = 0; f < 3; f++) {                     // finestre delle ali
      var fy = b - 32 + r * 15;
      ctx.rect(x - 90 + f * 17, fy, 9, 9); ctx.rect(x + 47 + f * 17, fy, 9, 9);
    }
    ctx.moveTo(x - 120, b); ctx.lineTo(x + 120, b);
    ctx.stroke();
    ctx.fillStyle = C.lime; ctx.fillRect(x - 120, b + 8, 240, 6);                 // barra verde, come nella croce
    ctx.fillStyle = C.inchiostro;
    ctx.font = "700 12px " + C.grot; ctx.textAlign = "center"; ctx.textBaseline = "top";
    if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
    ctx.fillText("AULA DE DONATO", x, b + 24);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.restore();
  }

  /* --- ciclo del relatore in primo piano --- */
  var ENTRA = 1.8, RESTA = 2.0, ESCE = 1.8, PAUSA = 0.6, CICLO = ENTRA + RESTA + ESCE + PAUSA;
  var ordine = corpi.slice().sort(function (p, q) { return p.nome.localeCompare(q.nome, "it"); });
  function morbido(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

  function fotogramma(t) {
    ctx.clearRect(0, 0, L, H);
    var giro = Math.floor(t / CICLO), dentro = t - giro * CICLO;
    var scelto = fermo ? null : ordine[giro % ordine.length];
    var p = 0;
    if (dentro < ENTRA) p = morbido(dentro / ENTRA);
    else if (dentro < ENTRA + RESTA) p = 1;
    else if (dentro < ENTRA + RESTA + ESCE) p = 1 - morbido((dentro - ENTRA - RESTA) / ESCE);

    // anelli
    ctx.lineWidth = 1;
    RAGGI.forEach(function (r) {
      ctx.strokeStyle = "rgba(17,17,17,0.07)";
      ctx.beginPath();
      for (var i = 0; i <= 96; i++) { var q = proietta(r, i / 96 * Math.PI * 2, 0); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
      ctx.stroke();
    });

    // posizioni, ordinate dal fondo al primo piano
    var vista = corpi.map(function (c) {
      var ang = c.fase + c.w * t;
      return { c: c, ang: ang, q: proietta(c.r, ang, c.inc) };
    }).sort(function (u, v) { return v.q.z - u.q.z; });

    var centroVisibile = 1 - 0.45 * p;
    // dietro il Politecnico: i corpi lontani; davanti: quelli vicini
    var dietro = vista.filter(function (v) { return v.q.z > 0; }), davanti = vista.filter(function (v) { return v.q.z <= 0; });
    dietro.forEach(disegnaCorpo);
    politecnico(cx, cy, centroVisibile);
    davanti.forEach(disegnaCorpo);

    function disegnaCorpo(v) {
      var c = v.c, q = v.q, prof = (q.s - 0.79) / 0.58;     // 0 lontano, ~1 vicino
      var alfa = 0.35 + 0.65 * Math.max(0, Math.min(1, prof));
      if (c === scelto && p > 0) return;                   // in viaggio verso il centro: lo disegna il primo piano
      else alfa *= (1 - 0.5 * p);                          // gli altri si attenuano mentre uno è al centro
      if (alfa <= 0.01) return;
      // scia
      var lunga = 0.75 * (c.w > 0 ? 1 : -1), passi = 18;
      for (var i = 0; i < passi; i++) {
        var a0 = v.ang - lunga * (1 - i / passi), a1 = v.ang - lunga * (1 - (i + 1) / passi);
        var p0 = proietta(c.r, a0, c.inc), p1 = proietta(c.r, a1, c.inc);
        ctx.strokeStyle = "rgba(123,37,96," + (0.45 * (i / passi) * alfa).toFixed(3) + ")";
        ctx.lineWidth = 2 * q.s;
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
      ctx.save(); ctx.globalAlpha = alfa;
      chiesa(q.x, q.y, q.s, C.viola, 1.2);
      ctx.fillStyle = C.inchiostro;
      ctx.font = "700 " + Math.round(13 * q.s) + "px " + C.serif;
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(c.nome, q.x + 12 * q.s, q.y - 2 * q.s);
      ctx.restore();
    }

    // relatore in primo piano: dalla sua orbita al centro, sopra il Politecnico
    if (scelto && p > 0) {
      var orb = proietta(scelto.r, scelto.fase + scelto.w * t, scelto.inc);
      var tx = cx, ty = cy - 150;
      var x = orb.x + (tx - orb.x) * p, y = orb.y + (ty - orb.y) * p;
      var s = orb.s + (2.2 - orb.s) * p;
      var dim = 13 * orb.s + (40 - 13 * orb.s) * p;
      ctx.save();
      ctx.font = "700 " + Math.round(dim) + "px " + C.serif;
      var larg = ctx.measureText(scelto.nome).width;
      // fascia malva dietro il nome, come nella ruota su telefono
      ctx.globalAlpha = p;
      ctx.fillStyle = C.malva;
      ctx.fillRect(x - larg / 2 - 24, y + 8 * s + 6, larg + 48, dim * 1.35);
      ctx.globalAlpha = 1;
      chiesa(x, y, s, C.viola, 1.2 + 0.8 * p);
      ctx.fillStyle = C.inchiostro; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(scelto.nome, x, y + 8 * s + 6 + dim * 0.12);
      ctx.restore();
    }
  }

  /* --- ciclo di animazione: gira solo quando la galassia è sullo schermo --- */
  var inVista = false, avvio = null, ultimo = 0, tempo = 0, idRaf = 0;
  function passo(ora) {
    if (avvio === null) avvio = ora;
    var dt = Math.min(0.05, (ora - ultimo) / 1000 || 0); ultimo = ora;
    tempo += dt;
    fotogramma(tempo);
    if (inVista && !document.hidden) idRaf = requestAnimationFrame(passo);
  }
  function parti() { cancelAnimationFrame(idRaf); ultimo = performance.now(); idRaf = requestAnimationFrame(passo); }

  misura();
  window.addEventListener("resize", function () { misura(); if (fermo) fotogramma(0); });
  var pronto = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  pronto.then(function () {
    if (fermo) { fotogramma(0); return; }
    fotogramma(0);
    new IntersectionObserver(function (voci) {
      inVista = voci[0].isIntersecting;
      if (inVista) parti();
    }, { threshold: 0.05 }).observe(tela);
    document.addEventListener("visibilitychange", function () { if (!document.hidden && inVista) parti(); });
  });
})();
