export interface RebelionArtworkWorld {
  accentHex: string;
  bgHex: string;
  bgSecondaryHex: string;
  highlightHex: string;
  glowHex: string;
  textMode: "light" | "dark";
  splitGradient?: string;
  ambientImageOpacity?: number;
  cameraOffset: [number, number, number];
  ready: boolean;
}

export interface ArtworkCrop {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface RebelionArtwork {
  id: string;
  title: string;
  category: string;
  year?: string;
  dimensions?: string;
  technique?: string;
  howMade?: string;
  meaning?: string;
  shortSummary?: string;
  description?: string;
  quote?: string;
  note?: string;
  materialsNote?: string;
  imageSrc: string;
  imageAlt: string;
  isOriginalPhoto: boolean;
  aspectRatio?: number;
  naturalWidth?: number;
  naturalHeight?: number;
  crop?: ArtworkCrop;
  clipPolygon?: [number, number][];
  world?: RebelionArtworkWorld;
}

export function getCroppedAspectRatio(
  artwork: Pick<RebelionArtwork, "aspectRatio" | "naturalWidth" | "naturalHeight" | "crop">,
): number {
  const baseRatio =
    artwork.aspectRatio ??
    (artwork.naturalWidth && artwork.naturalHeight
      ? artwork.naturalWidth / artwork.naturalHeight
      : 0.75);
  const crop = artwork.crop;
  if (!crop) return baseRatio;
  const visibleW = Math.max(0.05, 1 - crop.left - crop.right);
  const visibleH = Math.max(0.05, 1 - crop.top - crop.bottom);
  return (baseRatio * visibleW) / visibleH;
}

export const REBELION_LOGO_WHITE =
  "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798538532641-xu9j7ut0.png";
export const REBELION_LOGO_BLACK =
  "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798538532642-rmi9746z.png";

export function getArtworkDepthScale(artwork: Pick<RebelionArtwork, "dimensions">): number {
  if (!artwork.dimensions) return 0.024;
  const match = artwork.dimensions.match(/×\s*([\d.,]+)\s*cm/i);
  if (!match) return 0.024;
  const cm = parseFloat(match[1].replace(",", "."));
  if (!Number.isFinite(cm) || cm <= 0) return 0.024;
  return Math.min(0.056, Math.max(0.02, cm * 0.011));
}

export const REBELION_ARTWORKS: RebelionArtwork[] = [
  {
    id: "01",
    title: "Le origini",
    category: "REBELION 01",
    year: "2026",
    dimensions: "70 × 50 × 4 cm",
    technique:
      "Pittura acrilica su tela e assemblaggio in rilievo con telaio serigrafico originale utilizzato per le prime stampe REBELION su tessuto.",
    howMade: "",
    meaning:
      "Il telaio al centro dell'opera è quello realmente utilizzato nel 2012 per le prime sperimentazioni serigrafiche di REBELION. Un oggetto originale recuperato e trasformato in parte integrante del dipinto.",
    shortSummary:
      "Il primo telaio per stampare su tessuto: la traccia concreta del progetto di abbigliamento da cui nasce REBELION.",
    description:
      "Non tutto ciò che lasciamo indietro smette di appartenerci.Un vecchio telaio serigrafico incontra una nuova superficie pittorica. Ciò che un tempo serviva a riprodurre immagini diventa parte di un'opera unica, irripetibile.Il passato non viene cancellato, ma trasformato. Le tracce di un'altra vita creativa rimangono visibili, sospese tra ciò che è stato e ciò che potrebbe ancora diventare.Le origini racconta la possibilità di ricominciare senza rinnegare il proprio percorso.Perché a volte non serve inventare qualcosa di nuovo. Basta guardare diversamente ciò che abbiamo già vissuto.",
    materialsNote: "Supporto esatto e materiali della superficie da verificare.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821668-281mr3s4.jpg",
    imageAlt: "REBELION 01 — Le origini, opera originale con telaio serigrafico viola e simbolo bianco al centro su tela materica chiara",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1548,
    aspectRatio: 1179 / 1548,
    crop: { top: 0.022, right: 0.048, bottom: 0.039, left: 0.050 },
    world: {
      accentHex: "#4b2e6f",
      bgHex: "#eae4ef",
      bgSecondaryHex: "#d4c8e0",
      highlightHex: "#7b56a6",
      glowHex: "#f5f0f9",
      textMode: "dark",
      ambientImageOpacity: 0.22,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "02",
    title: "L’incompiuta",
    category: "REBELION 02",
    year: "2026",
    dimensions: "70 × 50 × 2,5 cm",
    technique:
      "Tecnica mista su tela, pittura materica, impronte, frammento di racla serigrafica del 2018 ed elementi luminosi al buio.",
    howMade: "",
    meaning:
      "La traccia scura nell'angolo superiore sinistro rappresenta una serratura. Sul bordo del quadro compare una frase che invita a non dimenticare dove abbiamo lasciato la chiave delle nostre idee. Il frammento giallo appartiene a una racla serigrafica originale del 2018.",
    shortSummary:
      "Una vecchia racla, una serratura e una chiave simbolica: i sogni custoditi nel tempo possono trovare una nuova forma.",
    description:
      "Non tutte le idee abbandonate sono davvero perdute.Su una superficie chiara, attraversata da impronte e segni irregolari, rimane un frammento di qualcosa che un tempo aveva un'altra funzione. Un piccolo oggetto giallo, conservato attraverso gli anni, diventa la traccia visibile di un progetto rimasto in sospeso.L'incompiuta racconta ciò che scegliamo di mettere da parte: sogni, intuizioni e possibilità che sembrano appartenere al passato, ma che continuano a esistere da qualche parte dentro di noi.Non tutto deve realizzarsi nel momento in cui nasce. Alcune idee hanno bisogno di tempo, altre aspettano soltanto di essere ritrovate.Perché chiudere qualcosa in un cassetto non significa necessariamente averlo dimenticato.",
    quote: "",
    note: "Elementi luminosi al buio",
    materialsNote: "Materiale luminoso e composizione delle paste da precisare.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821669-wth73030.jpg",
    imageAlt: "REBELION 02 — L'incompiuta, opera bianca con timbri ripetuti REBELION -02 e targa gialla 2018",
    isOriginalPhoto: true,
    naturalWidth: 1093,
    naturalHeight: 1454,
    aspectRatio: 1093 / 1454,
    crop: { top: 0.024, right: 0.044, bottom: 0.037, left: 0.050 },
    world: {
      accentHex: "#b88614",
      bgHex: "#f1ede2",
      bgSecondaryHex: "#e1d7bc",
      highlightHex: "#d6a92e",
      glowHex: "#f6eb9f",
      textMode: "dark",
      ambientImageOpacity: 0.24,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "03",
    title: "L’essenza",
    category: "REBELION 03",
    year: "2026",
    dimensions: "70 × 50 × 1,8 cm",
    technique:
      "Pittura acrilica su tela, con sovrapposizioni cromatiche, segni gestuali e impronte di colore realizzate direttamente con le dita.",
    howMade: "",
    meaning:
      "Il cerchio blu e i segni che lo circondano riprendono gli elementi del logo originale REBELION, legati alla natura. I piccoli punti arancioni e bianchi rappresentano le tre piume del simbolo e sono stati realizzati con le dita, lasciando un'impronta diretta sulla tela.",
    shortSummary:
      "I simboli originari di REBELION ritornano attraverso il colore e le impronte delle dita, come alle origini dell’idea.",
    description:
      "Cambiare non significa perdere ciò che siamo.Un cerchio blu, linee irregolari e piccoli segni di colore emergono da una superficie attraversata da gesti e sovrapposizioni.Sono frammenti di un simbolo nato molto tempo prima, ora separati dalla loro forma originaria e liberi di occupare nuovi spazi.Ciò che un tempo era un disegno preciso diventa un insieme di tracce spontanee. La geometria lascia spazio al gesto, la regola all'imperfezione.L'essenza esplora ciò che rimane di noi mentre cambiamo. Le forme possono trasformarsi, i percorsi prendere direzioni inattese, ma alcuni elementi continuano ad appartenerci.Forse l'identità non è una forma da conservare immutata, ma qualcosa che impariamo a riconoscere anche quando assume un aspetto diverso.",
    materialsNote:
      "Supporto confermato in generale come tela di cotone pronta, ma da verificare individualmente.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821666-8zgvzluh.jpg",
    imageAlt: "REBELION 03 — L'essenza, opera con cerchio blu centrale, tre punti arancioni e due linee rosse orizzontali",
    isOriginalPhoto: true,
    naturalWidth: 919,
    naturalHeight: 1184,
    aspectRatio: 919 / 1184,
    crop: { top: 0.039, right: 0.058, bottom: 0.048, left: 0.058 },
    world: {
      accentHex: "#1546a0",
      bgHex: "#e8ecf4",
      bgSecondaryHex: "#cdd8ec",
      highlightHex: "#d9661e",
      glowHex: "#c93b2e",
      textMode: "dark",
      ambientImageOpacity: 0.24,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "04",
    title: "Player",
    category: "REBELION 04",
    year: "2026",
    dimensions: "70 × 50 × 1,8 cm",
    technique:
      "Pittura acrilica su tela, con sovrapposizioni cromatiche, segni gestuali e scritte laterali. Opera realizzata insieme al fratello dell'artista.",
    howMade: "",
    meaning:
      "Il rosso e il blu sono i colori preferiti rispettivamente dell'artista e di suo fratello. La fascia bianca centrale richiama lo schermo diviso dei videogiochi multiplayer, mentre le scritte sui bordi rimandano ai due giocatori, al giorno, alla notte e alla cultura videoludica.",
    shortSummary:
      "Lo schermo diviso della PlayStation, i colori preferiti e le scritte dei player: il ricordo di due fratelli cresciuti giocando insieme.",
    description:
      "A volte bastavano due controller per sentirsi in un mondo tutto nostro.Due colori, due spazi, due giocatori. Una linea chiara attraversa la tela, separando mondi diversi che continuano ad appartenere alla stessa immagine.Il rosso e il blu si incontrano senza mescolarsi completamente, come due identità che condividono un'esperienza pur conservando le proprie differenze.Player nasce dal ricordo di un tempo in cui bastava accendere una console per iniziare un'avventura. La competizione diventava complicità, le ore passavano senza accorgersene e lo schermo diviso era, in realtà, uno spazio condiviso.Oggi quei momenti sopravvivono nei colori, nei gesti e nelle tracce lasciate sulla superficie.Perché a volte non ricordiamo chi ha vinto una partita. Ricordiamo con chi l'abbiamo giocata.",
    materialsNote:
      "Attribuzione formale dei crediti e nome del fratello da concordare prima dell’uso pubblico.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821669-p2cwgvr2.jpg",
    imageAlt: "REBELION 04 — Player 1 / Player 2, opera divisa da una fascia bianca tra campo blu-viola superiore e rosso-nero inferiore",
    isOriginalPhoto: true,
    naturalWidth: 741,
    naturalHeight: 1002,
    aspectRatio: 741 / 1002,
    crop: { top: 0.042, right: 0.068, bottom: 0.045, left: 0.048 },
    world: {
      accentHex: "#df4842",
      bgHex: "#1c1324",
      bgSecondaryHex: "#2d1114",
      highlightHex: "#6f7de2",
      glowHex: "#f4f1ec",
      textMode: "light",
      splitGradient:
        "linear-gradient(180deg, rgba(28, 22, 68, 0.94) 0%, rgba(44, 31, 88, 0.88) 46%, rgba(242, 239, 233, 0.42) 50%, rgba(102, 16, 18, 0.88) 54%, rgba(20, 12, 14, 0.96) 100%)",
      ambientImageOpacity: 0.34,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "05",
    title: "Ancora umani",
    category: "REBELION 05",
    year: "2026",
    dimensions: "70 × 50 × 1,8 cm",
    technique:
      "Tecnica mista su tela, pittura acrilica materica, elementi metallici e pigmenti luminosi al buio. Opera realizzata insieme al fratello dell'artista.",
    description:
      "Abbiamo imparato a costruire un mondo sempre più veloce. Ma riusciamo ancora a stare al suo passo? Una grande X attraversa la superficie, imponendosi tra colori terrestri, segni irregolari e frammenti metallici. Una forma geometrica che, osservata diversamente, può diventare una figura umana con le braccia sollevate. La materia naturale incontra quella artificiale. Il gesto pittorico si confronta con superfici e materiali che richiamano il mondo tecnologico. Ancora umani esplora il confine sottile tra ciò che creiamo e ciò che finisce per condizionarci. Un progresso capace di offrirci possibilità straordinarie, ma anche di imporre ritmi ai quali non sempre riusciamo ad adattarci. Non è un rifiuto della tecnologia, né un invito a tornare indietro. È una domanda sul posto che scegliamo di occupare nel mondo che stiamo costruendo. Perché possiamo cambiare tutto ciò che ci circonda. Ma quanto siamo disposti a cambiare di noi stessi?",
    meaning: "La grande X bianca e nera può essere interpretata anche come una figura umana con le braccia sollevate. Alcuni elementi pittorici sono luminosi al buio, rivelando una seconda dimensione dell'opera quando cambia l'illuminazione.",
    shortSummary: "Natura, umanità e tecnologia.",
    note: "Elementi luminosi al buio",
    materialsNote:
      "Il tipo preciso di materiale luminoso è da verificare prima di utilizzare una denominazione tecnica come “fosforescente”.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821668-jxrksfp5.jpg",
    imageAlt: "REBELION 05 — Ancora umani, opera scura attraversata da una grande X diagonale bianca e nera",
    isOriginalPhoto: true,
    naturalWidth: 1099,
    naturalHeight: 1463,
    aspectRatio: 1099 / 1463,
    crop: { top: 0.040, right: 0.066, bottom: 0.034, left: 0.050 },
    world: {
      accentHex: "#6fe0d4",
      bgHex: "#111616",
      bgSecondaryHex: "#192626",
      highlightHex: "#d8f6f2",
      glowHex: "#2ca6a0",
      textMode: "light",
      ambientImageOpacity: 0.32,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "06",
    title: "Prima di diventare grandi",
    category: "REBELION 06",
    year: "2026",
    dimensions: "73 × 53 × 3,5 cm",
    technique:
      "Tecnica mista, pittura acrilica e collage di disegni originali realizzati con pennarelli su carta. Composizione incorniciata con interventi pittorici e scritte.",
    description:
      "Prima di imparare come dovrebbero essere le cose, siamo liberi di immaginarle. Colori, figure e piccoli segni si incontrano su una superficie che custodisce lo sguardo spontaneo dell'infanzia. Disegni nati senza la necessità di essere perfetti, di rispettare proporzioni o di trovare una spiegazione. Il gesto di un bambino incontra quello di un adulto. Due linguaggi differenti convivono senza cercare di correggersi, lasciando intatta la libertà di ciascuno. Prima di diventare grandi nasce dal desiderio di fermare qualcosa che il tempo inevitabilmente trasforma: il modo in cui osserviamo il mondo prima che aspettative, giudizi e responsabilità inizino a condizionarlo. Un frammento di infanzia conservato per essere ritrovato un giorno, quando quelle forme potrebbero apparire diverse agli occhi di chi le ha create. Perché crescere è inevitabile. Dimenticare come immaginavamo, forse, non dovrebbe esserlo.",
    meaning:
      "I disegni inseriti nella composizione sono originali, realizzati dal nipote dell'artista e conservati attraverso il collage. L'opera è stata pensata come un dono da ritrovare crescendo, per ricordare la libertà e la spontaneità della propria infanzia.",
    shortSummary: "Infanzia, ricordi e crescita.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125392-wua1ef7k.jpg",
    imageAlt: "REBELION 06 — Prima di diventare grandi, opera incorniciata in nero con passe-partout bianco, fondo viola materico, disegni infantili e scritta manoscritta",
    isOriginalPhoto: true,
    naturalWidth: 1123,
    naturalHeight: 1463,
    aspectRatio: 1123 / 1463,
    crop: { top: 0.040, right: 0.054, bottom: 0.030, left: 0.050 },
    world: {
      accentHex: "#d892c9",
      bgHex: "#261224",
      bgSecondaryHex: "#461b3e",
      highlightHex: "#f0dce9",
      glowHex: "#8c357a",
      textMode: "light",
      ambientImageOpacity: 0.34,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "07",
    title: "Senza confini",
    category: "REBELION 07",
    year: "2026",
    dimensions: "100 × 150 × 1,8 cm",
    technique:
      "Pittura acrilica materica su tela, con stratificazioni di blu, azzurro, bianco e dettagli dorati. Lavorazione gestuale della superficie e sovrapposizioni cromatiche.",
    description:
      "Esistono luoghi che non abbiamo ancora visto, ma che sentiamo già appartenerci.Il blu si espande sulla superficie, attraversato da sfumature chiare, movimenti irregolari e frammenti di luce dorata.Non esiste un orizzonte preciso. Il mare può diventare cielo, la profondità trasformarsi in distanza e ogni direzione suggerire una possibilità diversa.Senza confini nasce dal desiderio di esplorare ciò che ancora non conosciamo. Non rappresenta un luogo specifico, ma quella sensazione che accompagna la partenza: la curiosità, l'incertezza e l'entusiasmo di scoprire qualcosa di nuovo.Le forme si incontrano senza seguire percorsi prestabiliti, lasciando allo sguardo la libertà di attraversare la composizione.Perché a volte il viaggio più importante comincia proprio quando smettiamo di sapere esattamente dove stiamo andando.",
    meaning:
      "L'opera non presenta un orizzonte definito: le stesse sfumature possono suggerire il mare, il cielo o uno spazio immaginario. I dettagli dorati emergono tra le stratificazioni blu e cambiano intensità a seconda della luce e del punto di osservazione.",
    shortSummary: "Mare, cielo, viaggio, libertà e scoperta.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125393-kckpl890.jpg",
    imageAlt: "REBELION 07 — Senza confini, tela orizzontale materica con pennellate azzurre, turchesi, ocra e filamenti bianchi che evocano mare e cielo",
    isOriginalPhoto: true,
    naturalWidth: 1485,
    naturalHeight: 1179,
    aspectRatio: 1485 / 1179,
    crop: { top: 0.100, right: 0.054, bottom: 0.138, left: 0.060 },
    world: {
      accentHex: "#1e6c94",
      bgHex: "#dcecf2",
      bgSecondaryHex: "#bedbe6",
      highlightHex: "#c99b49",
      glowHex: "#62b7cc",
      textMode: "dark",
      ambientImageOpacity: 0.30,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "08",
    title: "Intrappolato nei ricordi",
    category: "REBELION 08",
    year: "2026",
    dimensions: "60 × 35 × 4 cm",
    technique:
      "Tecnica mista e pittura acrilica materica, con stratificazioni, collage di materiali stampati, interventi serigrafici e cornice originale recuperata.",
    description:
      "Ci sono ricordi che riaffiorano. Altri che rimangono nascosti, ma non smettono di appartenerci.Un volto emerge da una superficie attraversata da colori, segni e frammenti sovrapposti. Sembra cercare spazio tra ciò che lo circonda, come se il passato fosse diventato un luogo dal quale è difficile uscire.Sotto la pittura si nascondono immagini e materiali che hanno già vissuto un'altra storia. Alcuni rimangono riconoscibili, altri scompaiono quasi completamente, lasciando soltanto tracce della loro presenza.Intrappolato nei ricordi esplora il rapporto complesso tra ciò che ricordiamo e ciò che scegliamo di conservare.La memoria non è un'immagine immobile. Cambia, si sovrappone al presente, nasconde alcuni dettagli e ne restituisce altri quando meno ce lo aspettiamo.Ma siamo noi a custodire i nostri ricordi, oppure sono loro, a volte, a trattenere noi?",
    meaning:
      "La cornice apparteneva a un quadro del nonno dell'artista. Sotto gli strati pittorici sono nascosti anche una vecchia etichetta di prodotti per la pittura e un'immagine serigrafica recuperata. Alcuni frammenti affiorano appena: altri rimangono invisibili, pur continuando a far parte dell'opera.",
    shortSummary: "Memoria, storia familiare e identità.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125394-jkemftu8.jpg",
    imageAlt: "REBELION 08 — Intrappolato nei ricordi, opera con cornice dipinta in verde, rosa e crema su tela viola scuro con volto rosso stilizzato e gocce bianche",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1538,
    aspectRatio: 1179 / 1538,
    crop: { top: 0.048, right: 0.124, bottom: 0.030, left: 0.120 },
    clipPolygon: [
      [0.082, 0.0],
      [0.908, 0.0],
      [0.908, 0.090],
      [1.0, 0.090],
      [1.0, 0.812],
      [0.898, 0.812],
      [0.898, 1.0],
      [0.102, 1.0],
      [0.102, 0.812],
      [0.0, 0.812],
      [0.0, 0.090],
      [0.082, 0.090],
    ],
    world: {
      accentHex: "#d65d63",
      bgHex: "#24121b",
      bgSecondaryHex: "#1c2a24",
      highlightHex: "#d99ea9",
      glowHex: "#8c1f24",
      textMode: "light",
      ambientImageOpacity: 0.34,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "09",
    title: "Ciò che rimane",
    category: "REBELION 09",
    year: "2026",
    dimensions: "29 × 23 × 1,5 cm",
    technique:
      "Composizione con scrittura manuale su vetro, fondo nero e cornice viola con dettagli dorati.",
    description:
      "Un giorno, ciò che stiamo vivendo oggi sarà soltanto un ricordo.Una frase scritta a mano emerge dal fondo nero, custodita all'interno di una cornice viola attraversata da piccoli dettagli dorati.Non ci sono figure da interpretare o immagini dietro cui nascondersi. Soltanto parole che invitano a guardare il tempo da una prospettiva diversa.Ciò che rimane nasce da una riflessione semplice: spesso attraversiamo le giornate pensando a ciò che dobbiamo ancora fare, dimenticando che proprio quei momenti stanno diventando parte della nostra storia.Non possiamo trattenere il tempo, né sapere quali esperienze ricorderemo per sempre. Possiamo però scegliere di essere presenti mentre le viviamo.Perché alla fine non conta soltanto quanto tempo abbiamo avuto, ma quanto di quel tempo siamo riusciti a trasformare in qualcosa che vale la pena ricordare.",
    meaning:
      "Al centro dell'opera compare una frase scritta a mano: «Rimangono solo i ricordi, allora vivi per averne di belli da ricordare». La scrittura, protagonista della composizione, trasforma un pensiero personale in un messaggio rivolto a chiunque la osservi.",
    shortSummary: "Il tempo e l’importanza di creare ricordi significativi.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125395-vs8j5poo.jpg",
    imageAlt: "REBELION 09 — Ciò che rimane, opera con cornice viola, filetto dorato e scritta bianca dipinta a mano sui ricordi",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1494,
    aspectRatio: 1179 / 1494,
    crop: { top: 0.080, right: 0.096, bottom: 0.122, left: 0.096 },
    world: {
      accentHex: "#d8b25a",
      bgHex: "#21102f",
      bgSecondaryHex: "#36184e",
      highlightHex: "#f3e3b4",
      glowHex: "#7c3ba8",
      textMode: "light",
      ambientImageOpacity: 0.32,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "10",
    title: "La speranza",
    category: "REBELION 10",
    year: "2026",
    dimensions: "180 × 120 × 4 cm",
    technique:
      "Tecnica mista su tela recuperata, pittura acrilica e sabbia, con lavorazioni a spatola, pennello e rullo. Stratificazioni materiche e interventi gestuali.",
    description:
      "Anche quando tutto sembra fermo, qualcosa dentro di noi continua a cercare una via.Una figura verde attraversa uno spazio denso di colori, segni e materia. Il corpo sembra muoversi in avanti, mentre ciò che lo circonda si agita, si sovrappone e tenta quasi di trattenerlo.Non ha una bocca. Non sappiamo cosa pensi, cosa provi o se stia cercando di chiedere aiuto. Eppure, il suo movimento suggerisce una volontà che non si è ancora spenta.La speranza racconta quella forza difficile da spiegare che ci permette di continuare anche quando non riusciamo a vedere chiaramente una soluzione.Il caos non scompare, le difficoltà non vengono cancellate. È la figura a cercare una strada attraverso di esse.Perché la speranza non è la certezza che tutto andrà bene. A volte è semplicemente trovare, dentro di sé, un motivo per fare ancora un passo.",
    meaning:
      "La figura verde è priva di bocca, un particolare che richiama la difficoltà di esprimere ciò che si prova. L'opera è realizzata su una tela recuperata, la cui superficie precedente è stata trasformata attraverso nuovi strati di colore e sabbia. Anche il numero 10 richiama simbolicamente l'«IO», elemento presente nell'identità di REBELION.",
    shortSummary:
      "Una figura verde silenziosa che corre nell’oscurità, simbolo di speranza.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125395-6zzg036n.jpg",
    imageAlt: "REBELION 10 — La speranza, opera scura materica con figura verde neon stilizzata, tocchi arancioni e rosa e schizzi bianchi",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1523,
    aspectRatio: 1179 / 1523,
    crop: { top: 0.038, right: 0.099, bottom: 0.029, left: 0.097 },
    world: {
      accentHex: "#8be03f",
      bgHex: "#10140f",
      bgSecondaryHex: "#1c2618",
      highlightHex: "#ef8a47",
      glowHex: "#6ec926",
      textMode: "light",
      ambientImageOpacity: 0.36,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "11",
    title: "Torello",
    category: "REBELION 11",
    year: "2026",
    dimensions: "90 × 66 × 2 cm",
    technique:
      "Pittura acrilica su tela, con rappresentazione figurativa stilizzata, contrasti cromatici e cornice nera.",
    description:
      "Non tutto deve essere preso sul serio. Nemmeno noi stessi.Un toro verde, con un paio di occhiali e un'espressione tutta sua, emerge da uno sfondo viola. Una figura insolita, sospesa tra il ritratto, il fumetto e il gioco.Torello nasce da un soprannome trasformato in immagine. Un piccolo elemento dell'identità quotidiana diventa il punto di partenza per una rappresentazione libera, volutamente semplice e ironica.Non cerca di nascondere significati complessi o di raccontare una grande storia. È un invito a guardarsi con leggerezza, ad accettare anche i propri lati buffi e a non perdere il piacere di creare senza troppe regole.Perché a volte basta un sorriso per riconoscere qualcosa di autentico.",
    meaning:
      "Il protagonista è un toro verde con gli occhiali, nato dalla reinterpretazione di un soprannome personale dell'artista. Lo sfondo viola e la cornice nera accentuano il carattere grafico e giocoso della composizione.",
    shortSummary: "Un autoritratto simbolico e ironico.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537540261-j7rtqwwa.jpg",
    imageAlt: "REBELION 11 — Torello, opera incorniciata in nero con toro verde che indossa occhiali su sfondo viola e firma REBELION 11",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1513,
    aspectRatio: 1179 / 1513,
    crop: { top: 0.046, right: 0.038, bottom: 0.022, left: 0.038 },
    world: {
      accentHex: "#76d156",
      bgHex: "#26122f",
      bgSecondaryHex: "#422152",
      highlightHex: "#d5b0e6",
      glowHex: "#48993b",
      textMode: "light",
      ambientImageOpacity: 0.32,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "12",
    title: "Realtà aumentata",
    category: "REBELION 12",
    year: "2026",
    dimensions: "35 × 40 × 5 cm",
    technique:
      "Tecnica mista con pittura acrilica, pastelli e matite su tela. Assemblaggio su cornice originale recuperata, con interventi materici e sabbia.",
    howMade: "",
    description:
      "A volte non serve cambiare il mondo. Basta imparare a guardarlo con occhi diversi.Colori, figure spontanee e segni irregolari si incontrano su una piccola tela, sospesa sopra una cornice che custodisce già una storia.Due modi di immaginare convivono nella stessa superficie. Il gesto dell'adulto incontra quello del bambino, senza correggerlo o cercare di dargli una forma prestabilita.Realtà aumentata nasce da un'idea semplice: alcune persone riescono a rendere più grande il mondo che abbiamo davanti, soltanto condividendolo con noi.Non servono schermi, dispositivi o tecnologie per aggiungere qualcosa alla realtà. A volte bastano la fantasia, la curiosità e il tempo trascorso insieme.E forse i momenti più belli non sono quelli in cui scopriamo qualcosa di straordinario, ma quelli in cui qualcuno ci insegna a vedere lo straordinario nelle cose più semplici.",
    meaning:
      "La tela è stata montata sopra una vecchia cornice appartenuta al nonno dell'artista, anziché essere inserita al suo interno. La cornice, arricchita con sabbia, conserva la frase «I momenti più belli sono quelli passati assieme». L'opera è stata realizzata in collaborazione con il nipote dell'artista.",
    shortSummary: "Immaginazione infantile e ricordi condivisi.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537540264-x7thmsl2.jpg",
    imageAlt: "REBELION 12 — Realtà aumentata, opera montata su cornice bianca con bordo a pois neri, elementi astratti rossi, viola, arancioni e firma REBELION 12",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 905,
    aspectRatio: 1179 / 905,
    crop: { top: 0.034, right: 0.065, bottom: 0.015, left: 0.059 },
    world: {
      accentHex: "#c41e18",
      bgHex: "#f3eee9",
      bgSecondaryHex: "#e8d6d0",
      highlightHex: "#d96c1d",
      glowHex: "#7a3b96",
      textMode: "dark",
      ambientImageOpacity: 0.25,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "13",
    title: "Oltre la superficie",
    category: "REBELION 13",
    year: "2026",
    dimensions: "80 × 40 × 2 cm",
    technique:
      "Pittura acrilica e tecnica mista su tela già dipinta, con stratificazioni cromatiche, forme geometriche, interventi materici e segni gestuali.",
    howMade: "",
    description:
      "Non tutto ciò che scompare alla vista smette di esistere.Su un fondo blu profondo emergono forme geometriche, superfici scure e frammenti di rosso e verde. Elementi definiti, quasi rigidi, attraversati da segni bianchi che sembrano muoversi senza rispettarne i confini.Ma ciò che vediamo è soltanto l'ultimo strato.Sotto la pittura esiste un'altra immagine, nascosta e trasformata. Un lavoro precedente che non è stato cancellato, ma è diventato parte di qualcosa di diverso.Oltre la superficie esplora il rapporto tra ciò che mostriamo e ciò che custodiamo. Tra le strutture che danno ordine alla nostra vita e il desiderio di muoverci liberamente al loro interno.Ogni nuovo strato modifica quello precedente, senza poterlo eliminare davvero.E se ciò che siamo fosse fatto anche di tutto quello che gli altri non possono vedere?",
    meaning:
      "Sotto gli strati di colore si nasconde un dipinto precedente, realizzato insieme al nipote dell'artista. Le forme geometriche e le linee bianche appartengono alla nuova composizione, ma la superficie conserva anche la storia invisibile del lavoro originale.",
    shortSummary:
      "Ricordi nascosti, geometria e linee bianche fluide che rappresentano la libertà.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537540264-szgweh7c.jpg",
    imageAlt: "REBELION 13 — Oltre la superficie, dipinto astratto su sfondo blu scuro con rettangolo verde, bande nere materiche, linee rosse, linee bianche fluide e firma REBELION 13",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1549,
    aspectRatio: 1179 / 1549,
    crop: { top: 0.032, right: 0.150, bottom: 0.019, left: 0.146 },
    world: {
      accentHex: "#47c18a",
      bgHex: "#0b2733",
      bgSecondaryHex: "#144254",
      highlightHex: "#d6453e",
      glowHex: "#1e7a5a",
      textMode: "light",
      ambientImageOpacity: 0.34,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
  {
    id: "14",
    title: "La consapevolezza",
    category: "REBELION 14",
    year: "2026",
    dimensions: "32 × 23 × 3,5 cm",
    technique:
      "Disegno su carta con pastelli, interventi di pittura acrilica e pennellate dorate. Opera incorniciata.",
    howMade: "",
    description:
      "Arriva un momento in cui smettiamo di cercare conferme e iniziamo a riconoscere ciò che siamo.Una figura imponente occupa lo spazio, costruita attraverso colori intensi, tratti decisi e pennellate dorate.Non è un ritratto realistico. Le proporzioni e i segni accentuano la presenza del personaggio, trasformandolo in un'immagine di energia, determinazione e sicurezza.La consapevolezza racconta il momento in cui impariamo a guardarci attraverso il percorso compiuto, anziché soltanto attraverso ciò che ci manca.Le difficoltà affrontate, gli errori e i traguardi raggiunti diventano parte di una forza che non ha bisogno di essere esibita per esistere.Non significa sentirsi invincibili o non avere più paure. Significa sapere di poterle affrontare, senza dimenticare da dove siamo partiti.Perché a volte la conquista più importante non è raggiungere un obiettivo, ma imparare a riconoscere la persona che siamo diventati per arrivarci.\n\nUna figura possente, dalle forme geometriche e dai tratti marcati, rappresenta la determinazione e la consapevolezza di poter raggiungere qualsiasi traguardo.\n\nNon è un autoritratto fisico, ma una rappresentazione di ciò che sono diventato attraverso le esperienze vissute, le difficoltà superate e gli obiettivi raggiunti.\n\nL’opera racconta la capacità di riconoscere il proprio valore e di acquisire fiducia nelle proprie possibilità.",
    meaning:
      "L'opera nasce come disegno su un semplice foglio A4, successivamente arricchito con interventi acrilici e pennellate dorate. La figura è un autoritratto simbolico: non cerca la somiglianza fisica, ma rappresenta la forza e la determinazione che l'artista riconosce nel proprio percorso.",
    imageSrc:
      "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798623905810-2z7l948c.jpg",
    imageAlt:
      "REBELION 14 — La consapevolezza, opera incorniciata in bianco con figura geometrica viola e blu, scritta POWER, segni neri, fondo giallo e rosso con pennellate dorate e firma REBELION 14",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1302,
    aspectRatio: 1179 / 1302,
    crop: { top: 0.087, right: 0.140, bottom: 0.085, left: 0.138 },
    world: {
      accentHex: "#b86b11",
      bgHex: "#f3ead8",
      bgSecondaryHex: "#e6d2a8",
      highlightHex: "#6f4496",
      glowHex: "#e5a324",
      textMode: "dark",
      ambientImageOpacity: 0.24,
      cameraOffset: [0, 0, 2.2],
      ready: true,
    },
  },
];

export const REBELION_ORIGINAL_ARTWORKS = REBELION_ARTWORKS.filter(
  (artwork) => artwork.isOriginalPhoto,
);
