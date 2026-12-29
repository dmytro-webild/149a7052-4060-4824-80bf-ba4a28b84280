import HeroShapeSplit from "@/components/sections/hero/HeroShapeSplit";
import AboutStatementBand from "@/components/sections/about/AboutStatementBand";
import GalleryWordPanels from "@/components/sections/gallery/GalleryWordPanels";
import TeamCoverflowCards from "@/components/sections/team/TeamCoverflowCards";
import PricingScopeColumns from "@/components/sections/pricing/PricingScopeColumns";
import ProcessBentoPanels from "@/components/sections/features/ProcessBentoPanels";
import ContactUnderlineForm from "@/components/sections/contact/ContactUnderlineForm";
import ModelStage from "@/components/kit/ModelStage";
import LoaderWordmarkHandoff from "@/components/loaders/LoaderWordmarkHandoff";
import RebelionGalleryModel from "@/components/models/RebelionGalleryModel";
import { REBELION_ARTWORKS } from "@/data/rebelionArtworks";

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
          description="Non cerco la perfezione per creare. Lascio che errori e materia facciano parte del lavoro. REBELION nasce nel 2012 e si evolve tra pittura, memoria e imperfezione."
          button={{
            text: "Scopri l'archivio",
            href: "#gallery"
          }}
          visionTag="02 / VISIONE"
          items={[
            {
              title: "MEMORIA"
            },
            {
              title: "MATERIA"
            },
            {
              title: "IDENTITÀ"
            }
          ]}
          line="✦ L'imperfezione guida l'arte."
        />
      </div>

      <div id="gallery" data-webild-section="GalleryWordPanels" data-webild-section-id="GalleryWordPanels-1" data-section="gallery" className="relative z-[45]" data-scene>
        <GalleryWordPanels
          label="Opere 01–13 / Archivio"
          title="Archivio Artistico"
          items={REBELION_ARTWORKS.map((artwork) => ({
            id: artwork.id,
            title: artwork.title,
            category: artwork.category,
            dimensions: artwork.dimensions,
            description: artwork.description,
            imageSrc: artwork.imageSrc,
            imageAlt: artwork.imageAlt,
            contain: artwork.isOriginalPhoto,
            aspectRatio: artwork.aspectRatio,
          }))}
        />
      </div>

      <div id="team" data-webild-section="TeamCoverflowCards" data-webild-section-id="TeamCoverflowCards-1" data-section="team" className="relative z-[45]">
        <TeamCoverflowCards
          tag="04 / L'AUTORE"
          title="Christian Bortolin"
          subline="Archivio opere 2026."
          items={[
            {
              name: "Christian Bortolin",
              role: "Artista e fondatore",
              imageSrc: "https://img.b2bpic.net/free-photo/front-view-hands-painted-with-black-paint_23-2148612690.jpg"
            },
            {
              name: "Giorgio Bruno",
              role: "Serigrafo d'arte",
              imageSrc: "https://img.b2bpic.net/free-photo/expressive-black-model-with-colorful-powder_23-2149339795.jpg"
            },
            {
              name: "Martina Ricci",
              role: "Curatrice archivio",
              imageSrc: "https://img.b2bpic.net/free-photo/medium-shot-smiley-woman-drawing_23-2149445987.jpg"
            },
            {
              name: "Andrea Ferrari",
              role: "Allestitore spazi",
              imageSrc: "https://img.b2bpic.net/free-photo/side-view-woman-developing-photos-darkroom_23-2149893799.jpg"
            },
            {
              name: "Sara Greco",
              role: "Fotografa d'arte",
              imageSrc: "https://img.b2bpic.net/free-photo/brunette-female-traveler-with-backpack-holds-compact-photo-camera_613910-15111.jpg"
            },
            {
              name: "Federico Colombo",
              role: "Restauratore cornici",
              imageSrc: "https://img.b2bpic.net/free-photo/female-artist-apron-painting-vintage-picture-frame-with-paintbrush-workshop_613910-18198.jpg"
            }
          ]}
        />
      </div>

      <div id="pricing" data-webild-section="PricingScopeColumns" data-webild-section-id="PricingScopeColumns-1" data-section="pricing" className="relative z-[45]">
        <PricingScopeColumns
          tag="05 / FRUIZIONE"
          title="Fruizione dell'archivio"
          description="L'archivio artistico REBELION è un progetto indipendente esplorabile liberamente o tramite esposizioni e prestiti culturali."
          items={[
            {
              title: "Galleria 3D",
              description: "Esplorazione digitale dei mondi e delle opere originali.",
              price: "Aperto",
              period: "Accesso libero",
              specs: [
                {
                  label: "Formato",
                  value: "Spazio virtuale"
                },
                {
                  label: "Opere",
                  value: "Serie 01–13"
                },
                {
                  label: "Contenuti",
                  value: "Testi d'archivio"
                },
                {
                  label: "Fruizione",
                  value: "Web e mobile"
                }
              ],
              button: {
                text: "Esplora opere",
                href: "#gallery"
              }
            },
            {
              title: "Esposizioni",
              description: "Allestimenti fisici dei quadri originali per musei e gallerie.",
              price: "Prestito",
              period: "Su progetto",
              specs: [
                {
                  label: "Formato",
                  value: "Allestimento museale"
                },
                {
                  label: "Opere",
                  value: "Selezione da archivio"
                },
                {
                  label: "Contenuti",
                  value: "Quadri REBELION"
                },
                {
                  label: "Fruizione",
                  value: "Spazi culturali"
                }
              ],
              button: {
                text: "Richiedi mostra",
                href: "#contact"
              }
            },
            {
              title: "Collezione",
              description: "Consultazione riservata sui dipinti d'archivio e opere uniche.",
              price: "Riservato",
              period: "Contatto diretto",
              specs: [
                {
                  label: "Formato",
                  value: "Consultazione privata"
                },
                {
                  label: "Opere",
                  value: "Pezzi unici"
                },
                {
                  label: "Contenuti",
                  value: "Certificati autentici"
                },
                {
                  label: "Fruizione",
                  value: "Dialogo diretto"
                }
              ],
              button: {
                text: "Invia un'email",
                href: "#contact"
              }
            }
          ]}
        />
      </div>

      <div id="process" data-webild-section="ProcessBentoPanels" data-webild-section-id="ProcessBentoPanels-1" data-section="process" className="relative z-[45]">
        <ProcessBentoPanels
          tag="03 / PRINCIPI"
          title="La visione artistica"
          description="I concetti fondamentali della ricerca di Christian Bortolin."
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

      <div id="contact" data-webild-section="ContactUnderlineForm" data-webild-section-id="ContactUnderlineForm-1" data-section="contact" className="relative z-[45]">
        <ContactUnderlineForm
          title="Ogni opera nasce da una storia."
          fields={[
            {
              name: "name",
              label: "Nome",
              placeholder: "Il tuo nome e cognome",
              required: true
            },
            {
              name: "email",
              label: "Email",
              type: "email",
              placeholder: "bortolinchristian@gmail.com",
              required: true
            },
            {
              name: "message",
              label: "Messaggio",
              type: "textarea",
              placeholder: "Scrivi un pensiero o una richiesta",
              required: true
            }
          ]}
          servicesLabel="Argomento"
          services={[
            "Informazioni",
            "Collaborazioni",
            "Altro"
          ]}
          button={{
            text: "Invia messaggio"
          }}
          successText="Messaggio inviato con successo."
          sendingText="Invio in corso..."
          errorText="Errore durante l'invio. Riprova."
        />
      </div>
    </>
  );
}
