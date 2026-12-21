// InDesign: post Instagram "Progetti di chiese" (opzione 2) - 3 pagine 1080x1440 px affiancate in un'unica spread
(function () {
  var cartella = "C:/Users/gioju/Downloads";
  var log = ["avvio"];
  try { var fz = new File("C:/Users/gioju/Downloads/pdc-post-indesign-avvio.txt"); fz.open("w"); fz.write("partito"); fz.close(); } catch (e0) {}
  function scriviLog() { var f = new File(cartella + "/pdc-post-indesign-log.txt"); f.encoding = "UTF-8"; f.open("w"); f.write(log.join("\n")); f.close(); }
  try {
    var nomiFont = app.fonts.everyItem().name;
    function trova(famParti, stile) {
      var best = null, bestFam = null;
      for (var i = 0; i < nomiFont.length; i++) {
        var parti = String(nomiFont[i]).split("\t"); if (parti.length < 2) continue;
        var fam = parti[0].toLowerCase(), st = parti[1].toLowerCase();
        var ok = true; for (var k = 0; k < famParti.length; k++) if (fam.indexOf(famParti[k]) < 0) ok = false;
        if (ok && st == stile && (!best || fam.length < bestFam.length)) { best = nomiFont[i]; bestFam = fam; }
      }
      return best ? app.fonts.itemByName(best) : null;
    }
    for (var i = 0; i < nomiFont.length; i++) { var fm = String(nomiFont[i]).toLowerCase(); if (fm.indexOf("bodoni") >= 0 || fm.indexOf("sets grotesk l") >= 0) log.push(nomiFont[i]); }
    var B72B = trova(["bodoni", "72"], "bold") || trova(["bodoni", "seventytwo"], "bold");
    var B72R = trova(["bodoni", "72"], "book") || trova(["bodoni", "seventytwo"], "book") || trova(["bodoni", "72"], "regular");
    var GR = trova(["sets grotesk l"], "regular"), GM = trova(["sets grotesk l"], "medium"), GT = trova(["sets grotesk l"], "thin"), GL = trova(["sets grotesk l"], "light");
    var usati = [B72B, B72R, GR, GM, GT, GL], nomi = []; for (var u = 0; u < usati.length; u++) nomi.push(usati[u] ? usati[u].name : "MANCA"); log.push("USATI: " + nomi.join(" | "));
    if (!B72B || !B72R || !GR || !GM || !GT) { scriviLog(); return "caratteri mancanti"; }

    var doc = app.documents.add({ documentPreferences: { intent: DocumentIntentOptions.WEB_INTENT, facingPages: false, pagesPerDocument: 1, pageWidth: "1080px", pageHeight: "1440px" } });
    doc.viewPreferences.horizontalMeasurementUnits = MeasurementUnits.PIXELS;
    doc.viewPreferences.verticalMeasurementUnits = MeasurementUnits.PIXELS;
    doc.viewPreferences.rulerOrigin = RulerOrigin.SPREAD_ORIGIN;
    doc.zeroPoint = [0, 0];
    doc.documentPreferences.allowPageShuffle = false;
    doc.spreads[0].allowPageShuffle = false;
    doc.pages.add(LocationOptions.AT_END, doc.spreads[0]);
    doc.pages.add(LocationOptions.AT_END, doc.spreads[0]);
    for (var p = 0; p < 3; p++) { var mp = doc.pages[p].marginPreferences; mp.top = mp.bottom = mp.left = mp.right = 0; }
    doc.textPreferences.typographersQuotes = true;

    function colore(nome, r, g, b) { return doc.colors.add({ name: nome, model: ColorModel.PROCESS, space: ColorSpace.RGB, colorValue: [r, g, b] }); }
    var CARTA = colore("PDC carta", 252, 251, 248), INK = colore("PDC inchiostro", 17, 17, 17), VIOLA = colore("PDC viola", 123, 37, 96), LIME = colore("PDC lime", 178, 204, 42);

    var sp = doc.spreads[0];
    var lv = sp.parent; // documento
    var livSfondo = doc.layers[0]; livSfondo.name = "Testi";
    var livGraf = doc.layers.add({ name: "Barre" }); var livFondo = doc.layers.add({ name: "Sfondo" });
    livGraf.move(LocationOptions.AFTER, livSfondo); livFondo.move(LocationOptions.AT_END);

    function rett(liv, x, y, w, h, col, nome) { var r = sp.rectangles.add(liv, { geometricBounds: [y, x, y + h, x + w], fillColor: col, strokeWeight: 0, strokeColor: doc.swatches.itemByName("None") }); r.name = nome; return r; }
    rett(livFondo, 0, 0, 3240, 1440, CARTA, "fondo carta");
    rett(livGraf, 199, 0, 24, 1440, VIOLA, "barra viola");
    rett(livGraf, 40, 997, 133, 23, LIME, "barra lime (tratto sinistro)");
    rett(livGraf, 249, 997, 2991, 23, LIME, "barra lime");

    // testo con prima linea di base a quota fissa
    function testo(s, font, size, x1, x2, baseline, righe, leading, all, tracking, nome) {
      var tf = sp.textFrames.add(livSfondo, { geometricBounds: [baseline - size, x1, baseline - size + leading * (righe - 1) + size * 1.4, x2], contents: s });
      tf.name = nome;
      var tp = tf.textFramePreferences; tp.firstBaselineOffset = FirstBaseline.FIXED_HEIGHT; tp.minimumFirstBaselineOffset = size; tp.insetSpacing = [0, 0, 0, 0];
      var t = tf.texts[0]; t.appliedFont = font; t.pointSize = size; t.leading = leading; t.fillColor = INK; t.justification = all; t.tracking = tracking || 0;
      t.hyphenation = false;
      return tf;
    }
    var SX = Justification.LEFT_ALIGN, DX = Justification.RIGHT_ALIGN;
    // titolo (Bodoni 72 Bold)
    testo("Progetti\rdi chiese", B72B, 213, 258, 1080, 721, 2, 220, SX, 10, "titolo");
    // data e luogo (Sets Grotesk L)
    testo("18\u201319", GM, 110, 2300, 3173, 173, 1, 110, DX, 0, "data giorni");
    testo("marzo 2027", GT, 85, 2300, 3173, 267, 1, 85, DX, 0, "data mese");
    testo("Politecnico di Milano", GM, 50, 2300, 3173, 879, 1, 50, DX, 0, "luogo");
    testo("Aula De Donato", GT, 67, 2300, 3173, 939, 1, 67, DX, 0, "aula");
    // sottotitolo, una parola per pagina (Bodoni 72 Book)
    testo("Architetture", B72R, 78, 262, 1000, 1245, 1, 78, SX, 0, "Architetture");
    testo("Testimonianze", B72R, 78, 1344, 2100, 1245, 1, 78, SX, 0, "Testimonianze");
    testo("Prospettive", B72R, 78, 2428, 3200, 1245, 1, 78, SX, 0, "Prospettive");
    // testo di presentazione (pagina 2), giustificato con sillabazione italiana
    var par = "Il convegno internazionale e le giornate di studio propongono una riflessione sull\u2019architettura contemporanea delle chiese e dei complessi parrocchiali, ponendo al centro l\u2019opera costruita. Le testimonianze dei progettisti e i contributi interdisciplinari costituiscono il nucleo di un\u2019iniziativa volta ad alimentare il dibattito sul progetto e sulla realizzazione dei luoghi di culto, quali espressioni primarie di un\u2019architettura del tempo, dell\u2019ascolto e della comunit\u00E0.";
    var tp2 = testo(par, GR, 29, 1251, 1995, 330, 9, 44, Justification.LEFT_JUSTIFIED, 0, "presentazione");
    var t2 = tp2.texts[0]; t2.hyphenation = true;
    try { t2.appliedLanguage = app.languagesWithVendors.itemByName("Italian"); } catch (e1) { try { t2.appliedLanguage = "Italiano"; } catch (e2) { log.push("lingua italiana non impostata"); } }
    tp2.geometricBounds = [330 - 29, 1251, 330 - 29 + 44 * 12, 1995];
    if (tp2.overflows) log.push("ATTENZIONE: testo presentazione in eccesso");

    var file = new File(cartella + "/PDC_post_instagram_opzione2.indd");
    doc.save(file);
    log.push("SALVATO: " + file.fsName);
    scriviLog();
    return "ok";
  } catch (err) { log.push("ERRORE: " + err + " riga " + err.line); scriviLog(); return "errore"; }
})();
