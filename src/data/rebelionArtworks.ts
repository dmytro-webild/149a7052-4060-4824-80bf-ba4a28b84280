export interface RebelionArtworkWorld {
  accentHex: string;
  cameraOffset: [number, number, number];
  ready: boolean;
}

export interface RebelionArtwork {
  id: string;
  title: string;
  category: string;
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
    id: "08",
    title: "Ricordi",
    category: "REBELION 08",
    description: "Intrappolato nei ricordi: cornici familiari.",
    imageSrc: "https://img.b2bpic.net/free-photo/top-view-greenish-gold-frame-with-flowers-black-surface_141793-17696.jpg",
    imageAlt: "Top view of greenish gold frame with flowers on a black surface",
    isOriginalPhoto: false,
  },
  {
    id: "10",
    title: "Speranza",
    category: "REBELION 10",
    description: "La speranza: la luce verde nel caos.",
    imageSrc: "https://img.b2bpic.net/free-photo/empty-green-studio-well-use-as-backgroundwebsite-templateframe_1258-79944.jpg",
    imageAlt: "Empty green studio well use as backgroundwebsite templateframe",
    isOriginalPhoto: false,
  },
  {
    id: "11",
    title: "Torello",
    category: "REBELION 11",
    description: "Torello: autoritratto giocoso in verde.",
    imageSrc: "https://img.b2bpic.net/free-photo/elevated-view-smiling-woman-covered-with-holi-color-powder_23-2148129255.jpg",
    imageAlt: "An elevated view of smiling woman covered with holi color powder",
    isOriginalPhoto: false,
  },
  {
    id: "12",
    title: "Aumentata",
    category: "REBELION 12",
    description: "Realtà aumentata: l'infanzia e il nonno.",
    imageSrc: "https://img.b2bpic.net/free-photo/elevated-view-picture-frame-multi-colored-crumpled-paper_23-2147826758.jpg",
    imageAlt: "Elevated view of picture frame over multi colored crumpled paper",
    isOriginalPhoto: false,
  },
];

export const REBELION_ORIGINAL_ARTWORKS = REBELION_ARTWORKS.filter(
  (artwork) => artwork.isOriginalPhoto,
);
