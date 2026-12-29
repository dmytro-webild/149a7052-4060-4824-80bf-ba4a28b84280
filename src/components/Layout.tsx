import { Outlet } from "react-router-dom";
import NavbarMenuPill from "@/components/navbars/NavbarMenuPill";
import FooterWordmarkLanding from "@/components/sections/footer/FooterWordmarkLanding";
import { REBELION_LOGO_BLACK } from "@/data/rebelionArtworks";

const INSTAGRAM_URL = "https://www.instagram.com/rebelion.work/";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="default" data-card="filled" data-pattern="none">
      <div aria-hidden="true" className="rebelion-canvas-bg" />
      <header data-webild-section="Header">
        <NavbarMenuPill
          brand="REBELION"
          logoSrc={REBELION_LOGO_BLACK}
          navItems={[
            {
              name: "Manifesto",
              href: "#about"
            },
            {
              name: "Archivio",
              href: "#gallery"
            },
            {
              name: "L'Autore",
              href: "#team"
            },
            {
              name: "Principi",
              href: "#process"
            },
            {
              name: "Instagram",
              href: INSTAGRAM_URL
            }
          ]}
          contact={{
            text: "@rebelion.work",
            href: INSTAGRAM_URL
          }}
        />
      </header>
      <main className="flex-grow" data-button="default" data-card="filled" data-pattern="none">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" id="footer" data-section="footer" className="relative z-[45]">
        <FooterWordmarkLanding
          brand="REBELION"
          logoSrc={REBELION_LOGO_BLACK}
          links={[
            {
              text: "Archivio Artistico",
              href: "#gallery"
            },
            {
              text: "Manifesto",
              href: "#about"
            },
            {
              text: "L'Autore",
              href: "#team"
            },
            {
              text: "Instagram",
              href: INSTAGRAM_URL
            }
          ]}
          tagline="Ogni opera nasce da una storia. Il significato che ci trovi dentro è anche tuo."
          copyright="© 2026 REBELION. Imperfected by nature."
        />
      </footer>
    </div>
  );
}
