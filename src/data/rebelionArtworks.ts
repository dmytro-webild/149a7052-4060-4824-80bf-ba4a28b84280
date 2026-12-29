export interface RebelionArtworkWorld {
  accentHex: string;
  cameraOffset: [number, number, number];
  ready: boolean;
}

export interface RebelionArtwork {
  id: string;
  title: string;
  category: string;
  dimensions?: string;
  description?: string;
  imageSrc: string;
  imageAlt: string;
  isOriginalPhoto: boolean;
  aspectRatio?: number;
  naturalWidth?: number;
  naturalHeight?: number;
  world?: RebelionArtworkWorld;
}

export const REBELION_ARTWORKS: RebelionArtwork[] = [
  {
    id: "01",
    title: "Origini",
    category: "REBELION 01",
    description: "Le origini del progetto nel garage del 2012.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821668-281mr3s4.jpg",
    imageAlt: "REBELION 01 — Le origini, fotografia originale dell'opera con telaio serigrafico viola e simbolo bianco al centro su tela materica chiara",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1548,
    aspectRatio: 1179 / 1548,
    world: { accentHex: "#4b2e6f", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "02",
    title: "Incompiuta",
    category: "REBELION 02",
    description: "L'incompiuta: i sogni custoditi nel tempo.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821669-wth73030.jpg",
    imageAlt: "REBELION 02 — L'incompiuta, fotografia originale dell'opera bianca con timbri ripetuti REBELION -02 e targa gialla 2018",
    isOriginalPhoto: true,
    naturalWidth: 1093,
    naturalHeight: 1454,
    aspectRatio: 1093 / 1454,
    world: { accentHex: "#c9971c", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "03",
    title: "Essenza",
    category: "REBELION 03",
    description: "L'essenza: il ritorno alle forme originarie.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821666-8zgvzluh.jpg",
    imageAlt: "REBELION 03 — L'essenza, fotografia originale dell'opera con cerchio blu centrale, tre punti arancioni e due linee rosse orizzontali",
    isOriginalPhoto: true,
    naturalWidth: 919,
    naturalHeight: 1184,
    aspectRatio: 919 / 1184,
    world: { accentHex: "#1546a0", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "04",
    title: "Player 1 / Player 2",
    category: "REBELION 04",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821669-p2cwgvr2.jpg",
    imageAlt: "REBELION 04 — Player 1 / Player 2, fotografia originale dell'opera divisa da una fascia bianca tra campo blu-viola superiore e rosso-nero inferiore",
    isOriginalPhoto: true,
    naturalWidth: 741,
    naturalHeight: 1002,
    aspectRatio: 741 / 1002,
    world: { accentHex: "#b81d18", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "05",
    title: "Ancora umani",
    category: "REBELION 05",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798536821668-jxrksfp5.jpg",
    imageAlt: "REBELION 05 — Ancora umani, fotografia originale dell'opera scura attraversata da una grande X diagonale bianca e nera",
    isOriginalPhoto: true,
    naturalWidth: 1099,
    naturalHeight: 1463,
    aspectRatio: 1099 / 1463,
    world: { accentHex: "#1e6e6c", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "06",
    title: "Prima di diventare grandi",
    category: "REBELION 06",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125392-wua1ef7k.jpg",
    imageAlt: "REBELION 06 — Prima di diventare grandi, fotografia originale dell'opera incorniciata in nero con passe-partout bianco, fondo viola materico, disegni infantili e scritta manoscritta",
    isOriginalPhoto: true,
    naturalWidth: 1123,
    naturalHeight: 1463,
    aspectRatio: 1123 / 1463,
    world: { accentHex: "#7a2267", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "07",
    title: "Senza confini",
    category: "REBELION 07",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125393-kckpl890.jpg",
    imageAlt: "REBELION 07 — Senza confini, fotografia originale della tela orizzontale materica con pennellate azzurre, turchesi, ocra e filamenti bianchi che evocano mare e cielo",
    isOriginalPhoto: true,
    naturalWidth: 1485,
    naturalHeight: 1179,
    aspectRatio: 1485 / 1179,
    world: { accentHex: "#3b8cb8", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "08",
    title: "Ricordi",
    category: "REBELION 08",
    description: "Intrappolato nei ricordi: cornici familiari.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125394-jkemftu8.jpg",
    imageAlt: "REBELION 08 — Intrappolato nei ricordi, fotografia originale dell'opera con cornice dipinta in verde, rosa e crema su tela viola scuro con volto rosso stilizzato e gocce bianche",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1538,
    aspectRatio: 1179 / 1538,
    world: { accentHex: "#8c1f24", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "09",
    title: "Ciò che rimane",
    category: "REBELION 09",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125395-vs8j5poo.jpg",
    imageAlt: "REBELION 09 — Ciò che rimane, fotografia originale dell'opera con cornice viola, filetto dorato e scritta bianca dipinta a mano sui ricordi",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1494,
    aspectRatio: 1179 / 1494,
    world: { accentHex: "#4c1e6e", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "10",
    title: "Speranza",
    category: "REBELION 10",
    description: "La speranza: la luce verde nel caos.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537125395-6zzg036n.jpg",
    imageAlt: "REBELION 10 — La speranza, fotografia originale dell'opera scura materica con figura verde neon stilizzata, tocchi arancioni e rosa e schizzi bianchi",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1523,
    aspectRatio: 1179 / 1523,
    world: { accentHex: "#7bd62f", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "11",
    title: "Torello",
    category: "REBELION 11",
    dimensions: "2026 | 90 × 66 × 2 cm",
    description: "Torello: autoritratto giocoso in verde.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537540261-j7rtqwwa.jpg",
    imageAlt: "REBELION 11 — Torello, fotografia originale dell'opera incorniciata in nero con toro verde che indossa occhiali su sfondo viola e firma REBELION 11",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1513,
    aspectRatio: 1179 / 1513,
    world: { accentHex: "#6f3382", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "12",
    title: "Realtà aumentata",
    category: "REBELION 12",
    dimensions: "2026 | 35 × 40 × 5 cm",
    description: "Realtà aumentata: l'infanzia e il nonno.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537540264-x7thmsl2.jpg",
    imageAlt: "REBELION 12 — Realtà aumentata, fotografia originale dell'opera montata su cornice bianca con bordo a pois neri, elementi astratti rossi, viola, arancioni e firma REBELION 12",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 905,
    aspectRatio: 1179 / 905,
    world: { accentHex: "#c41e18", cameraOffset: [0, 0, 2.2], ready: false },
  },
  {
    id: "13",
    title: "Oltre la superficie",
    category: "REBELION 13",
    dimensions: "2026 | 80 × 40 × 2 cm",
    description: "Oltre la superficie: dipinto astratto in blu, verde, nero, rosso e bianco su un'opera realizzata con il nipote, tra linee bianche fluide e forme geometriche rigide.",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3O8mP2AC7bONAwbnopcTKNBZMsR/uploaded-1798537540264-szgweh7c.jpg",
    imageAlt: "REBELION 13 — Oltre la superficie, fotografia originale del dipinto astratto su sfondo blu scuro con rettangolo verde, bande nere materiche, linee rosse, linee bianche fluide e firma REBELION 13",
    isOriginalPhoto: true,
    naturalWidth: 1179,
    naturalHeight: 1549,
    aspectRatio: 1179 / 1549,
    world: { accentHex: "#145369", cameraOffset: [0, 0, 2.2], ready: false },
  },
];

export const REBELION_ORIGINAL_ARTWORKS = REBELION_ARTWORKS.filter(
  (artwork) => artwork.isOriginalPhoto,
);
