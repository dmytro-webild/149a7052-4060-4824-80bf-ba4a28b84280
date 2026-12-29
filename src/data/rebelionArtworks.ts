export interface RebelionArtworkWorld {
  accentHex: string;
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
      "Tecnica mista; pittura acrilica e assemblaggio in rilievo con il primo telaio serigrafico del progetto di abbigliamento, destinato alla stampa su tessuto.",
    howMade:
      "Il telaio originale, usato per le prime prove di stampa su tessuto, è stato conservato e poi montato in rilievo sulla superficie dipinta, diventando parte integrante dell’opera.",
    meaning:
      "Il progetto di abbigliamento REBELION nasce nel 2012 in un garage con un amico. Il primo telaio racconta il passaggio da quella prima idea alla pittura: uno strumento di lavoro si trasforma in memoria materiale.",
    shortSummary:
      "Il primo telaio per stampare su tessuto: la traccia concreta del progetto di abbigliamento da cui nasce REBELION.",
    description:
      "Il primo telaio per stampare su tessuto: la traccia concreta del progetto di abbigliamento da cui nasce REBELION.",
    materialsNote: "Supporto esatto e materiali della superficie da verificare.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821668-281mr3s4.jpg",
    imageAlt: "REBELION 01 — Le origini, opera originale con telaio serigrafico viola e simbolo bianco al centro su tela materica chiara",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1548,
    aspectRatio: 1179 / 1548,
    crop: { top: 0.022, right: 0.048, bottom: 0.039, left: 0.050 },
    world: { accentHex: "#4b2e6f", cameraOffset: [0, 0, 2.2], ready: true },
  },
  {
    id: "02",
    title: "L’incompiuta",
    category: "REBELION 02",
    year: "2026",
    dimensions: "70 × 50 × 2,5 cm",
    technique:
      "Tecnica mista; superficie pittorica materica, impronte e frammento di racla serigrafica assemblato; elementi luminosi al buio.",
    howMade:
      "La base bianca porta impronte ripetute e un frammento di racla datato 2018, come indicato sull’oggetto. In alto a sinistra la traccia che sembra sporco rappresenta la serratura di un cassetto.",
    meaning:
      "L’idea di REBELION risale al 2012. Sul bordo superiore è scritta la frase: «Ogni cosa nasce da un’idea, puoi chiuderla in un cassetto, ma non dimenticare mai dove hai messo la “chiave”». I sogni e i progetti riposti possono riprendere vita: la serratura e la racla ne conservano la possibilità.",
    shortSummary:
      "Una vecchia racla, una serratura e una chiave simbolica: i sogni custoditi nel tempo possono trovare una nuova forma.",
    description:
      "Una vecchia racla, una serratura e una chiave simbolica: i sogni custoditi nel tempo possono trovare una nuova forma.",
    quote:
      "«Ogni cosa nasce da un’idea, puoi chiuderla in un cassetto, ma non dimenticare mai dove hai messo la “chiave”»",
    note: "Elementi luminosi al buio",
    materialsNote: "Materiale luminoso e composizione delle paste da precisare.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821669-wth73030.jpg",
    imageAlt: "REBELION 02 — L'incompiuta, opera bianca con timbri ripetuti REBELION -02 e targa gialla 2018",
    isOriginalPhoto: true,
    naturalWidth: 1093,
    naturalHeight: 1454,
    aspectRatio: 1093 / 1454,
    crop: { top: 0.024, right: 0.044, bottom: 0.037, left: 0.050 },
    world: { accentHex: "#c9971c", cameraOffset: [0, 0, 2.2], ready: true },
  },
  {
    id: "03",
    title: "L’essenza",
    category: "REBELION 03",
    year: "2026",
    dimensions: "70 × 50 × 1,8 cm",
    technique:
      "Pittura acrilica su tela, segni gestuali e impronte digitali di colore; nessuna pasta modellante.",
    howMade:
      "Gli elementi e i colori originali del logo REBELION sono riproposti e distribuiti sulla tela. Sopra il cerchio, i puntini arancioni e bianchi sono impronte realizzate con il dito e rappresentano le piume.",
    meaning:
      "Un ritorno alla prima idea del simbolo, nata in garage: riprendere cerchio, linee, piume e colori originali attraverso il gesto del dito e della pittura, trasformando il linguaggio grafico in un’opera libera.",
    shortSummary:
      "I simboli originari di REBELION ritornano attraverso il colore e le impronte delle dita, come alle origini dell’idea.",
    description:
      "I simboli originari di REBELION ritornano attraverso il colore e le impronte delle dita, come alle origini dell’idea.",
    materialsNote:
      "Supporto confermato in generale come tela di cotone pronta, ma da verificare individualmente.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821666-8zgvzluh.jpg",
    imageAlt: "REBELION 03 — L'essenza, opera con cerchio blu centrale, tre punti arancioni e due linee rosse orizzontali",
    isOriginalPhoto: true,
    naturalWidth: 919,
    naturalHeight: 1184,
    aspectRatio: 919 / 1184,
    crop: { top: 0.039, right: 0.058, bottom: 0.048, left: 0.058 },
    world: { accentHex: "#1546a0", cameraOffset: [0, 0, 2.2], ready: true },
  },
  {
    id: "04",
    title: "Player 1 / Player 2",
    category: "REBELION 04",
    year: "2026",
    dimensions: "70 × 50 × 1,8 cm",
    technique:
      "Pittura acrilica su supporto pittorico, superfici stratificate e interventi gestuali. Nessuna pasta modellante.",
    howMade:
      "Opera realizzata insieme al fratello. La composizione, divisa da una fascia chiara, richiama lo schermo condiviso della PlayStation. Sui lati si trovano scritte che identificano il colore del rispettivo player.",
    description:
      "Opera realizzata insieme al fratello. La composizione, divisa da una fascia chiara, richiama lo schermo condiviso della PlayStation. Sui lati si trovano scritte che identificano il colore del rispettivo player.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821669-p2cwgvr2.jpg",
    imageAlt: "REBELION 04 — Player 1 / Player 2, opera divisa da una fascia bianca tra campo blu-viola superiore e rosso-nero inferiore",
    isOriginalPhoto: true,
    naturalWidth: 741,
    naturalHeight: 1002,
    aspectRatio: 741 / 1002,
    crop: { top: 0.042, right: 0.068, bottom: 0.045, left: 0.048 },
    world: { accentHex: "#b81d18", cameraOffset: [0, 0, 2.2], ready: true },
  },
  {
    id: "05",
    title: "Ancora umani",
    category: "REBELION 05",
    year: "2026",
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
    world: { accentHex: "#1e6e6c", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "06",
    title: "Prima di diventare grandi",
    category: "REBELION 06",
    year: "2026",
    technique: "Nessuna pasta modellante.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125392-wua1ef7k.jpg",
    imageAlt: "REBELION 06 — Prima di diventare grandi, opera incorniciata in nero con passe-partout bianco, fondo viola materico, disegni infantili e scritta manoscritta",
    isOriginalPhoto: true,
    naturalWidth: 1123,
    naturalHeight: 1463,
    aspectRatio: 1123 / 1463,
    crop: { top: 0.040, right: 0.054, bottom: 0.030, left: 0.050 },
    world: { accentHex: "#7a2267", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "07",
    title: "Senza confini",
    category: "REBELION 07",
    year: "2026",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125393-kckpl890.jpg",
    imageAlt: "REBELION 07 — Senza confini, tela orizzontale materica con pennellate azzurre, turchesi, ocra e filamenti bianchi che evocano mare e cielo",
    isOriginalPhoto: true,
    naturalWidth: 1485,
    naturalHeight: 1179,
    aspectRatio: 1485 / 1179,
    crop: { top: 0.100, right: 0.054, bottom: 0.138, left: 0.060 },
    world: { accentHex: "#3b8cb8", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "08",
    title: "Intrappolato nei ricordi",
    category: "REBELION 08",
    year: "2026",
    description: "Intrappolato nei ricordi: cornici familiari.",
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
    world: { accentHex: "#8c1f24", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "09",
    title: "Ciò che rimane",
    category: "REBELION 09",
    year: "2026",
    technique: "Nessuna pasta modellante.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125395-vs8j5poo.jpg",
    imageAlt: "REBELION 09 — Ciò che rimane, opera con cornice viola, filetto dorato e scritta bianca dipinta a mano sui ricordi",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1494,
    aspectRatio: 1179 / 1494,
    crop: { top: 0.080, right: 0.096, bottom: 0.122, left: 0.096 },
    world: { accentHex: "#4c1e6e", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "10",
    title: "La speranza",
    category: "REBELION 10",
    year: "2026",
    description: "La speranza: la luce verde nel caos.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125395-6zzg036n.jpg",
    imageAlt: "REBELION 10 — La speranza, opera scura materica con figura verde neon stilizzata, tocchi arancioni e rosa e schizzi bianchi",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1523,
    aspectRatio: 1179 / 1523,
    crop: { top: 0.038, right: 0.099, bottom: 0.029, left: 0.097 },
    world: { accentHex: "#7bd62f", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "11",
    title: "Torello",
    category: "REBELION 11",
    year: "2026",
    dimensions: "90 × 66 × 2 cm",
    description:
      "Autoritratto simbolico raffigurante un toro verde con occhiali su sfondo viola. Il toro rappresenta il soprannome dell’autore, Torello.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537540261-j7rtqwwa.jpg",
    imageAlt: "REBELION 11 — Torello, opera incorniciata in nero con toro verde che indossa occhiali su sfondo viola e firma REBELION 11",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1513,
    aspectRatio: 1179 / 1513,
    crop: { top: 0.046, right: 0.038, bottom: 0.022, left: 0.038 },
    world: { accentHex: "#6f3382", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "12",
    title: "Realtà aumentata",
    category: "REBELION 12",
    year: "2026",
    dimensions: "35 × 40 × 5 cm",
    description:
      "Opera realizzata insieme al nipote. Il dipinto è montato sopra una cornice recuperata appartenuta al nonno, contenente sabbia e forme di pesci che richiamano le vacanze trascorse insieme: guardare il mondo attraverso l’immaginazione di un bambino.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537540264-x7thmsl2.jpg",
    imageAlt: "REBELION 12 — Realtà aumentata, opera montata su cornice bianca con bordo a pois neri, elementi astratti rossi, viola, arancioni e firma REBELION 12",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 905,
    aspectRatio: 1179 / 905,
    crop: { top: 0.034, right: 0.065, bottom: 0.015, left: 0.059 },
    world: { accentHex: "#c41e18", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "13",
    title: "Oltre la superficie",
    category: "REBELION 13",
    year: "2026",
    dimensions: "80 × 40 × 2 cm",
    description:
      "Dipinto astratto in blu, verde, nero, rosso e bianco realizzato su un’opera creata con il nipote, tra linee bianche fluide e forme geometriche rigide.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537540264-szgweh7c.jpg",
    imageAlt: "REBELION 13 — Oltre la superficie, dipinto astratto su sfondo blu scuro con rettangolo verde, bande nere materiche, linee rosse, linee bianche fluide e firma REBELION 13",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1549,
    aspectRatio: 1179 / 1549,
    crop: { top: 0.032, right: 0.150, bottom: 0.019, left: 0.146 },
    world: { accentHex: "#145369", cameraOffset: [0, 0, 2.2], ready: false },
  },
];

export const REBELION_ORIGINAL_ARTWORKS = REBELION_ARTWORKS.filter(
  (artwork) => artwork.isOriginalPhoto,
);
