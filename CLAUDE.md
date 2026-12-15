# Progetti di chiese — sito del convegno

Convegno internazionale «Progetti di chiese. Architetture Testimonianze Prospettive»,
Politecnico di Milano, 18–19 marzo 2027, Aula “Osvaldo De Donato”.
A cura di Francesca Daprà, Emilio Faroldi, Maria Pilar Vettori.
Il sito lavora in coppia con una pagina Instagram.
Dal 15/12/2026 NIENTE più svelamento settimanale dei relatori: elenco semplice (nome + affiliazione dello studio).
Chi lavora al sito: comunica in italiano, gli utenti non sono sviluppatori.

## Come funziona
- `build.py` (Python, solo libreria standard) genera il sito statico in `_site/` da `data/sito.json` e `src/`.
- Relatori: `data/sito.json` → `relatori` [{nome, affiliazione}], resi come elenco come i comitati (niente foto né pagine personali).
  Lista vuota → "L’elenco dei relatori sarà pubblicato prossimamente."
  Fonte: Word "2027_CONVEGNO_Progetti_di_chiese_programma" (DRAFT 03.12). Macrocategoria unica "Relatori" (26 nomi), in ordine
  alfabetico per cognome: relatori delle tre sessioni + moderatori (Longhi, Donaire García de Mora, Fusari, Faroldi) + tavola rotonda
  (Boeri, Bordoni, Bressan, Bricolo, Leto, Ruffini). Esclusi saluti istituzionali e chi solo "introduce" (Daprà).
  Affiliazioni nascoste per ora: `mostra_affiliazioni: false` (restano salvate nel campo `affiliazione` per i relatori delle sessioni;
  per Dall’Asta, Introini, Martin c'è il tema dell'intervento; Felipe Assadi Arquitectos verificato).
  Animazione: su computer il nome si ingrandisce al passaggio del mouse; su telefono (≤700 px) effetto "ruota" tipo sveglia iPhone
  (nome al centro dello schermo più grande, gli altri ruotati e sfumati); disattivati con riduci movimento.
  Sul telefono una fascia malva (`.fascia-ruota`, position: sticky al centro dello schermo, alta come una riga = 56 px) resta ferma
  dietro i nomi che le scorrono sopra; all'inizio e alla fine dell'elenco accompagna il primo/ultimo nome. Prospettiva per singolo nome
  (perspective() nel transform), non sul contenitore, per non sfalsare i nomi rispetto alla fascia.
  La ruota è in CSS con `animation-timeline: view()` (fluida, fuori dal thread principale; Chrome/Android, Safari 26+);
  lo script in fondo alla home fa da riserva solo se il browser non la supporta (posizioni misurate una volta, niente letture di layout allo scorrimento).
- Galassia dei relatori sotto l'elenco (solo computer: ≥900 px e mouse; nascosta su telefono/tablet; decorativa, aria-hidden):
  canvas animato in `src/pubblici/galassia.js`. Nomi su 6 anelli inclinati (vista di tre quarti, vicino = in basso e più grande),
  icona di chiesa a linee al posto del pianeta, scia viola. A turno, in ordine alfabetico, un relatore va al centro (1,8 s),
  resta 2 s con fascia malva dietro il nome, torna in orbita (1,8 s). Al centro: edificio del Politecnico a linee + barra lime +
  "AULA DE DONATO" (gli organizzatori hanno chiesto l'Edificio 1; l'aula è in realtà nell'Edificio 3: segnalato).
  Si ferma fuori schermo e a scheda nascosta; con riduci movimento resta un fotogramma fisso.
- Testi fissi del convegno (titolo, date, organizzatori con bio, luogo e indicazioni, contatti, Instagram): `data/sito.json`.
  Foto degli organizzatori (non riservate): `src/pubblici/organizzatori/<file>` + campo `foto`.
- Ordine della home: apertura · presentazione (testo + Declaratoria) · Organizzatori (responsabili scientifici con foto, poi Comitato scientifico e Comitato organizzativo come elenchi di soli nomi) · Relatori (nome + affiliazione) · Programma · Come arrivare · piede.
- Niente logo del Politecnico nell'intestazione (decisione degli organizzatori).
- Programma: `data/sito.json` → `programma` (giorni con voci {ora, testo, tipo: voce|sessione|pausa} + nota). Orari scritti all'italiana (14.30, 15.45–18.30).
- Testi di presentazione e declaratoria giustificati con sillabazione; allineati a sinistra sotto i 600 px.
- Pagina separata `declaratoria/` (testo in `data/sito.json` → `declaratoria`, un elemento per paragrafo, *asterischi* = corsivo), raggiunta dal riquadro malva "Declaratoria →" sotto "Il convegno".
- Pagina separata `iscrizione/` (voce di menu "Iscrizione" evidenziata): architetti con crediti (portale Ordine), pubblico esterno (sito Polimi, sezione convegni), studenti senza iscrizione.
  Link e numero di crediti in `data/sito.json` → `iscrizione`; finché sono vuoti i pulsanti mostrano "link in arrivo".
- Mappa OpenStreetMap incorporata e mostrata subito (nessun cookie di profilazione, a differenza di Google Maps, che richiederebbe il consenso);
  i pulsanti "Indicazioni stradali" e "Apri in Google Maps" aprono Google Maps in un'altra scheda.
  Luogo verificato: Aula De Donato = Campus Leonardo, Edificio 3, piano terra, Piazza Leonardo da Vinci 32.
  Coordinate esatte dell aula (45.4776016, 9.2275393) e link Google Maps fornito dagli organizzatori in `data/sito.json` → `luogo`.
- Anteprima dei link condivisi (Open Graph): immagine `src/pubblici/condivisione.jpg` (1200×630, ritaglio della locandina);
  Gli URL assoluti usano `url_sito` in `data/sito.json`: AGGIORNARLO al lancio con il dominio.
- Icona: `src/pubblici/favicon.svg` (croce viola/lime) + favicon.ico, favicon-32.png, apple-touch-icon.png.
- Stile: `src/style.css`. File statici extra (favicon, logo): `src/pubblici/` (copiati nella radice del sito).
- Pubblicazione: `.github/workflows/pubblica.yml` → GitHub Pages, a ogni push su `main` (niente più pubblicazione giornaliera). Si può lanciare a mano da Actions → "Run workflow" (o `gh workflow run pubblica.yml`).
  GitHub Pages attivo (Source: GitHub Actions) dal 19/11/2026; prima tutte le pubblicazioni fallivano.
  DOPO OGNI PUSH controllare l'esito con `gh run list --limit 1` / `gh run watch <id>` prima di dire che il sito è aggiornato.
- Copia da aprire sul computer (con font Adobe): `LOCALE=1 python3 build.py`, poi zip di `_site/`.

## Fase di costruzione
- `data/sito.json` → `"in_costruzione": true` aggiunge noindex e un robots.txt che blocca i motori di ricerca.
  Al lancio: mettere `false` e collegare il dominio (CNAME). Il dominio NON va collegato prima del lancio.
- Anteprima privata per gli organizzatori: artifact claude.ai "Progetti di chiese — anteprima privata del sito",
  generato con `ANTEPRIMA=1 python3 build.py` (link espliciti a index.html) e ripubblicato a ogni modifica.

## Storico
- Fino al 15/12/2026 il sito svelava un relatore a settimana (pagine personali, dati cifrati con coppia di chiavi,
  pubblicazione giornaliera). Tutto rimosso su richiesta. Il secret GitHub `CHIAVE_PRIVATA_DATI` non serve più.

## Grafica (dal save the date)
- Colori: carta #FCFBF8, inchiostro #111111, viola #7B2560, lime #B2CC2A, malva #D3B6C9 (sottolineature).
- Segno: croce formata da barra verticale viola e barra orizzontale lime. Nella home la croce si scompone scorrendo (viola verso l alto, lime verso sinistra) e si ricompone tornando su; disattivata con prefers-reduced-motion.
  Fatta in CSS (`animation-timeline: scroll(root)`, range 0–70svh) dove supportato; lo script nella home fa da riserva (altezza misurata una volta).
- Apertura: sotto la data solo "Politecnico di Milano" in grassetto (l aula compare in Come arrivare).
- Al passaggio del mouse foto e testi delle schede, link e pulsanti si ingrandiscono leggermente (solo dispositivi con mouse, mai con riduci movimento).
- Comparsa morbida allo scorrimento (dissolvenza + leggero sollevamento, a cascata) per schede degli organizzatori, elenchi, giornate del programma e titoli di sezione; classe "anima" aggiunta in <head> per evitare lampeggi.
- style.css è richiamato con ?v=<hash> perché GitHub Pages fa tenere ai browser copie vecchie per circa 10 minuti (non in ANTEPRIMA).
- Font ufficiali dal kit Adobe Fonts (Web Project "progetti di chiese", ID `hst8san`, costante ADOBE_KIT in build.py),
  nomi CSS verificati leggendo https://use.typekit.net/hst8san.css il 19/11/2026:
  `itc-bodoni-seventytwo-pro` 400/700: titoli, date, nomi (ovunque `--serif`/`--titolo`).
  `sets-grotesk-l` 100/400/700 (solo normale, niente corsivo): TUTTO il resto (`--geo` testi e `--grot` menu/etichette), dal 15/12/2026,
  al posto di ITC Avant Garde e Neue Haas Grotesk (ancora nel kit ma non usati, come libre-bodoni e bodoni-std).
  Titolo "Progetti di chiese": confermato da InDesign Bodoni 72 Bold, 87/92 pt → line-height 1.08 (1.12 su telefono)
  con Bodoni 72; nell'anteprima (font sostitutivo, ascendenti più alti) 1.2 per non far toccare g e h.
  Fallback: sostituti OFL ospitati in src/pubblici/fonts (Bodoni Moda; Inter Tight per Sets Grotesk; Questrial non più usato), usati anche nell'anteprima su Claude
  (lì use.typekit.net è bloccato). Il kit funziona solo finché l'abbonamento Creative Cloud del proprietario è attivo.
  MAI caricare file di font commerciali nel repository (è pubblico): i file desktop forniti (Bodoni 72, Bodoni MT, Minion Pro,
  Neue Haas da fonnts.com) non hanno licenza web.

## Da fare
- Dominio proprio: file `CNAME` nella radice + DNS presso il registrar + aggiornare `url_sito`.
- Programma completo (ora solo di massima), email, account Instagram (`data/sito.json`).
