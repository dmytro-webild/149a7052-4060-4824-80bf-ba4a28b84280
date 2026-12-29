import { Outlet } from "react-router-dom";
import NavbarMenuPill from "@/components/navbars/NavbarMenuPill";
import FooterWordmarkLanding from "@/components/sections/footer/FooterWordmarkLanding";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="default" data-card="filled" data-pattern="none">
      <header data-webild-section="Header">
        <NavbarMenuPill
          brand="REBELION"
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
              name: "L'Artista",
              href: "#team"
            },
            {
              name: "Percorso",
              href: "#process"
            },
            {
              name: "Contatti",
              href: "#contact"
            }
          ]}
          contact={{
            text: "bortolinchristian@gmail.com",
            href: "mailto:bortolinchristian@gmail.com"
          }}
        />
      </header>
      <main className="flex-grow" data-button="default" data-card="filled" data-pattern="none">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" id="footer" data-section="footer" className="relative z-[45]">
        <FooterWordmarkLanding
          brand="REBELION"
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
              text: "Christian Bortolin",
              href: "#team"
            },
            {
              text: "Contatti",
              href: "#contact"
            }
          ]}
          tagline="Ogni opera nasce da una storia. Il significato che ci trovi dentro è anche tuo."
          copyright="© 2026 REBELION. Imperfected by nature."
        />
      </footer>
    </div>
  );
}
