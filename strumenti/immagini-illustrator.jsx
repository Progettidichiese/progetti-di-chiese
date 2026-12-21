// Script per Adobe Illustrator: disegna con i caratteri veri (Sets Grotesk L + ITC Bodoni 72)
// il testo della GIF di lancio e le due immagini di anteprima del link, ed esporta i PNG nella cartella dello script.
#target illustrator
(function () {
  var cartella = new File($.fileName).parent;
  var log = [];
  app.coordinateSystem = CoordinateSystem.ARTBOARDCOORDINATESYSTEM;
  function rgb(h) { var c = new RGBColor(); c.red = parseInt(h.substr(1,2),16); c.green = parseInt(h.substr(3,2),16); c.blue = parseInt(h.substr(5,2),16); return c; }
  var CARTA = rgb("#FCFBF8"), INK = rgb("#111111"), VIOLA = rgb("#7B2560"), LIME = rgb("#B2CC2A");
  function trova(fam, stile) {
    var cand = null;
    for (var i = 0; i < app.textFonts.length; i++) {
      var f = app.textFonts[i], fa = f.family.toLowerCase(), st = f.style.toLowerCase();
      if (fa.indexOf(fam) >= 0 && st == stile) { if (!cand || fa.length < cand.family.length) cand = f; }
    }
    return cand;
  }
  var B72 = trova("bodoni seventytwo", "bold") || trova("bodoni 72", "bold");
  var GR = trova("sets grotesk", "regular"), GT = trova("sets grotesk", "thin"), GB = trova("sets grotesk", "bold"), GM = trova("sets grotesk", "medium");
  // elenco dei caratteri "sets" e "bodoni" trovati, per controllo
  for (var k = 0; k < app.textFonts.length; k++) { var n = app.textFonts[k].family.toLowerCase(); if (n.indexOf("sets") >= 0 || n.indexOf("bodoni") >= 0) log.push(app.textFonts[k].name + " | " + app.textFonts[k].family + " | " + app.textFonts[k].style); }
  log.push("USATI: " + (B72 ? B72.name : "MANCA BODONI") + " / " + (GR ? GR.name : "MANCA SETS REGULAR") + " / " + (GT ? GT.name : "MANCA SETS THIN") + " / " + (GB ? GB.name : "MANCA SETS BOLD"));
  function scriviLog() { var f = new File(cartella + "/progetti-di-chiese-immagini-log.txt"); f.encoding = "UTF-8"; f.open("w"); f.write(log.join("\n")); f.close(); }
  if (!B72 || !GR || !GT || !GB || !GM) { scriviLog(); alert("Caratteri mancanti: vedi progetti-di-chiese-immagini-log.txt"); return; }

  function scritta(doc, s, font, size, x, yTop, colore, trackingEm, destra, spazio) {
    var tf = doc.textFrames.add(); tf.contents = s;
    var a = tf.textRange.characterAttributes; a.textFont = font; a.size = size; a.fillColor = colore; a.tracking = trackingEm || 0;
    if (spazio) { for (var i = 0; i < tf.textRange.characters.length; i++) { var ch = tf.textRange.characters[i]; if (ch.contents == " ") ch.characterAttributes.tracking = spazio; } }
    var vb = tf.visibleBounds; // [sx, alto, dx, basso], y negativa verso il basso
    tf.translate(x - (destra ? vb[2] : vb[0]), -yTop - vb[1]);
    return tf;
  }
  function rett(doc, x, y, w, h, colore) { var r = doc.pathItems.rectangle(-y, x, w, h); r.stroked = false; r.filled = true; r.fillColor = colore; return r; }
  function esporta(doc, nome) {
    var o = new ExportOptionsPNG24(); o.transparency = true; o.artBoardClipping = true; o.antiAliasing = true; o.horizontalScale = 200; o.verticalScale = 200;
    doc.exportFile(new File(cartella + "/" + nome), ExportType.PNG24, o); log.push("ESPORTATO: " + nome);
    doc.close(SaveOptions.DONOTSAVECHANGES);
  }
  // 1) testo della GIF (trasparente, 1200x600 -> esportato al doppio)
  var g = app.documents.add(DocumentColorSpace.RGB, 1200, 600);
  scritta(g, "CONVEGNO INTERNAZIONALE \u00B7 GIORNATE DI STUDIO", GB, 15, 160, 54, INK, 90);
  scritta(g, "Progetti", B72, 118, 160, 128, INK, 10);
  scritta(g, "di chiese", B72, 118, 160, 258, INK, 10, false, 60);
  scritta(g, "18\u201319", GM, 60, 1104, 44, INK, 0, true);
  scritta(g, "marzo 2027", GT, 44, 1104, 110, INK, 0, true);
  scritta(g, "Politecnico di Milano", GM, 19, 1104, 162, INK, 0, true);
  scritta(g, "Architetture Testimonianze Prospettive", B72, 34, 160, 492, INK, 15, false, 180);
  scritta(g, "Il sito \u00E8 online \u00B7 progettidichiese.it", GR, 23, 160, 550, VIOLA, 0);
  esporta(g, "testo-gif-lancio.png");
  // 2-3) anteprime del link 1200x630
  function anteprima(nome, tipo, t1, t2, mese, sotto) {
    var d = app.documents.add(DocumentColorSpace.RGB, 1200, 630);
    rett(d, 0, 0, 1200, 630, CARTA); rett(d, 96, 0, 16, 630, VIOLA); rett(d, 0, 478, 1104, 16, LIME);
    scritta(d, tipo, GB, 15, 160, 58, INK, 90);
    scritta(d, "18\u201319", GM, 64, 1104, 54, INK, 0, true);
    scritta(d, mese, GT, 44, 1104, 124, INK, 0, true);
    scritta(d, "Politecnico di Milano", GM, 19, 1104, 178, INK, 0, true);
    scritta(d, t1, B72, 128, 156, 160, INK, 10);
    scritta(d, t2, B72, 128, 156, 300, INK, 10, false, 60);
    scritta(d, sotto, B72, 38, 160, 530, INK, 15, false, 180);
    scritta(d, "progettidichiese.it", GR, 19, 1104, 553, VIOLA, 0, true);
    esporta(d, nome);
  }
  anteprima("condivisione-sito-it-adobe.png", "CONVEGNO INTERNAZIONALE \u00B7 GIORNATE DI STUDIO", "Progetti", "di chiese", "marzo 2027", "Architetture Testimonianze Prospettive");
  anteprima("condivisione-sito-en-adobe.png", "INTERNATIONAL CONFERENCE \u00B7 STUDY DAYS", "Designing", "Churches", "March 2027", "Architectures Experiences Perspectives");
  scriviLog();
})();
