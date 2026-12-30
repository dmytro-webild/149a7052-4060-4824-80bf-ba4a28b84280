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
          label="Opere 01–13 / Archivio 2026"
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
          title="Un’identità dietro le opere."
          subtitle="Anonimo — "
          originParagraphs={[
            "REBELION nasce nel 2012, in un garage, da un’idea condivisa con un amico. Un progetto creativo che, nel corso degli anni, è rimasto in sospeso senza mai essere realmente dimenticato.Dopo anni vissuti tra responsabilità, ambizioni, traguardi raggiunti e una continua ricerca del risultato, ho attraversato un periodo di burnout che mi ha portato a interrogarmi sul valore del tempo e su ciò che significa vivere davvero.Dal bisogno di staccare, rallentare e raccontare le mie emozioni in modo diverso è nata una nuova forma di REBELION.Ho riscoperto il piacere di creare senza regole, senza aspettative e senza la necessità di raggiungere la perfezione. Un momento in cui poter semplicemente essere me stesso.Le opere nascono da esperienze vissute, ricordi, legami, fragilità, speranze e consapevolezze. Alcune raccontano momenti difficili, altre la bellezza delle piccole cose, altre ancora la forza che spesso dimentichiamo di avere.Sono storie personali, ma non necessariamente soltanto mie.Nel nome REBELION si nasconde l’«IO», simbolo dell’individualità e della nostra dimensione più autentica.Non voglio suggerire a chi osserva cosa debba vedere o provare. Ognuno può ritrovare nelle opere qualcosa di sé, attribuendo loro un significato diverso dal mio.Non tutto deve essere perfetto.\nNon tutto deve avere una spiegazione.\nNon tutto deve portare a un risultato.",
            "",
            ""
          ]}
          bioParagraphs={[
            "Artista autodidatta italiano e ideatore di , progetto creativo nato nel 2012 e cresciuto tra grafica, abbigliamento e serigrafia. Nel 2026 il progetto evolve in una ricerca pittorica indipendente attraverso opere astratte, figurative e materiche, pittura acrilica, stratificazioni, collage e assemblaggi con materiali di recupero.",
            "Il lavoro attraversa identità, memoria, relazioni familiari, natura, tecnologia e libertà creativa. La precedente esperienza professionale nel settore della stampa alimenta l’attenzione per i colori, i supporti e i processi. “Imperfected by nature” esprime la scelta di accogliere irregolarità, casualità e tracce del tempo come elementi autentici dell’opera.",
            "Nella vita professionale si occupa di direzione aziendale nel settore della stampa. L’attività artistica costituisce uno spazio autonomo, non subordinato a obiettivi produttivi o commerciali."
          ]}
          keywords={["Identità", "Natura", "Memoria", "Materia", "Libertà", "Imperfezione"]}
          facts={[
            {
              label: "Formazione",
              value: "Percorso artistico autodidatta; non è dichiarata una formazione accademica nelle belle arti."
            },
            {
              label: "Origine progetto",
              value: "2012, iniziativa creativa legata all’abbigliamento, sviluppata con un amico."
            },
            {
              label: "Produzione pittorica",
              value: "2026 — realizzazione della serie  01–13."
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
          tag="04 / PROCESSO"
          title="Il processo creativo"
          description="Ogni opera nasce in modo diverso. A volte da un ricordo, altre da un'idea o semplicemente dalla voglia di sperimentare, lasciando che colori, materiali e gesti trovino la propria strada."
          items={[
            {
              title: "Senza regole",
              description: "Non seguo uno stile prestabilito. Ogni opera può cambiare direzione mentre la realizzo. Anche un errore può diventare parte del risultato."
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
