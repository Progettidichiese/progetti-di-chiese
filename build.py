#!/usr/bin/env python3
"""Genera il sito statico in _site/ a partire da data/sito.json e src/.
Anteprima su Claude: ANTEPRIMA=1 python3 build.py · copia da aprire sul computer: LOCALE=1 python3 build.py
"""
import html
import json
import re
import os
import shutil
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).parent
# versione del foglio di stile: cambia a ogni modifica, così i browser non usano una copia vecchia
import hashlib
# kit Adobe Fonts (Web Project "progetti di chiese"): font ufficiali sul sito pubblicato
ADOBE_KIT = "hst8san"
VERSIONE_CSS = hashlib.sha1((Path(__file__).parent / "src" / "style.css").read_bytes()).hexdigest()[:8]
OUT = ROOT / "_site"

e = lambda s: html.escape(str(s or ""), quote=True)
# ANTEPRIMA=1: link espliciti a index.html, per l'anteprima privata su claude.ai
IDX = "index.html" if (os.environ.get("ANTEPRIMA") or os.environ.get("LOCALE")) else ""
# ANTEPRIMA: anteprima su Claude (niente Adobe Fonts, bloccato lì). LOCALE: copia da aprire sul computer, con Adobe Fonts
SENZA_ADOBE = bool(os.environ.get("ANTEPRIMA"))


# Lingua della pagina in costruzione: "it" (radice del sito) o "en" (cartella en/)
LINGUA = "it"
LP = ""  # prefisso delle pagine nella lingua corrente ("" oppure "en/")

# Testi fissi dell'interfaccia in inglese (i testi del convegno sono in data/sito.en.json)
EN = {
    "Principale": "Main",
    "Organizzatori": "Organisers",
    "Relatori": "Speakers",
    "Programma": "Programme",
    "Come arrivare": "Getting there",
    "Contatti": "Contacts",
    "Iscrizione": "Registration",
    "Lingua": "Language",
    "Torna al sito": "Back to the website",
    "Declaratoria": "Statement",
    "Declaratoria del convegno": "Conference statement",
    "Iscrizione al convegno": "Register for the conference",
    "Come iscriversi al convegno": "How to register for the conference",
    "Presentazione": "Introduction",
    "Il convegno": "The conference",
    "Responsabili scientifici": "Scientific directors",
    "Comitato scientifico": "Scientific committee",
    "Comitato organizzativo": "Organising committee",
    "Scopri i relatori": "Meet the speakers",
    "In metropolitana": "By metro",
    "Indicazioni stradali": "Directions",
    "Apri in Google Maps": "Open in Google Maps",
    "Mappa": "Map",
    "Ritratto di": "Portrait of",
    "Leggi tutto": "Read more",
    "Chiudi": "Close",
    "[Foto]": "[Photo]",
    "[Ruolo, dipartimento]": "[Role, department]",
    "[Biografia breve, 4–6 righe.]": "[Short biography, 4–6 lines.]",
    "L’elenco dei relatori sarà pubblicato prossimamente.": "The list of speakers will be published soon.",
    "[Il programma delle due giornate sarà pubblicato qui.]": "[The programme of the two days will be published here.]",
    "[I contatti saranno pubblicati qui.]": "[Contact details will be published here.]",
    "link in arrivo": "link coming soon",
    "Architetti": "Architects",
    "Con crediti formativi": "With CPD credits",
    "Gli architetti che desiderano ottenere i crediti formativi professionali devono iscriversi tramite la piattaforma dell’Ordine degli Architetti. Crediti riconosciuti:":
        "Architects wishing to obtain professional CPD credits must register through the platform of the Order of Architects. Credits awarded:",
    "[numero di crediti formativi da specificare]": "[number of CPD credits to be confirmed]",
    "Iscriviti sul portale dell’Ordine": "Register on the Order’s portal",
    "Pubblico": "Public",
    "Partecipanti esterni": "External participants",
    "Chi partecipa senza richiedere crediti formativi si iscrive dalla sezione convegni del sito del Politecnico di Milano.":
        "Participants not seeking CPD credits should register via the conferences section of the Politecnico di Milano website.",
    "Iscriviti sul sito del Politecnico": "Register on the Politecnico website",
    "Studenti": "Students",
    "Nessuna iscrizione": "No registration",
    "Per gli studenti non è necessario iscriversi: basta presentarsi in aula.": "Students do not need to register: simply come to the lecture hall on the day.",
}


def t(testo):
    """Testo dell'interfaccia nella lingua della pagina."""
    return EN.get(testo, testo) if LINGUA == "en" else testo


def breve(t, n=155):
    """Accorcia un testo per le anteprime senza spezzare le parole."""
    t = " ".join(str(t).split())
    return t if len(t) <= n else t[:n].rsplit(" ", 1)[0].rstrip(",;:") + "…"


def selettore_lingua(base, percorso):
    """ITA / ENG: porta alla stessa pagina nell'altra lingua."""
    voci = []
    for codice, sigla, nome, pref in (("it", "ITA", "Italiano", ""), ("en", "ENG", "English", "en/")):
        if codice == LINGUA:
            voci.append(f'<span class="lingua-attiva" aria-current="true" title="{nome}">{sigla}</span>')
        else:
            voci.append(f'<a href="{base}{pref}{percorso}{IDX}" hreflang="{codice}" lang="{codice}" title="{nome}">{sigla}</a>')
    return f'<span class="lingue" role="group" aria-label="{t("Lingua")}">{voci[0]}<span class="lingue-sep" aria-hidden="true">/</span>{voci[1]}</span>'


def goatcounter(sito):
    """Statistiche delle visite con GoatCounter (senza cookie). Attivo solo sul sito pubblicato e se in sito.json c'è il codice."""
    codice = (sito.get("goatcounter") or "").strip()
    if not codice or IDX or sito.get("in_costruzione"):
        return ""
    return f'<script data-goatcounter="https://{e(codice)}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'


def testa(sito, titolo, base, descrizione="", percorso="", immagine=""):
    return f"""<!doctype html>
<html lang="{LINGUA}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titolo)}</title>
<meta name="description" content="{e(descrizione or sito['sottotitolo'])}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{e(sito['titolo'])}">
<meta property="og:locale" content="{"en_GB" if LINGUA == "en" else "it_IT"}">
<link rel="alternate" hreflang="it" href="{e(sito.get('url_sito', '').rstrip('/'))}/{e(percorso)}">
<link rel="alternate" hreflang="en" href="{e(sito.get('url_sito', '').rstrip('/'))}/en/{e(percorso)}">
<meta property="og:title" content="{e(titolo)}">
<meta property="og:description" content="{e(descrizione or sito['sottotitolo'])}">
<meta property="og:url" content="{e(sito.get('url_sito', '').rstrip('/'))}/{LP}{e(percorso)}">
<meta property="og:image" content="{e(sito.get('url_sito', '').rstrip('/'))}/{e(immagine or ('condivisione-sito-2-en.jpg' if LINGUA == 'en' else 'condivisione-sito-2.jpg'))}">
{'' if immagine else '<meta property="og:image:width" content="1200">' + chr(10) + '<meta property="og:image:height" content="630">'}
<meta property="og:image:alt" content="{e(sito['titolo'])} — {e(sito['sottotitolo'])}, {e(sito['date'])}, {e(sito['sede'])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FCFBF8">
<link rel="icon" href="{base}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{base}favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{base}apple-touch-icon.png">
{'<meta name="robots" content="noindex, nofollow">' if sito.get('in_costruzione') else ''}
{"" if SENZA_ADOBE else '<link rel="preconnect" href="https://use.typekit.net" crossorigin>' + chr(10) + '<link rel="stylesheet" href="https://use.typekit.net/' + ADOBE_KIT + '.css">'}
<link rel="stylesheet" href="{base}style.css{"" if IDX else "?v=" + VERSIONE_CSS}">
{'<style>.apertura h1{line-height:1.2}</style>' if SENZA_ADOBE else ''}
{goatcounter(sito)}
<script>if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("anima");</script>
</head>
<body>
<header class="testata">
<div class="wrap">
<a class="marchio" href="{base}{LP}{IDX}"><span class="serif">{e(sito['titolo'])}</span></a>
<nav class="menu" aria-label="{t('Principale')}">
<a href="{base}{LP}{IDX}#organizzatori">{t('Organizzatori')}</a>
<a href="{base}{LP}{IDX}#relatori">{t('Relatori')}</a>
<a href="{base}{LP}{IDX}#programma">{t('Programma')}</a>
<a href="{base}{LP}{IDX}#come-arrivare">{t('Come arrivare')}</a>
<a href="{base}{LP}{IDX}#contatti">{t('Contatti')}</a>
<a class="menu-iscrizione" href="{base}{LP}iscrizione/{IDX}">{t('Iscrizione')}</a>
{selettore_lingua(base, percorso)}
</nav>
</div>
</header>
<main>
"""


ANIMA_JS = """<script>
/* Comparsa morbida degli elementi allo scorrimento */
(function () {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var el = document.querySelectorAll(".griglia > li, .organizzatori > li, .progetti-griglia > li, .sezione-testa, .nomi, .iscrizioni > li, .giorno, .contatti > li");
  if (!el.length) return;
  if (!document.documentElement.classList.contains("anima")) return;
  var io = new IntersectionObserver(function (voci) {
    var n = 0;
    voci.forEach(function (v) {
      if (!v.isIntersecting) return;
      v.target.style.transitionDelay = (n++ * 90) + "ms";
      v.target.classList.add("visibile");
      io.unobserve(v.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  el.forEach(function (x) { io.observe(x); });
})();
</script>"""


# Icone: busta a linee disegnata per il sito; per Instagram il glyph ufficiale dal kit Meta
ICONA_MAIL = ('<svg class="icona" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5.5" width="18" height="13" rx="1.5"/>'
              '<path d="M3.6 6.4 12 12.8l8.4-6.4"/></svg>')
def _glifo_instagram():
    """Glyph ufficiale di Instagram (kit Meta, src/icone/instagram-glyph-ufficiale.svg), non modificato: solo colore pieno = currentColor."""
    svg = (ROOT / "src" / "icone" / "instagram-glyph-ufficiale.svg").read_text(encoding="utf-8")
    vb = re.search(r'viewBox="([^"]+)"', svg).group(1)
    percorsi = "".join(re.findall(r"<path[^>]*/>", svg))
    return f'<svg class="icona glifo" viewBox="{vb}" fill="currentColor" aria-hidden="true" focusable="false">{percorsi}</svg>'


ICONA_IG = _glifo_instagram()


# Biografie degli organizzatori: chiuse a poche righe con "Leggi tutto" (senza JavaScript restano intere)
BIO_JS = """<script>
document.querySelectorAll(".bio-organizzatore").forEach(function (p) {
  var b = p.nextElementSibling;
  if (!b || !b.classList.contains("leggi-tutto")) return;
  p.classList.add("chiusa");
  if (p.scrollHeight <= p.clientHeight + 2) { p.classList.remove("chiusa"); return; }
  b.hidden = false;
  b.addEventListener("click", function () {
    var aperta = p.classList.toggle("chiusa") === false;
    b.setAttribute("aria-expanded", aperta);
    b.textContent = aperta ? b.dataset.chiudi : b.dataset.apri;
  });
});
</script>"""


def piede(sito):
    return f"""</main>
<footer class="piede">
<div class="wrap">
<span class="serif">{e(sito['titolo'])}</span>
<span class="geo">{e(sito['sede'])} · {e(sito['date'])}</span>
</div>
</footer>
{ANIMA_JS}
{BIO_JS}
</body>
</html>
"""


def scheda_organizzatore(o, base):
    foto = (f'<img src="{base}organizzatori/{e(o["foto"])}" alt="{t('Ritratto di')} {e(o["nome"])}" loading="lazy">' if o.get("foto")
            else f'<div class="segnaposto"><span class="etichetta segnaposto-testo">{t("[Foto]")}</span></div>')
    return f"""<li class="organizzatore">
<div class="ritratto">{foto}</div>
<div class="filo"></div>
<div class="organizzatore-testo">
<span class="etichetta">{e(o.get('ruolo')) or t('[Ruolo, dipartimento]')}</span>
<h3 class="serif">{e(o['nome'])}</h3>
<p class="geo bio-organizzatore">{sillabato(e(o.get('bio'))) or t('[Biografia breve, 4–6 righe.]')}</p>
{f'<button type="button" class="leggi-tutto" aria-expanded="false" data-apri="{t("Leggi tutto")}" data-chiudi="{t("Chiudi")}" hidden>{t("Leggi tutto")}</button>' if o.get('bio') else ''}
</div>
</li>"""


# Cognomi composti: per l'ordine alfabetico conta la prima parola del cognome (le altre persone: ultima parola del nome)
COGNOMI = {"Jesús Donaire García de Mora": "Donaire García de Mora", "Ignacio Vicens y Hualde": "Vicens y Hualde",
           "Pedro Matos Gameiro": "Matos Gameiro", "Elisa Valero Ramos": "Valero Ramos"}


def chiave_cognome(nome):
    """Chiave per l'ordine alfabetico per cognome (senza accenti, maiuscole, apostrofi)."""
    import unicodedata
    nome = nome or ""
    cognome = COGNOMI.get(nome) or nome.split()[-1] if nome.split() else ""
    def pulito(x):
        x = unicodedata.normalize("NFKD", x)
        return "".join(c for c in x if c.isalnum() or c == " ").lower()
    return (pulito(cognome), pulito(nome))


def in_ordine(voci):
    """Elenco di nomi ("Nome" o {nome, ...}) in ordine alfabetico per cognome."""
    return sorted(voci, key=lambda v: chiave_cognome(v if isinstance(v, str) else v.get("nome")))


def elenco_relatori(relatori, con_affiliazione=True):
    relatori = in_ordine(relatori)
    if not relatori:
        return f'<p class="in-arrivo">{t("L’elenco dei relatori sarà pubblicato prossimamente.")}</p>'
    voci = "".join(
        f'<li><span class="nome">{e(r.get("nome"))}</span>'
        + ((f'<span class="affiliazione">{e(r.get("affiliazione") or "")}&nbsp;</span>') if con_affiliazione else "")
        + "</li>" for r in relatori)
    # su telefono una fascia malva resta ferma al centro dello schermo e i nomi le scorrono sopra (vedi style.css)
    return f'<div class="ruota-contenitore"><div class="fascia-ruota" aria-hidden="true"></div><ul class="nomi con-affiliazione">{voci}</ul></div>'


def galassia_html(relatori, con_affiliazione, base):
    """Galassia animata dei relatori: solo computer (nascosta su telefono e tablet), decorativa."""
    if not relatori:
        return ""
    dati = json.dumps([{"n": r["nome"], "a": (r.get("affiliazione") or "") if con_affiliazione else ""} for r in relatori],
                      ensure_ascii=False)
    return (f'<div class="galassia-contenitore" aria-hidden="true">'
            f'<canvas class="galassia" data-relatori="{e(dati)}"></canvas></div>'
            f'<script src="{base}galassia.js" defer></script>')


def elenco_nomi(titolo, nomi, affiliazioni=None):
    """Elenco di nomi (comitati). Una voce può essere "Nome" oppure {nome, affiliazione}.
    Se `affiliazioni` (nome -> affiliazione, presa dai relatori) è dato, ogni nome mostra anche l'affiliazione:
    quella scritta nella voce, altrimenti quella del relatore con lo stesso nome."""
    if not nomi:
        return ""
    nomi = in_ordine(nomi)
    if affiliazioni is None:
        voci = "".join(f"<li>{e(n if isinstance(n, str) else n.get('nome'))}</li>" for n in nomi)
        return f"""<div class="comitato">
<div class="sezione-testa"><h2>{e(titolo)}</h2></div>
<ul class="nomi">{voci}</ul>
</div>"""
    voci = ""
    for n in nomi:
        nome = n if isinstance(n, str) else n.get("nome")
        aff = (None if isinstance(n, str) else n.get("affiliazione")) or affiliazioni.get(nome) or ""
        voci += f'<li><span class="nome">{e(nome)}</span><span class="affiliazione">{e(aff)}&nbsp;</span></li>'
    return f"""<div class="comitato">
<div class="sezione-testa"><h2>{e(titolo)}</h2></div>
<ul class="nomi nomi-aff">{voci}</ul>
</div>"""


def pulsante(url, testo):
    if url:
        return f'<a class="pulsante" href="{e(url)}">{e(testo)} ↗</a>'
    return f'<span class="pulsante disattivo" aria-disabled="true">{e(testo)} · {t("link in arrivo")}</span>'


# Sillabazione italiana: inserisce trattini "morbidi" (invisibili finché la parola non va a capo) nelle parole lunghe,
# così i testi giustificati vanno a capo bene in tutti i browser (alcuni non sillabano l'italiano da soli).
import re as _re
_VOC = "aeiouàèéìíòóùúAEIOUÀÈÉÌÍÒÓÙÚ"
_ATTACCO = ("bl", "br", "cl", "cr", "dr", "fl", "fr", "gl", "gr", "pl", "pr", "tr", "vr", "ch", "gh", "gn", "sc", "qu")


def _sillaba(p):
    if len(p) < 7 or not p.isalpha():
        return p
    l = p.lower(); tagli = []; i = 0; n = len(l)
    while i < n and l[i] not in _VOC: i += 1
    while i < n:
        while i < n and l[i] in _VOC: i += 1          # gruppo di vocali (dittonghi: non si divide)
        j = i
        while j < n and l[j] not in _VOC: j += 1      # gruppo di consonanti
        if j >= n: break
        cons = l[i:j]
        if len(cons) == 1: t = i
        elif cons[0] == "s" or cons[-2:] in _ATTACCO and (len(cons) == 2 or cons[-3:-2] == "s"):
            t = i if (cons[0] == "s" or len(cons) == 2) else j - 2
            if cons[0] == "s" and len(cons) >= 2 and cons[0] == cons[1]: t = i + 1
        elif len(cons) >= 2 and cons[0] == cons[1]: t = i + 1          # doppie: tet-to
        elif len(cons) == 2: t = i + 1                                   # par-co
        else: t = j - 2 if cons[-2:] in _ATTACCO else j - 1             # con-tra / sem-pre
        if 2 <= t <= n - 3: tagli.append(t)
        i = j
    for t in reversed(tagli): p = p[:t] + "\u00ad" + p[t:]
    return p


# Testi a bandiera senza sillabazione dal 21/12/2026: per tornare al giustificato con sillabazione rimettere True
# (e text-align: justify; hyphens: auto in style.css)
SILLABA = False


def sillabato(testo):
    """Testo già pronto per l'HTML → con trattini morbidi (solo per l'italiano)."""
    if not SILLABA or LINGUA != "it": return testo
    return _re.sub(r"[A-Za-zÀ-ÿ]+", lambda m: _sillaba(m.group(0)), testo)


def corsivo(t):
    """Testo con *corsivo* (es. titoli di opere) → HTML sicuro."""
    parti = e(t).split("*")
    return "".join(f"<em>{x}</em>" if i % 2 else x for i, x in enumerate(parti))


def pagina_declaratoria(sito):
    base = "../../" if LINGUA == "en" else "../"
    paragrafi = "\n".join(f"<p>{sillabato(corsivo(t))}</p>" for t in sito.get("declaratoria", []))
    return testa(sito, f"{t('Declaratoria')} — {sito['titolo']}", base, f"{t('Declaratoria del convegno')} {sito['titolo']}, {sito['date']}.", "declaratoria/") + f"""
<div class="wrap sezione">
<a class="indietro" href="{base}{LP}{IDX}">← {t('Torna al sito')}</a>
<header class="pagina-testa">
<p class="etichetta">{e(sito['titolo'])} · {e(sito['date'])}</p>
<h1>{t('Declaratoria')}</h1>
<div class="barra-o-pagina" aria-hidden="true"></div>
</header>
<div class="testo-lungo">
{paragrafi}
</div>
<a class="pulsante secondario" href="{base}{LP}iscrizione/{IDX}">{t('Iscrizione al convegno')}</a>
</div>
""" + piede(sito)


def pagina_iscrizione(sito):
    base = "../../" if LINGUA == "en" else "../"
    i = sito.get("iscrizione", {})
    crediti = i.get("architetti_crediti") or t("[numero di crediti formativi da specificare]")
    # Opzioni di iscrizione: spente finché "aperta" è false in data/sito.json (restano pronte per quando si riapre)
    if i.get("aperta", True):
        opzioni = f"""<ul class="iscrizioni">
<li class="iscrizione">
<span class="etichetta">{t('Architetti')}</span>
<h2 class="serif">{t('Con crediti formativi')}</h2>
<p class="geo">{t("Gli architetti che desiderano ottenere i crediti formativi professionali devono iscriversi tramite la piattaforma dell’Ordine degli Architetti. Crediti riconosciuti:")} {e(crediti)}.</p>
{pulsante(i.get("architetti_url"), t("Iscriviti sul portale dell’Ordine"))}
</li>
<li class="iscrizione">
<span class="etichetta">{t('Pubblico')}</span>
<h2 class="serif">{t('Partecipanti esterni')}</h2>
<p class="geo">{t("Chi partecipa senza richiedere crediti formativi si iscrive dalla sezione convegni del sito del Politecnico di Milano.")}</p>
{pulsante(i.get("privati_url"), t("Iscriviti sul sito del Politecnico"))}
</li>
<li class="iscrizione studenti">
<span class="etichetta">{t('Studenti')}</span>
<h2 class="serif">{t('Nessuna iscrizione')}</h2>
<p class="geo">{t("Per gli studenti non è necessario iscriversi: basta presentarsi in aula.")}</p>
<a class="pulsante secondario" href="{base}{LP}{IDX}#come-arrivare">{t("Come arrivare")}</a>
</li>
</ul>"""
    else:
        opzioni = f'<p class="iscrizione-chiusa">{e(i.get("avviso_chiusa") or "Il portale di iscrizione sarà disponibile prossimamente.")}</p>'
    return testa(sito, f"{t('Iscrizione')} — {sito['titolo']}", base, f"{t('Come iscriversi al convegno')} {sito['titolo']}, {sito['date']}.", "iscrizione/") + f"""
<div class="wrap sezione">
<a class="indietro" href="{base}{LP}{IDX}">← {t('Torna al sito')}</a>
<header class="pagina-testa">
<p class="etichetta">{e(sito['titolo'])} · {e(sito['date'])}</p>
<h1>{t('Iscrizione')}</h1>
{f'<p class="iscrizione-intro">{e(i["introduzione"])}</p>' if i.get("introduzione") else ""}
<div class="barra-o-pagina" aria-hidden="true"></div>
</header>
{opzioni}
</div>
""" + piede(sito)


def contatti_html(sito):
    voci = []
    if sito.get("email"):
        voci.append(f'<li><span class="etichetta">Email</span><a class="contatto" href="mailto:{e(sito["email"])}">{ICONA_MAIL}<span>{e(sito["email"]).replace("@", "<wbr>@")}</span></a></li>')
    if sito.get("instagram_url"):
        voci.append(f'<li><span class="etichetta">Instagram</span><a class="contatto" href="{e(sito["instagram_url"])}" target="_blank" rel="noopener">{ICONA_IG}<span>{e(sito.get("instagram_nome") or "Instagram")}</span></a></li>')
    if not voci:
        return f'<p class="in-arrivo">{t("[I contatti saranno pubblicati qui.]")}</p>'
    return f'<ul class="contatti">{"".join(voci)}</ul>'


def data_apertura(date):
    """Data come nella locandina: giorni in Sets Grotesk Medium, mese e anno in Thin, su due righe."""
    giorni, _, resto = date.partition(" ")
    return f'<span class="data-giorni">{e(giorni)}</span> <span class="data-mese">{e(resto)}</span>'


def programma_html(prog):
    if not prog:
        return f'<p class="in-arrivo">{t("[Il programma delle due giornate sarà pubblicato qui.]")}</p>'
    giorni = []
    for g in prog.get("giorni", []):
        voci = "".join(
            f'<li class="voce-{e(v.get("tipo", "voce"))}"><span class="ora">{e(v["ora"])}</span><span class="cosa">{e(v["testo"])}</span></li>'
            for v in g.get("voci", []))
        giorni.append(f"""<div class="giorno">
<h3><span class="etichetta">{e(g['giorno'])}</span><span class="serif">{e(g['data'])}</span></h3>
<ol class="scaletta">{voci}</ol>
</div>""")
    nota = f'<p class="programma-nota">{e(prog["nota"])}</p>' if prog.get("nota") else ""
    return f'<div class="programma">{"".join(giorni)}</div>{nota}'


def home(sito):
    base = "../" if LINGUA == "en" else "./"
    organizzatori = "\n".join(scheda_organizzatore(o, base) for o in sito.get("organizzatori", []))
    luogo = sito.get("luogo", {})
    coord = f'{luogo.get("lat")},{luogo.get("lng")}'
    # mappa OpenStreetMap mostrata subito (niente cookie né profilazione, a differenza di Google Maps)
    la, lo = float(luogo.get("lat", 0)), float(luogo.get("lng", 0))
    osm_url = (f"https://www.openstreetmap.org/export/embed.html?bbox={lo-0.0045:.6f}%2C{la-0.0022:.6f}%2C{lo+0.0045:.6f}%2C{la+0.0022:.6f}"
               f"&amp;layer=mapnik&amp;marker={la:.6f}%2C{lo:.6f}")
    url_mappa = luogo.get("maps_url") or f"https://www.google.com/maps/search/?api=1&query={coord}"
    return testa(sito, f"{sito['titolo']} — {sito['sottotitolo']}", base, breve(sito["presentazione"])) + f"""
<section class="apertura" aria-label="{t('Presentazione')}">
<div class="barra-v" aria-hidden="true"></div>
<div class="apertura-corpo">
<p class="occhiello">{'<span class="sep" aria-hidden="true"> · </span>'.join(f'<span>{e(t)}</span>' for t in sito['tipo'])}</p>
<p class="data-grande">{data_apertura(sito['date'])}</p>
<p class="luogo"><strong>{e(sito['sede'])}</strong></p>
<h1>{"<br>".join(e(r) for r in sito.get("titolo_righe", ["Progetti", "di chiese"]))}</h1>
<div class="barra-o" aria-hidden="true"></div>
<p class="sottotitolo">{e(sito['sottotitolo'])}</p>
<a class="scorri" href="{base}{LP}{IDX}#relatori">{t('Scopri i relatori')} <span aria-hidden="true">↓</span></a>
</div>
</section>
<section class="wrap presentazione" aria-label="{t('Il convegno')}">
<div class="presentazione-testo">
<h2 class="etichetta">{t('Il convegno')}</h2>
<p>{sillabato(e(sito['presentazione']))}</p>
{f'<a class="link-declaratoria" href="{base}{LP}declaratoria/{IDX}">{t('Declaratoria')} <span aria-hidden="true">→</span></a>' if sito.get('declaratoria') else ''}
</div>
</section>
<section class="wrap sezione" id="organizzatori">
<div class="sezione-testa"><h2>{t('Organizzatori')}</h2><p>{t('Responsabili scientifici')}</p></div>
<ul class="organizzatori">
{organizzatori}
</ul>
{elenco_nomi(t("Comitato scientifico"), sito.get("comitato_scientifico", []), {r["nome"]: r.get("affiliazione") or "" for r in sito.get("relatori", [])})}
{elenco_nomi(t("Comitato organizzativo"), sito.get("comitato_organizzativo", []), {})}
</section>
<section class="wrap sezione" id="relatori">
<div class="sezione-testa"><h2>{t('Relatori')}</h2></div>
{elenco_relatori(sito.get("relatori", []), sito.get("mostra_affiliazioni", True))}
</section>
<section class="wrap sezione" id="programma">
<div class="sezione-testa"><h2>{t('Programma')}</h2></div>
{programma_html(sito.get("programma"))}
</section>
<section class="wrap sezione" id="come-arrivare">
<div class="sezione-testa"><h2>{t('Come arrivare')}</h2><p>{e(sito['date'])}</p></div>
<div class="arrivo">
<div class="arrivo-testo">
<p class="arrivo-aula serif">{e(sito['aula'])}</p>
<p class="arrivo-dove"><strong>{e(sito['sede'])}</strong><br>{e(luogo.get('campus'))} · {e(luogo.get('edificio'))}<br>{e(luogo.get('indirizzo'))}</p>
<div class="arrivo-mezzi">
<span class="etichetta">{t('In metropolitana')}</span>
<p>{e(luogo.get('metro'))}</p>
</div>
<div class="collegamenti">
<a href="https://www.google.com/maps/dir/?api=1&amp;destination={coord}">{t('Indicazioni stradali')} ↗</a>
<a href="{e(url_mappa)}">{t('Apri in Google Maps')} ↗</a>
</div>
</div>
<div class="mappa">
<iframe src="{osm_url}" title="{t('Mappa')}: {e(sito['aula'])}, {e(sito['sede'])}, {e(luogo.get('indirizzo'))}" loading="lazy"></iframe>
<a class="mappa-crediti" href="https://www.openstreetmap.org/?mlat={luogo.get('lat')}&amp;mlon={luogo.get('lng')}#map=18/{luogo.get('lat')}/{luogo.get('lng')}">© OpenStreetMap</a>
</div>
</div>
</section>
<section class="wrap sezione" id="contatti">
<div class="sezione-testa"><h2>{t('Contatti')}</h2></div>
{contatti_html(sito)}
</section>
<script>
/* Relatori su telefono: il nome al centro dello schermo si ingrandisce, gli altri ruotano come una ruota.
   Le posizioni si misurano una volta sola (e al ridimensionamento): durante lo scorrimento solo calcoli, niente letture di layout. */
(function () {{
  var lista = document.querySelector(".nomi.con-affiliazione");
  if (!lista) return;
  if (window.CSS && CSS.supports && CSS.supports("animation-timeline: view()")) return; /* lo fa già il CSS */
  var mq = window.matchMedia("(max-width: 700px)"), rm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var voci = Array.prototype.slice.call(lista.children), centri = [], attivo = false, att = false, vh = 0;
  function yAssoluta(el) {{ var y = 0; while (el) {{ y += el.offsetTop; el = el.offsetParent; }} return y; }}
  function misura() {{
    attivo = mq.matches && !rm.matches;
    lista.classList.toggle("ruota", attivo);
    if (!attivo) {{ voci.forEach(function (v) {{ v.style.transform = ""; v.style.opacity = ""; }}); return; }}
    vh = window.innerHeight;
    centri = voci.map(function (v) {{ return yAssoluta(v) + v.offsetHeight / 2; }});
    chiedi();
  }}
  function aggiorna() {{
    att = false;
    if (!attivo) return;
    var meta = vh / 2, centro = window.scrollY + meta;
    for (var k = 0; k < voci.length; k++) {{
      var d = (centri[k] - centro) / meta;
      if (d > 1.3 || d < -1.3) {{ if (voci[k]._fuori) continue; voci[k]._fuori = true; d = d > 0 ? 1 : -1; }}
      else voci[k]._fuori = false;
      d = Math.max(-1, Math.min(1, d));
      var a = Math.abs(d), vicino = Math.max(0, 1 - a / 0.3);
      var scala = 0.9 + 0.1 * (1 - a) + 0.16 * vicino * vicino;
      voci[k].style.transform = "perspective(700px) rotateX(" + (-d * 40).toFixed(1) + "deg) scale(" + scala.toFixed(3) + ")";
      voci[k].style.opacity = (1 - 0.6 * a * a).toFixed(2);
    }}
  }}
  function chiedi() {{ if (!att) {{ att = true; requestAnimationFrame(aggiorna); }} }}
  window.addEventListener("scroll", chiedi, {{ passive: true }});
  window.addEventListener("resize", misura);
  window.addEventListener("load", misura);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(misura);
  misura();
}})();
</script>
<script>
(function () {{
  var ap = document.querySelector(".apertura");
  if (!ap || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  /* dove il browser supporta le animazioni legate allo scorrimento, la croce la muove il CSS (più fluido) */
  if (window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()")) return;
  var v = ap.querySelector(".barra-v"), o = ap.querySelector(".barra-o"), att = false, h = ap.offsetHeight;
  function aggiorna() {{
    att = false;
    var p = Math.min(1, Math.max(0, window.scrollY / (h * 0.7)));
    var k = p * p * (3 - 2 * p);
    v.style.transform = "translate3d(0," + (-k * 100) + "%,0)";
    o.style.transform = "translate3d(" + (-k * 100) + "%,0,0)";
  }}
  window.addEventListener("scroll", function () {{ if (!att) {{ att = true; requestAnimationFrame(aggiorna); }} }}, {{ passive: true }});
  window.addEventListener("resize", function () {{ h = ap.offsetHeight; aggiorna(); }});
  aggiorna();
}})();
</script>
""" + piede(sito)


def unisci(base, sopra):
    """Testi inglesi (sito.en.json) sopra quelli italiani: ciò che manca resta com'è in sito.json."""
    if isinstance(base, dict) and isinstance(sopra, dict):
        r = dict(base)
        for k, v in sopra.items():
            if not k.startswith("_"):
                r[k] = unisci(base.get(k), v)
        return r
    if isinstance(base, list) and isinstance(sopra, list) and len(base) == len(sopra) \
            and all(isinstance(x, dict) for x in base + sopra):
        return [unisci(a, b) for a, b in zip(base, sopra)]   # es. organizzatori: si traduce solo il ruolo
    return sopra


def main():
    sito = json.loads((ROOT / "data" / "sito.json").read_text("utf-8"))
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    shutil.copy(ROOT / "src" / "style.css", OUT / "style.css")
    (OUT / ".nojekyll").write_text("")
    # sito in costruzione: niente motori di ricerca
    if sito.get("in_costruzione"):
        (OUT / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
    if (ROOT / "CNAME").exists():
        shutil.copy(ROOT / "CNAME", OUT / "CNAME")
    if (ROOT / "src" / "pubblici").exists():
        shutil.copytree(ROOT / "src" / "pubblici", OUT, dirs_exist_ok=True)
    global LINGUA, LP
    en = json.loads((ROOT / "data" / "sito.en.json").read_text("utf-8"))
    for LINGUA, dati in (("it", sito), ("en", unisci(sito, en))):
        LP = "en/" if LINGUA == "en" else ""
        cartella = OUT / LP if LP else OUT
        cartella.mkdir(exist_ok=True)
        (cartella / "index.html").write_text(home(dati), "utf-8")
        if dati.get("declaratoria"):
            (cartella / "declaratoria").mkdir()
            (cartella / "declaratoria" / "index.html").write_text(pagina_declaratoria(dati), "utf-8")
        (cartella / "iscrizione").mkdir()
        (cartella / "iscrizione" / "index.html").write_text(pagina_iscrizione(dati), "utf-8")
    if not sito.get("in_costruzione"):
        # sito lanciato: motori di ricerca ammessi + sitemap per Google (tutte le pagine, italiano e inglese)
        base_url = sito.get("url_sito", "").rstrip("/")
        pagine = sorted(str(f.parent.relative_to(OUT)).replace("\\", "/") for f in OUT.rglob("index.html"))
        url = [f"{base_url}/" + ("" if p == "." else p + "/") for p in pagine]
        (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                         + "".join(f"  <url><loc>{u}</loc></url>\n" for u in url) + "</urlset>\n")
        (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {base_url}/sitemap.xml\n")
    print(f"Sito generato: {len(sito.get('relatori', []))} relatori in elenco.")


if __name__ == "__main__":
    main()
