import { Link } from "react-router-dom";
import { Instagram, Facebook, Youtube, Mail, MapPin } from "lucide-react";
import ShareButtons from "./ShareButtons";
import { usePhrase } from "@/locales/phrase";
import { CompassDivider } from "@/features/vintage/CompassRose";

const Footer = () => {
  const t = usePhrase();
  const socialLinks = [
    { icon: Instagram, href: "#", label: "Instagram" },
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Youtube, href: "#", label: "YouTube" },
    { icon: Mail, href: "#", label: t("footer.email") },
  ];

  return (
    <footer className="relative overflow-hidden leather grain border-t border-[hsl(var(--brass)/0.35)] bg-[hsl(var(--leather))]">
      <div className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <CompassDivider />
        <div className="mb-12 mt-10 grid gap-10 md:grid-cols-4">
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="inline-flex min-h-12 items-center">
              <span className="font-display text-2xl font-extrabold tracking-tight text-foreground">
                Soul<span className="text-primary">Ride</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-parchment">{t("footer.blurb")}</p>
          </div>

          <div className="space-y-4">
            <p className="font-stamp text-sm uppercase tracking-[0.08em] text-brass">{t("footer.explore")}</p>
            <nav className="flex flex-col gap-1">
              {[
                { to: "/", label: t("footer.home") },
                { to: "/spots", label: t("footer.discover") },
                { to: "/chat", label: t("footer.community") },
                { to: "/about", label: t("footer.story") },
                { to: "/credits", label: t("footer.credits") },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="inline-flex min-h-12 items-center text-sm text-parchment transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="space-y-4">
            <p className="font-stamp text-sm uppercase tracking-[0.08em] text-brass">{t("footer.connect")}</p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[hsl(var(--brass)/0.35)] bg-[hsl(var(--leather-raised))] text-parchment"
                >
                  <social.icon size={18} />
                </a>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 text-sm text-parchment">
              <MapPin size={16} className="mt-0.5 shrink-0 text-primary" />
              <span>{t("footer.place")}</span>
            </div>
          </div>

          <div className="space-y-4">
            <p className="font-stamp text-sm uppercase tracking-[0.08em] text-brass">{t("footer.share")}</p>
            <ShareButtons variant="compact" />
            <p className="mt-2 text-xs text-muted-foreground">{t("footer.invite")}</p>
          </div>
        </div>

        <div className="border-t border-[hsl(var(--brass)/0.25)] pt-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="vintage-note text-parchment">{t("footer.motto")}</p>
            <p className="text-sm text-parchment">
              © {new Date().getFullYear()} SoulRide. {t("footer.made")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
