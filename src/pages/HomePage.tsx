import HeroShapeSplit from "@/components/sections/hero/HeroShapeSplit";
import AboutStatementBand from "@/components/sections/about/AboutStatementBand";
import GalleryWordPanels from "@/components/sections/gallery/GalleryWordPanels";
import AuthorAnonymousSection from "@/components/sections/about/AuthorAnonymousSection";
import ProcessBentoPanels from "@/components/sections/features/ProcessBentoPanels";
import InstagramOnlySection from "@/components/sections/contact/InstagramOnlySection";
import ModelStage from "@/components/kit/ModelStage";
import LoaderWordmarkHandoff from "@/components/loaders/LoaderWordmarkHandoff";
import RebelionGalleryModel from "@/components/models/RebelionGalleryModel";
import {
  REBELION_ARTWORKS,
  REBELION_LOGO_WHITE,
  getCroppedAspectRatio,
} from "@/data/rebelionArtworks";

const INSTAGRAM_URL = "https://www.instagram.com/rebelion.work/";

export default function HomePage() {
  return (
    <>
      <ModelStage
        model={<RebelionGalleryModel />}
        autoRotate={5}
        fixed={{
          x: 0.72,
          y: 0.5,
          scale: 0.72,
          sm: {
            y: 0.8,
            scale: 0.72
          },
          scroll: {
            rotate: 360,
            tilt: 10,
            scale: 0.08,
            x: 0.04
          }
        }}
        dpr={{
          lg: 1.5,
          sm: 1.25
        }}
      />

      <LoaderWordmarkHandoff
        brand="REBELION"
        logoSrc={REBELION_LOGO_WHITE}
      />

      <div id="hero" data-webild-section="HeroShapeSplit" data-webild-section-id="HeroShapeSplit-1" data-section="hero" className="relative z-[45]">
        <HeroShapeSplit
          tag="Archivio 2026"
          title="REBELION"
          description="Imperfected by nature. Un archivio di storie, ricordi ed emozioni."
          primaryButton={{
            text: "Esplora opere",
            href: "#gallery"
          }}
          secondaryButton={{
            text: "Manifesto",
            href: "#about"
          }}
          scrollLabel="Scorri per esplorare"
          introDelay={1.7}
        />
      </div>

      <div id="about" data-webild-section="AboutStatementBand" data-webild-section-id="AboutStatementBand-1" data-section="about" className="relative z-[45]">
        <AboutStatementBand
          tag="01 / MANIFESTO"
          title="Manifesto: Imperfected by nature."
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

      <div id="gallery" data-webild-section="GalleryWordPanels" data-webild-section-id="GalleryWordPanels-1" data-section="gallery" className="relative z-[45]" data-scene>
        <GalleryWordPanels
          label="Opere 01–13 / Archivio 2026"
          title="Archivio Artistico"
          items={REBELION_ARTWORKS.map((artwork) => ({
            id: artwork.id,
            title: artwork.title,
            category: artwork.category,
            year: artwork.year,
            dimensions: artwork.dimensions,
            technique: artwork.technique,
            description: artwork.description,
            quote: artwork.quote,
            note: artwork.note,
            imageSrc: artwork.imageSrc,
            imageAlt: artwork.imageAlt,
            contain: artwork.isOriginalPhoto,
            aspectRatio: getCroppedAspectRatio(artwork),
            crop: artwork.crop,
            clipPolygon: artwork.clipPolygon,
          }))}
        />
      </div>

      <div id="team" data-webild-section="AuthorAnonymousSection" data-webild-section-id="AuthorAnonymousSection-1" data-section="team" className="relative z-[45]">
        <AuthorAnonymousSection
          tag="03 / L'AUTORE"
          title="Un’identità dietro le opere."
          subtitle="Anonimo — REBELION"
          logoSrc={REBELION_LOGO_WHITE}
          originParagraphs={[
            "REBELION nasce nel 2012 in un garage, da un’idea condivisa con un amico. Il progetto era inizialmente legato all’abbigliamento: dopo tentativi, disegni e prove prende forma un segno che diventa il simbolo del progetto. La prima ricerca non era pittorica, ma aveva già al centro il desiderio di creare qualcosa di autentico, proprio e imperfetto.",
            "Il logo riunisce riferimenti alla terra, all’acqua e al vento; può ricordare, a seconda dell’orientamento, un copricapo o un acchiappasogni. Le lettere «IO» dentro REBELION rimandano all’individuo e, nel tempo, assumono anche un valore spirituale personale.",
            "La familiarità con il mondo della stampa e della serigrafia rimane parte dell’immaginario e dei materiali. Soltanto nel 2026 REBELION assume in modo significativo la forma di una serie di opere pittoriche e materiche: un nuovo inizio, non quindici anni di carriera nella pittura."
          ]}
          bioParagraphs={[
            "Artista autodidatta italiano e ideatore di REBELION, progetto creativo nato nel 2012 e cresciuto tra grafica, abbigliamento e serigrafia. Nel 2026 il progetto evolve in una ricerca pittorica indipendente attraverso opere astratte, figurative e materiche, pittura acrilica, stratificazioni, collage e assemblaggi con materiali di recupero.",
            "Il lavoro attraversa identità, memoria, relazioni familiari, natura, tecnologia e libertà creativa. La precedente esperienza professionale nel settore della stampa alimenta l’attenzione per i colori, i supporti e i processi. “Imperfected by nature” esprime la scelta di accogliere irregolarità, casualità e tracce del tempo come elementi autentici dell’opera.",
            "Nella vita professionale si occupa di direzione aziendale nel settore della stampa. L’attività artistica costituisce uno spazio autonomo, non subordinato a obiettivi produttivi o commerciali."
          ]}
          keywords={["Identità", "Natura", "Memoria", "Materia", "Libertà", "Imperfezione"]}
          facts={[
            {
              label: "Formazione",
              value: "Percorso artistico autodidatta."
            },
            {
              label: "Origine progetto",
              value: "2012, iniziativa creativa legata all’abbigliamento, sviluppata con un amico."
            },
            {
              label: "Produzione pittorica",
              value: "2026 — realizzazione della serie REBELION 01–13."
            },
            {
              label: "Competenze",
              value: "Esperienza nel mondo della stampa e della serigrafia; direzione aziendale."
            },
            {
              label: "Profilo pubblico",
              value: "Instagram: @rebelion.work"
            }
          ]}
        />
      </div>

      <div id="process" data-webild-section="ProcessBentoPanels" data-webild-section-id="ProcessBentoPanels-1" data-section="process" className="relative z-[45]">
        <ProcessBentoPanels
          tag="04 / PRINCIPI"
          title="La visione artistica"
          description="I concetti fondamentali della ricerca di REBELION."
          items={[
            {
              title: "Identità e memoria",
              description: "Ogni opera esplora ricordi intimi e radici personali trasformati in materia."
            },
            {
              title: "Natura e materia",
              description: "Elementi naturali e cornici recuperate convivono con equilibrio imperfetto."
            },
            {
              title: "Simbolismo visivo",
              description: "Oggetti del passato e geometrie rigide rivelano significati profondi."
            },
            {
              title: "Imperfezione pura",
              description: "L'imperfezione naturale è il cuore espressivo di ogni tela dell'archivio."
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
          logoSrc={REBELION_LOGO_WHITE}
        />
      </div>
    </>
  );
}
