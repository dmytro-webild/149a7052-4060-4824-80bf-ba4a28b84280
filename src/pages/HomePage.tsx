import HeroShapeSplit from "@/components/sections/hero/HeroShapeSplit";
import AboutStatementBand from "@/components/sections/about/AboutStatementBand";
import GalleryWordPanels from "@/components/sections/gallery/GalleryWordPanels";
import AuthorAnonymousSection from "@/components/sections/about/AuthorAnonymousSection";
import ProcessBentoPanels from "@/components/sections/features/ProcessBentoPanels";
import InstagramOnlySection from "@/components/sections/contact/InstagramOnlySection";
import LoaderWordmarkHandoff from "@/components/loaders/LoaderWordmarkHandoff";
import {
  REBELION_ARTWORKS,
  getCroppedAspectRatio,
} from "@/data/rebelionArtworks";

const INSTAGRAM_URL = "https://www.instagram.com/rebelion.work/";

export default function HomePage() {
  return (
    <>
      <LoaderWordmarkHandoff
        brand="REBELION"
      />

      <div id="hero" data-webild-section="HeroShapeSplit" data-webild-section-id="HeroShapeSplit-1" data-section="hero" className="pointer-events-none relative z-[45]">
        <HeroShapeSplit
          tag="Archivio 2026"
          title="REBELION"
          description="Imperfected by nature. Un archivio di storie, ricordi ed emozioni."
          primaryButton={{
            text: "Esplora opere",
            href: "#gallery"
          }}
          secondaryButton={{
            text: "FILOSOFIA",
            href: "#about"
          }}
          scrollLabel="Scorri per esplorare"
          introDelay={1.7}
        />
      </div>

      <div id="about" data-webild-section="AboutStatementBand" data-webild-section-id="AboutStatementBand-1" data-section="about" className="relative z-[45]">
        <AboutStatementBand
          tag="01 / FILOSOFIA"
          title="Filosofia: Imperfected by nature."
          description="REBELION è uno spazio di libertà creativa: non cerco la perfezione come condizione per creare, lascio che errori, segni e materia facciano parte del risultato. Non nasce con uno scopo commerciale; condivido affinché chi guarda possa trovare la propria interpretazione."
          button={{
            text: "Scopri l'archivio",
            href: "#gallery"
          }}
          visionTag="02 / VISIONE"
          items={[
            {
              title: "IDENTITÀ"
            },
            {
              title: "NATURA"
            },
            {
              title: "MEMORIA"
            },
            {
              title: "MATERIA"
            },
            {
              title: "LIBERTÀ"
            },
            {
              title: "IMPERFEZIONE"
            }
          ]}
          line="✦ L'imperfezione guida l'arte."
        />
      </div>

      <div id="gallery" data-webild-section="GalleryWordPanels" data-webild-section-id="GalleryWordPanels-1" data-section="gallery" className="pointer-events-none relative" data-scene>
        <GalleryWordPanels
          label="Opere 01–14 / Archivio 2026"
          title="Archivio Artistico"
          items={REBELION_ARTWORKS.map((artwork) => ({
            id: artwork.id,
            title: artwork.title,
            category: artwork.category,
            year: artwork.year,
            dimensions: artwork.dimensions,
            technique: artwork.technique,
            howMade: artwork.howMade,
            meaning: artwork.meaning,
            shortSummary: artwork.shortSummary,
            description: artwork.description,
            quote: artwork.quote,
            note: artwork.note,
            materialsNote: artwork.materialsNote,
            imageSrc: artwork.imageSrc,
            imageAlt: artwork.imageAlt,
            contain: artwork.isOriginalPhoto,
            aspectRatio: getCroppedAspectRatio(artwork),
            crop: artwork.crop,
            clipPolygon: artwork.clipPolygon,
            accentHex: artwork.world?.accentHex,
            world: artwork.world,
          }))}
        />
      </div>

      <div id="team" data-webild-section="AuthorAnonymousSection" data-webild-section-id="AuthorAnonymousSection-1" data-section="team" className="relative z-[45]">
        <AuthorAnonymousSection
          tag="03 / L'AUTORE"
          title="REBELION nasce da un'idea. E dalla volontà di non lasciarla scomparire."
          subtitle="Anonimo — "
          originParagraphs={[
            "Le sue origini risalgono al 2012, quando un progetto condiviso tra due amici prende forma attraverso la grafica, l'abbigliamento e le prime sperimentazioni serigrafiche.\n\nQuell'idea attraversa il tempo, cambia direzione e nel 2026 trova una nuova espressione nella pittura.\n\nDietro REBELION c'è un artista autodidatta che utilizza colori, superfici e materiali per dare forma a ciò che non sempre trova spazio nelle parole. Non esiste uno stile prestabilito: ogni opera nasce da un'emozione, un ricordo, un'intuizione o semplicemente dalla libertà di sperimentare.\n\nPittura acrilica, materiali recuperati, stratificazioni e oggetti appartenenti al passato si incontrano in composizioni astratte, figurative e materiche. Talvolta il significato precede il gesto, altre volte emerge soltanto quando l'opera prende forma.\n\nREBELION esplora l'identità, la memoria, il rapporto tra essere umano e tecnologia, i legami e le contraddizioni dell'esistenza. Non cerca risposte definitive, ma lascia aperta la possibilità di interpretare ogni opera attraverso la propria esperienza.\n\nImperfected by nature.\n\nL'imperfezione non è un limite da nascondere, ma una parte autentica di ciò che siamo.",
            "",
            ""
          ]}
          bioParagraphs={[
            "REBELION è un progetto artistico indipendente ideato da un artista italiano autodidatta.\nNato nel 2012 e sviluppatosi nella pittura a partire dal 2026, il progetto si distingue per una ricerca libera tra linguaggi astratti e figurativi, tecniche miste e sperimentazione materica.\n\nIl percorso nel mondo della stampa e della serigrafia ha contribuito a sviluppare una particolare sensibilità verso colori, supporti e processi di lavorazione.\n\nLe opere sono originali, firmate e numerate, e costituiscono un archivio artistico in continua evoluzione.",
            "Il lavoro attraversa identità, memoria, relazioni familiari, natura, tecnologia e libertà creativa. La precedente esperienza professionale nel settore della stampa alimenta l’attenzione per i colori, i supporti e i processi. “Imperfected by nature” esprime la scelta di accogliere irregolarità, casualità e tracce del tempo come elementi autentici dell’opera.",
            "Nella vita professionale si occupa di direzione aziendale nel settore della stampa. L’attività artistica costituisce uno spazio autonomo, non subordinato a obiettivi produttivi o commerciali."
          ]}
          keywords={["Identità", "Natura", "Memoria", "Materia", "Libertà", "Imperfezione"]}
          facts={[
            {
              label: "Formazione",
              value: "Autodidatta"
            },
            {
              label: "Origine progetto",
              value: "2012 — Grafica, abbigliamento e serigrafia"
            },
            {
              label: "Produzione pittorica",
              value: "Dal 2026"
            },
            {
              label: "OPERE",
              value: "Serie REBELION, opere originali firmate e numerate"
            },
            {
              label: "CONTATTI",
              value: "Instagram: @rebelion.work"
            }
          ]}
        />
      </div>

      <div id="process" data-webild-section="ProcessBentoPanels" data-webild-section-id="ProcessBentoPanels-1" data-section="process" className="relative z-[45]">
        <ProcessBentoPanels
          tag="04 / PROCESSO"
          title="Il processo creativo"
          description="Ogni opera nasce in modo diverso. A volte da un ricordo, altre da un'idea o semplicemente dalla voglia di sperimentare, lasciando che colori, materiali e gesti trovino la propria strada."
          items={[
            {
              title: "Senza regole",
              description: "Non seguo uno stile prestabilito. Lascio che ogni opera trovi la propria direzione, anche attraverso errori, intuizioni e gesti imprevisti."
            },
            {
              title: "Materia e memoria",
              description: "Colori, sabbia, vecchie cornici e oggetti recuperati si incontrano. Materiali che hanno già una storia trovano una nuova forma."
            },
            {
              title: "Strati e imperfezioni",
              description: "Copro, aggiungo, tolgo e ricomincio. Le superfici conservano i segni del processo creativo, anche quando qualcosa scompare alla vista."
            },
            {
              title: "Pezzi unici",
              description: "Ogni REBELION è un'opera originale, firmata e numerata. Non cerco di riprodurre lo stesso risultato: mi interessa scoprire qualcosa di nuovo."
            }
          ]}
        />
      </div>

      <div id="contact" data-webild-section="InstagramOnlySection" data-webild-section-id="InstagramOnlySection-1" data-section="contact" className="relative z-[45]">
        <InstagramOnlySection
          tag="05 / INSTAGRAM"
          title="Ogni opera nasce da una storia."
          description="L’unico riferimento per seguire REBELION e mettersi in contatto con l’autore è la pagina ufficiale Instagram."
          handle="@rebelion.work"
          href={INSTAGRAM_URL}
          buttonText="Vai a @rebelion.work"
        />
      </div>
    </>
  );
}
