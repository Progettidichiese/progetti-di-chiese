# Progetti di chiese — sito del convegno

Convegno internazionale «Progetti di chiese. Architetture Testimonianze Prospettive»,
Politecnico di Milano, 18–19 marzo 2027, Aula “Osvaldo De Donato”.
A cura di Francesca Daprà, Emilio Faroldi, Maria Pilar Vettori.
Il sito lavora in coppia con una pagina Instagram.
Dal 15/12/2026 NIENTE più svelamento settimanale dei relatori: elenco semplice (nome + affiliazione dello studio).
Chi lavora al sito: comunica in italiano, gli utenti non sono sviluppatori.

## Come funziona
- SITO BILINGUE (dal 15/12/2026): italiano nella radice, inglese in `en/` (stesse pagine). Selettore "ITA / ENG" nel menu
  (al posto dell'icona Instagram; su telefono in alto a destra accanto al titolo) che porta alla stessa pagina nell'altra lingua.
  Testi inglesi del convegno: `data/sito.en.json` (solo le chiavi che cambiano, unite sopra sito.json). Testi fissi dell'interfaccia:
  dizionario `EN` in build.py, funzione `t()`. Titolo inglese voluto dagli organizzatori: "Designing Churches" (NON traduzione letterale);
  sottotitolo "Architectures Experiences Perspectives". Traduzione fatta a mano, non automatica: OGNI modifica ai testi italiani
  va riportata anche in sito.en.json (altrimenti in inglese resta il testo vecchio o quello italiano).
- Testata (menu) sempre in alto mentre si scorre (position: sticky); su telefono il menu è una riga sola che scorre di lato.
- `build.py` (Python, solo libreria standard) genera il sito statico in `_site/` da `data/sito.json` e `src/`.
- Relatori: `data/sito.json` → `relatori` [{nome, affiliazione}], resi come elenco come i comitati (niente foto né pagine personali).
  Lista vuota → "L’elenco dei relatori sarà pubblicato prossimamente."
  Fonte: Word "2027_CONVEGNO_Progetti_di_chiese_programma" (DRAFT 03.12). Macrocategoria unica "Relatori" (29 nomi: dal 21/12/2026 anche Isabella Nova e Andrea Campioli, Politecnico di Milano; dal 22/12/2026 anche Francesca Daprà, Politecnico di Milano, su richiesta), in ordine
  alfabetico per cognome: relatori delle tre sessioni + moderatori (Longhi, Donaire García de Mora, Fusari, Faroldi) + tavola rotonda
  (Boeri, Bordoni, Bressan, Bricolo, Leto, Ruffini). Esclusi saluti istituzionali (Daprà inizialmente esclusa perché solo "introduce", aggiunta il 22/12/2026).
  Affiliazioni MOSTRATE di nuovo dal 15/12/2026 pomeriggio (`mostra_affiliazioni: true`; in inglese i tre temi tradotti in sito.en.json → relatori). Prima erano nascoste: `mostra_affiliazioni: false` (restano salvate nel campo `affiliazione` per i relatori delle sessioni;
  per Dall’Asta, Introini, Martin c'è il tema dell'intervento; Felipe Assadi Arquitectos verificato).
  Impaginazione (21/12/2026): ogni nome su UNA riga (anche Jesús Donaire García de Mora) e caselle tutte alte uguali (riga dell'affiliazione sempre presente, anche vuota); su computer 3 colonne (con 4 il nome lungo non ci stava), nomi 24 px; su telefono 22,7 px (1 pt in meno); il carattere cala ancora solo se la casella è troppo stretta (unità cqi).
  Affiliazioni aggiornate 21/12/2026: Boeri e Faroldi "Politecnico di Milano", Donaire "Universidad Politécnica de Madrid" (da logo UPM fornito), Introini "Fotografo", Dall’Asta "Galleria San Fedele" (senza "Milano", richiesta 21/12). Affiliazioni lunghe: su computer una riga (carattere min(15px, 3.7cqi)), su telefono possono andare su due righe.
  Animazione: su computer il nome si ingrandisce al passaggio del mouse; su telefono (≤700 px) effetto "ruota" tipo sveglia iPhone
  (nome al centro dello schermo più grande, gli altri ruotati e sfumati); disattivati con riduci movimento.
  Sul telefono una fascia malva (`.fascia-ruota`, position: sticky al centro dello schermo, alta come una riga = 72 px, per far stare nome + affiliazione) resta ferma
  dietro i nomi che le scorrono sopra; all'inizio e alla fine dell'elenco accompagna il primo/ultimo nome. Prospettiva per singolo nome
  (perspective() nel transform), non sul contenitore, per non sfalsare i nomi rispetto alla fascia.
  La ruota è in CSS con `animation-timeline: view()` (fluida, fuori dal thread principale; Chrome/Android, Safari 26+);
  lo script in fondo alla home fa da riserva solo se il browser non la supporta (posizioni misurate una volta, niente letture di layout allo scorrimento).
- Testi fissi del convegno (titolo, date, organizzatori con bio, luogo e indicazioni, contatti, Instagram): `data/sito.json`.
  Foto degli organizzatori (non riservate): `src/pubblici/organizzatori/<file>` + campo `foto` (quadrate 900 px). Ruolo di tutti e tre: "Politecnico di Milano, Dipartimento ABC" (EN "ABC Department"; in sito.en.json le liste di oggetti della stessa lunghezza si uniscono voce per voce). Inserite 15/12/2026: Faroldi, Vettori, Daprà (sfondo originale, solo in bianco e nero). Mostrate sempre in bianco e nero (filtro CSS grayscale, i file restano originali).
  Biografie (dal Word "progetti_di_chiese_BIO_EF-MPV-FD", 21/12/2026) in `organizzatori[].bio`, testo invariato; inglese tradotto in
  sito.en.json. TESTI A BANDIERA SENZA SILLABAZIONE dal 21/12/2026 (retromarcia sul giustificato): bio, presentazione, declaratoria allineati a sinistra; la funzione `sillabato` di build.py resta ma è spenta (`SILLABA = False`). Nella scheda: chiuse a 5 righe + pulsante "Leggi tutto"/"Chiudi" (BIO_JS in build.py); senza JavaScript restano intere.
- Comitato scientifico (21/12/2026) con affiliazioni sotto i nomi, stesso aspetto dei relatori ma senza ruota (classe `nomi-aff`): una voce può essere "Nome" (affiliazione presa dal relatore con lo stesso nome, anche in inglese) oppure {nome, affiliazione} (Battaglia, Daprà, e Vettori solo qui: Politecnico di Milano; tra i relatori Vettori resta EFA studio di architettura). Comitato organizzativo con affiliazioni anche lui: tutti e tre Politecnico di Milano. Sara Martin: "Università di Parma".
- ORDINE ALFABETICO SEMPRE (richiesta 21/12/2026): relatori e comitati sono ordinati per cognome da build.py (`in_ordine`, `chiave_cognome`), qualunque sia l'ordine in sito.json; cognomi composti nel dizionario `COGNOMI` (Donaire García de Mora, Vicens y Hualde, Matos Gameiro, Valero Ramos): aggiungere lì i nuovi. NON riordinare `relatori` in sito.json: in sito.en.json le traduzioni si uniscono per posizione. Nuovi relatori: aggiungerli IN FONDO in sito.json e aggiungere un {} in fondo anche in sito.en.json (le due liste devono avere la stessa lunghezza, altrimenti la versione inglese si rompe).
- Ordine della home: apertura · presentazione (testo + Declaratoria) · Organizzatori (responsabili scientifici con foto, poi Comitato scientifico e Comitato organizzativo come elenchi di soli nomi) · Relatori (nome + affiliazione) · Programma · Come arrivare · Contatti (`#contatti`, voce di menu "Contatti" al posto di "Info") · piede.
- Piede sottile: a sinistra il titolo, a destra "Politecnico di Milano · 18–19 marzo 2027" (niente contatti né aula).
- Niente logo del Politecnico nell'intestazione (decisione degli organizzatori).
- Programma: `data/sito.json` → `programma` (giorni con voci {ora, testo, tipo: voce|sessione|pausa} + nota). Orari scritti all'italiana (14.30, 15.45–18.30).
- Testi di presentazione e declaratoria a bandiera (allineati a sinistra), senza sillabazione (dal 21/12/2026).
- Pagina separata `declaratoria/` (testo in `data/sito.json` → `declaratoria`, un elemento per paragrafo, *asterischi* = corsivo), raggiunta dal riquadro malva "Declaratoria →" sotto "Il convegno".
- Pagina separata `iscrizione/` (voce di menu "Iscrizione" evidenziata), con frase sotto il titolo (`iscrizione.introduzione`: partecipazione libera fino a esaurimento posti, registrazione consigliata): architetti con crediti (portale Ordine), pubblico esterno (sito Polimi, sezione convegni), studenti senza iscrizione.
  Link e numero di crediti in `data/sito.json` → `iscrizione`; finché sono vuoti i pulsanti mostrano "link in arrivo".
  Dal 15/12/2026 le opzioni sono SPENTE: `iscrizione.aperta: false` mostra solo `avviso_chiusa`
  ("Il portale di iscrizione sarà disponibile prossimamente."). Per riaccenderle basta `aperta: true` (il codice delle tre schede è intatto).
- Mappa OpenStreetMap incorporata e mostrata subito (nessun cookie di profilazione, a differenza di Google Maps, che richiederebbe il consenso);
  i pulsanti "Indicazioni stradali" e "Apri in Google Maps" aprono Google Maps in un'altra scheda.
  Luogo verificato: Aula De Donato = Campus Leonardo, Edificio 3, piano terra, Piazza Leonardo da Vinci 32.
  Coordinate esatte dell aula (45.4776016, 9.2275393) e link Google Maps fornito dagli organizzatori in `data/sito.json` → `luogo`.
- Anteprima dei link condivisi (Open Graph): `src/pubblici/condivisione-sito-2.jpg` (italiano) e `condivisione-sito-2-en.jpg` (inglese), 1200×630, con la grafica del sito (barra viola, barra lime, titolo Bodoni 72, data a destra, progettidichiese.it).
  Rifatte il 21/12/2026 con i caratteri VERI: il testo è disegnato in Illustrator sul PC dell'utente (Sets Grotesk L attivo da Adobe Fonts + Bodoni 72) con lo script `strumenti/immagini-illustrator.jsx` (File → Script → Altro script; esporta PNG a 2400 px nella sua cartella + log dei caratteri usati). Data e "Politecnico di Milano" in Sets Grotesk L Medium come la locandina.
  Nel sandbox Sets Grotesk NON c'è (kit Adobe bloccato): mai disegnare testi in Sets Grotesk qui con Inter spacciandolo per l'originale; o script Illustrator, o dirlo chiaramente.
  Nome del file NUOVO a ogni rifacimento: WhatsApp/Facebook tengono in memoria l'immagine per indirizzo.
  Post Instagram di lancio (opzione 2, 21/12/2026): file InDesign `PDC_post_instagram_opzione2.indd` nei Download dell'utente, 3 pagine 1080×1440 px (formato 3:4 della griglia Instagram) affiancate in un'unica spread, creato con `strumenti/post-instagram-indesign.jsx` (messo in `%APPDATA%\Adobe\InDesign\Version 22.0\it_IT\Scripts\Scripts Panel` e lanciato dal pannello Script; in InDesign 'Altro script' non esiste e BridgeTalk da Illustrator non ha funzionato). Caratteri: Bodoni 72 Bold/Book, Sets Grotesk L Medium/Thin/Regular. Livelli Testi / Barre / Sfondo, campioni 'PDC …'.
  Script ExtendScript: scrivere i caratteri non ASCII come \uXXXX (Illustrator legge il file come Latin-1).
  Gli URL assoluti usano `url_sito` in `data/sito.json`: AGGIORNARLO al lancio con il dominio.
- Icona: `src/pubblici/favicon.svg` (croce viola/lime) + favicon.ico, favicon-32.png, apple-touch-icon.png.
- Stile: `src/style.css`. File statici extra (favicon, logo): `src/pubblici/` (copiati nella radice del sito).
- Pubblicazione: `.github/workflows/pubblica.yml` → GitHub Pages, a ogni push su `main` (niente più pubblicazione giornaliera). Si può lanciare a mano da Actions → "Run workflow" (o `gh workflow run pubblica.yml`).
  GitHub Pages attivo (Source: GitHub Actions) dal 19/11/2026; prima tutte le pubblicazioni fallivano.
  DOPO OGNI PUSH controllare l'esito con `gh run list --limit 1` / `gh run watch <id>` prima di dire che il sito è aggiornato.
- Copia da aprire sul computer (con font Adobe): `LOCALE=1 python3 build.py`, poi zip di `_site/`.

## Lancio (21/12/2026)
- SITO LANCIATO su https://progettidichiese.it (dominio comprato su Aruba, intestato a Francesca Daprà, rinnovo automatico, scadenza 21/12/2027).
  `in_costruzione: false` (indicizzabile da Google), `url_sito: https://progettidichiese.it`, file `src/pubblici/CNAME`.
  DNS su Aruba: 4 record A @ → 185.199.108.153 / .109 / .110 / .111.153, CNAME www → progettidichiese.github.io (record mx, TXT, ftp, localhost, _domainconnect lasciati).
  GitHub Impostazioni → Pagine → Dominio personalizzato = progettidichiese.it (verifica DNS riuscita 21/12; "Applica HTTPS" attivo dal 21/12).
  Il vecchio indirizzo progettidichiese.github.io/progetti-di-chiese rimanda al dominio.
  Google: build.py genera `sitemap.xml` (tutte le pagine IT/EN) e lo indica in robots.txt. Per accelerare l'indicizzazione: Google Search Console (proprietà dominio, verifica con record TXT su Aruba) → invia sitemap / richiedi indicizzazione.
  (Prima del lancio `in_costruzione: true` aggiungeva noindex e un robots.txt che bloccava i motori di ricerca.)
- Statistiche visite: GoatCounter (senza cookie, niente banner). Codice in `data/sito.json` → `goatcounter` (es. "progettidichiese" → pannello progettidichiese.goatcounter.com); vuoto = spento. Funzione `goatcounter()` in build.py, mai nell'anteprima/copia locale. Account creato il 22/12/2026 con progettidichiese@polimi.it, codice "progettidichiese", ATTIVO.
- Anteprima privata per gli organizzatori: artifact claude.ai "Progetti di chiese — anteprima privata del sito",
  generato con `ANTEPRIMA=1 python3 build.py` (link espliciti a index.html) e ripubblicato a ogni modifica.

## Storico
- Galassia animata dei relatori (canvas, solo computer): aggiunta e tolta il 15/12, rimessa più ricca e tolta di nuovo il 16/12/2026.
  Il codice resta in `src/pubblici/galassia.js` e la funzione `galassia_html()` in build.py: per riaccenderla basta richiamarla
  sotto `elenco_relatori(...)` nella home (stelle, inclinazione col mouse, volo al centro con affiliazione).
- Fino al 15/12/2026 il sito svelava un relatore a settimana (pagine personali, dati cifrati con coppia di chiavi,
  pubblicazione giornaliera). Tutto rimosso su richiesta. Il secret GitHub `CHIAVE_PRIVATA_DATI` non serve più.

## Grafica (dal save the date)
- Colori: carta #FCFBF8, inchiostro #111111, viola #7B2560, lime #B2CC2A, malva #D3B6C9 (sottolineature).
- Segno: croce formata da barra verticale viola e barra orizzontale lime. Nella home la croce si scompone scorrendo (viola verso l alto, lime verso sinistra) e si ricompone tornando su; disattivata con prefers-reduced-motion.
  Fatta in CSS (`animation-timeline: scroll(root)`, range 0–70svh) dove supportato; lo script nella home fa da riserva (altezza misurata una volta).
- Apertura: data come nella nuova locandina (InDesign "20261214_PDC_LOCANDINA_CARTIGLIO_CG", verificata il 15/12/2026):
  "18–19" Sets Grotesk L Medium (500) sopra, "marzo 2027" Thin (100) più piccolo (27/35), niente fascia malva.
  Sotto solo "Politecnico di Milano" in Medium, maiuscole/minuscole normali (l aula compare in Come arrivare).
  ATTENZIONE: il kit Adobe ha Sets Grotesk solo 100/400/700; finché non si aggiunge il Medium il browser mostra il Regular.
  Altri stili della locandina: nomi relatori Regular, titoli del programma Medium maiuscolo, studi Thin, "18 marzo" Bold.
- Al passaggio del mouse foto e testi delle schede, link e pulsanti si ingrandiscono leggermente (solo dispositivi con mouse, mai con riduci movimento).
- Comparsa morbida allo scorrimento (dissolvenza + leggero sollevamento, a cascata) per schede degli organizzatori, elenchi, giornate del programma e titoli di sezione; classe "anima" aggiunta in <head> per evitare lampeggi.
- style.css è richiamato con ?v=<hash> perché GitHub Pages fa tenere ai browser copie vecchie per circa 10 minuti (non in ANTEPRIMA).
- Font ufficiali dal kit Adobe Fonts (Web Project "progetti di chiese", ID `hst8san`, costante ADOBE_KIT in build.py),
  nomi CSS verificati leggendo https://use.typekit.net/hst8san.css il 19/11/2026:
  `itc-bodoni-seventytwo-pro` 400/700: titoli, date, nomi (ovunque `--serif`/`--titolo`).
  `sets-grotesk-l` 100/400/700 (solo normale, niente corsivo): TUTTO il resto (`--geo` testi e `--grot` menu/etichette), dal 15/12/2026,
  al posto di ITC Avant Garde e Neue Haas Grotesk (ancora nel kit ma non usati, come libre-bodoni e bodoni-std).
  Spaziatura Bodoni (15/12/2026): niente letter-spacing negativi; blocco in fondo a style.css allarga lettere (+0.012em,
  titoli di sezione +0.02em, titolo d'apertura +0.01em) e spazi tra parole, perché il Bodoni 72 Bold faceva toccare le lettere.
  Titolo "Progetti di chiese": confermato da InDesign Bodoni 72 Bold, 87/92 pt → line-height 1.08 (1.12 su telefono)
  con Bodoni 72; nell'anteprima (font sostitutivo, ascendenti più alti) 1.2 per non far toccare g e h.
  Fallback: sostituti OFL ospitati in src/pubblici/fonts (Bodoni Moda; Inter Tight per Sets Grotesk; Questrial non più usato), usati anche nell'anteprima su Claude
  (lì use.typekit.net è bloccato). Il kit funziona solo finché l'abbonamento Creative Cloud del proprietario è attivo.
  MAI caricare file di font commerciali nel repository (è pubblico): i file desktop forniti (Bodoni 72, Bodoni MT, Minion Pro,
  Neue Haas da fonnts.com) non hanno licenza web.

## Da fare
- Programma completo (ora solo di massima) (`data/sito.json`). Contatti inseriti il 15/12/2026: progettidichiese@polimi.it, instagram.com/progettidichiese, nella sezione Contatti (busta a linee disegnata da noi + glyph UFFICIALE Instagram dal kit Meta in `src/icone/instagram-glyph-ufficiale.svg`, senza cerchi). Linee guida Meta: il glyph non va ridisegnato né deformato, solo ricolorato in tinta piena. Glyph viola anche nel menu. Testi dei contatti in Sets Grotesk Regular 17–22 px (icone 26 px), senza sottolineatura malva al passaggio del mouse (richiesta 15/12).
