# RADIO//NEON

Una radio di internet per la scrivania del Mac e per i telefoni Android, in stile futurista al neon.
Suona solo **radio gratuite** (98 tra psychill, chill-out, ambient, psytrance, dark psy, progressive, techno, drum and bass…),
con un equalizzatore alla Winamp e **33 scene animate** che si muovono a tempo di musica.

![Le scene al neon](foto/scene-neon.jpg)

## Cosa fa

- **98 radio gratuite**, verificate una per una: ricerca, generi, preferiti, titolo del brano in onda.
- **Equalizzatore a 10 bande** più preamplificatore, 16 impostazioni pronte e la curva vera calcolata dai filtri.
- **33 visual con una storia in 7 atti**, disegnati dal vivo dal codice come fa un VJ: geometria sacra, druidi, miti e
  creature, dèi antichi (Ganesh, Shiva, Babilonia), Mesoamerica (Maya, Aztechi, quetzal), mondo marino, mistica, psichedelia.
  La modalità **▶ VIDEO** le fa scorrere da sola, cambiando scena sul battito.
- **12 temi di colore**: sei solo neon e sei neon con colori naturali.
- **Pannello sulla scrivania**: una barretta a tendina che comanda la radio, in primo piano o sulla scrivania.
- **I tuoi video** (MP4, MOV, WebM) come scene, con effetti che respirano con i bassi.

![Maya, Aztechi e quetzal](foto/scene-mesoamerica.jpg)

## Sul telefono

<img src="foto/telefono.png" width="260" align="right" alt="Radio Neon sul telefono">

La stessa radio è anche un'app Android (`telefono/`): la pagina del Mac dentro una WebView, servita da un piccolo servitore
Java interno. Tre schede (Radio, Visual, Equalizzatore), musica a schermo spento, comandi nell'avviso, sullo schermo bloccato e
con i tasti delle cuffie. Le scene e le radio nuove arrivano da sole: l'app scarica solo aggiornamenti con la firma giusta.

<br clear="right">

## Com'è fatta

| Parte | File |
|---|---|
| App del Mac (Swift): finestra, servitore locale su 127.0.0.1, pannello sulla scrivania | `main.swift`, `reticolo.swift`, `costruisci.py` |
| Interfaccia, equalizzatore, elenco delle radio | `radio.html`, `pannello.html` |
| Motore dei visual e scene | `visual/` (`motore.js`, `scultura.js`, `statue.js` in WebGL2, una famiglia di scene per file) |
| Elenco delle radio gratuite e verifica | `stazioni/` |
| App Android (Java, senza librerie) | `telefono/` |
| Prove automatiche | `prove/` |

Costruire l'app del Mac: `python3 costruisci.py` (serve macOS con gli strumenti di Swift).
Costruire l'app Android: `python3 telefono/costruisci_telefono.py` (JDK 17 e Android SDK; la chiave di firma si crea al primo giro).

## Da sapere

- Le radio sono di terzi e gratuite: possono chiudere o cambiare indirizzo. L'elenco va rifatto ogni tanto con `stazioni/verifica.py`.
  Alcune (per esempio SomaFM, 1.FM) vivono di donazioni o vendono un abbonamento facoltativo: la radio non lo propone e non lo usa.
- Le scene sono disegnate dal codice in tempo reale, non sono filmati. Le leggende sono raccontate per immagini, non come testo storico.
