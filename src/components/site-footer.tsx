"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { withLocale, splitLocaleFromPath } from "@/lib/i18n";
import { t } from "@/lib/dictionary";
import { CONSENT_TEXT } from "@/data/consent-text";
import { openCookiePreferences } from "@/lib/consent";
import { RecensioniBadge } from "@/components/recensioni-badge";
import { VillaLogoLink } from "@/components/villa-logo-link";
import { useNow } from "@/hooks/use-now";
import { VILLA_ADDRESS, VILLA_MAPS_URL } from "@/data/villa";
import { LAMORA_LOGO_WHITE_SMALL } from "@/data/logos";

const ADDRESS = "Via Fonte Citerna, 7 — 06081 Assisi (PG)";
const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Agriturismo La Mora, Via Fonte Citerna 7, 06081 Assisi PG");
const PHONE_TEL = "tel:+393934363917";
const PHONE_DISPLAY = "393 4363917";
const WHATSAPP_URL = "https://wa.me/393934363917";
const WHATSAPP_DISPLAY = "WhatsApp 393 4363917";
const EMAIL = "agriturismolamora@gmail.com";
const FACEBOOK_URL = "https://www.facebook.com/p/Agriturismo-la-Mora-di-Assisi-100066662774182/";

/* Credito del sito: il link è solo sul nome. */
const CREDIT: Record<Locale, string> = {
  it: "Realizzato da",
  en: "Website by",
  fr: "Site réalisé par",
  de: "Website von",
};
const CREDIT_URL = "https://agriasystem.com";

/* Stesso ordine della nav dell'header (site-header.tsx): La Mora, Alloggi,
   Territorio, Esperienze, Offerte, Recensioni, Contatti, Villa Relax sempre
   ultima. Il Blog (non in nav) sta subito dopo Territorio, il suo tema;
   le sottovoci elencate qui seguono la loro voce (Ristorante convenzionato
   dopo La Mora, Vacanza con animali e in famiglia dopo Alloggi). */
function getNav(locale: Locale) {
  return [
    { label: t("nav", "laMora", locale), href: withLocale(locale, "/chi-siamo/") },
    { label: t("nav", "ristoranteConvenzionato", locale), href: withLocale(locale, "/ristorante-convenzionato/") },
    { label: t("nav", "alloggi", locale), href: withLocale(locale, "/alloggi/") },
    { label: t("nav", "vacanzaAnimali", locale), href: withLocale(locale, "/vacanza-con-animali/") },
    { label: t("nav", "vacanzaFamiglia", locale), href: withLocale(locale, "/vacanza-in-famiglia/") },
    { label: t("nav", "territorio", locale), href: withLocale(locale, "/territorio/") },
    { label: t("nav", "blog", locale), href: withLocale(locale, "/blog/") },
    { label: t("nav", "esperienze", locale), href: withLocale(locale, "/agriturismo-famiglie-ad-assisi-e-dintorni/") },
    { label: t("nav", "offerte", locale), href: withLocale(locale, "/offerte/") },
    { label: t("nav", "recensioni", locale), href: withLocale(locale, "/#section-reviews") },
    { label: t("nav", "contatti", locale), href: withLocale(locale, "/#section-map") },
    { label: t("nav", "villaRelax", locale), href: withLocale(locale, "/villa-relax-assisi/") },
  ];
}

function Icon({ children, fill = false }: { children: ReactNode; fill?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill={fill ? "currentColor" : "none"}
      stroke={fill ? undefined : "currentColor"}
      strokeWidth={fill ? undefined : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const PinIcon = () => (
  <Icon>
    <path d="M12 21s-6.5-5.4-6.5-11a6.5 6.5 0 0 1 13 0c0 5.6-6.5 11-6.5 11Z" />
    <circle cx="12" cy="10" r="2.3" />
  </Icon>
);
const PhoneIcon = () => (
  <Icon>
    <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1.1-.2 1.2.4 2.5.6 3.8.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.4c.6 0 1 .4 1 1 0 1.3.2 2.6.6 3.8.1.4 0 .8-.2 1.1L6.6 10.8Z" />
  </Icon>
);
const MailIcon = () => (
  <Icon>
    <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" />
    <path d="m4 7 8 6 8-6" />
  </Icon>
);
const WhatsAppIcon = () => (
  <Icon fill>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.39 1.26 4.81L2 22l5.4-1.42a9.86 9.86 0 0 0 4.64 1.18h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2Zm5.8 14.03c-.24.68-1.4 1.3-1.93 1.37-.5.07-1.02.1-3.31-.75-2.79-1.04-4.59-3.9-4.73-4.08-.14-.19-1.13-1.5-1.13-2.86 0-1.36.71-2.03.97-2.3.24-.26.55-.33.73-.33h.53c.17 0 .4-.03.62.48.24.55.8 1.91.87 2.05.07.14.11.3.02.49-.09.19-.14.3-.28.46-.14.16-.29.36-.42.48-.14.14-.28.29-.12.57.16.28.71 1.18 1.53 1.91 1.05.94 1.94 1.24 2.22 1.38.28.14.44.12.6-.07.16-.19.68-.79.87-1.06.19-.28.37-.23.62-.14.26.09 1.63.77 1.9.91.28.14.46.21.53.33.07.12.07.68-.17 1.36Z" />
  </Icon>
);
const FacebookIcon = () => (
  <Icon fill>
    <path d="M14 9.5V7.8c0-.8.5-1 .9-1H16V4h-2.2C11.6 4 11 5.8 11 7.3v2.2H9v3h2v8h3v-8h2.2l.3-3H14Z" />
  </Icon>
);
const ArrowUpIcon = () => (
  <Icon>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Icon>
);

const HEADING = "text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/60";
const SOCIAL = "flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-gold hover:text-gold";
const CONTACT = "flex items-start gap-3 text-cream/80 transition-colors hover:text-cream";

/* Footer scuro (continua l'olive-950 del pannello mappa sopra). Riordinato
   su richiesta del titolare ("caotico, tutto sembra messo sparso"): tre
   blocchi con un titoletto ciascuno — marchio e social, menu, contatti con
   icone — poi le recensioni e la riga legale. Allineato a sinistra su
   telefono (prima era tutto centrato e impilato), tre colonne da lg in su.
   In fondo il credito del sito (Agria System), voluto dal titolare: 12px,
   contrasto AA sul fondo scuro; gli elementi fissi (barra Prenota,
   Richiesta, chat) si dissolvono vicino al footer e non lo coprono.
   "Preferenze cookie": presente in TUTTE le pagine, apre lo stesso
   pannello del banner (vedi cookie-consent-manager.tsx) tramite un evento
   globale. "Torna su": qui dentro perché il pulsante fisso si dissolve
   vicino al footer, come gli altri elementi fissi (back-to-top.tsx). */
export function SiteFooter({ locale, buildYear }: { locale: Locale; buildYear: number }) {
  const nav = getNav(locale);
  const consentText = CONSENT_TEXT[locale];
  // Confine La Mora <-> Villa Relax: due account bed-and-breakfast.it
  // separati, due script del widget camere (rooms-widget-script.tsx). Un
  // link che attraversa questo confine deve forzare una navigazione piena
  // (<a>, non <Link>), altrimenti lo script si smonta/rimonta a pagina
  // già caricata e document.write() cancella la pagina.
  const pathname = usePathname();
  const { path: barePath } = splitLocaleFromPath(pathname ?? "/");
  const onVillaPage = barePath.startsWith("/villa-relax-assisi");
  // Le pagine sono statiche: calcolare l'anno qui con new Date() durante il
  // render darebbe un errore di hydration dal 1° gennaio fino al deploy
  // successivo. Si parte dall'anno della build e si passa a quello del
  // browser dopo il mount (useNow).
  const now = useNow();
  const year = now === null ? buildYear : new Date(now).getFullYear();

  function scrollToTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  const logo = (
    <Image src={LAMORA_LOGO_WHITE_SMALL} alt="Agriturismo La Mora" width={140} height={105} unoptimized className="h-auto w-[100px] sm:w-[112px]" />
  );
  const logoLabel = `Agriturismo La Mora — ${t("nav", "torna", locale)}`;

  return (
    <footer id="site-footer" className="bg-olive-950 pb-8 pt-14 text-cream sm:pt-16 lg:pt-20">
      <div className="mx-auto max-w-[1300px] px-6 sm:px-10">
        <div className="grid gap-x-12 gap-y-11 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1.1fr]">
          {/* Marchio + social */}
          <div className="sm:col-span-2 lg:col-span-1">
            {/* Pagine Villa: logo Villa Relax al posto di quello di La Mora. */}
            {onVillaPage ? (
              <VillaLogoLink
                href={withLocale(locale, "/villa-relax-assisi/")}
                width={120}
                height={99}
                className="inline-block"
                imgClassName="h-auto w-[104px] sm:w-[120px]"
              />
            ) : (
              <Link href={withLocale(locale, "/")} aria-label={logoLabel} className="inline-block">
                {logo}
              </Link>
            )}
            <p className={`mt-7 ${HEADING}`}>{t("nav", "seguici", locale)}</p>
            <div className="mt-3 flex gap-3">
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Facebook Agriturismo La Mora" className={SOCIAL}>
                <FacebookIcon />
              </a>
            </div>
          </div>

          {/* Menu */}
          <nav aria-label={t("footer", "linkUtili", locale)}>
            <p className={HEADING}>{t("footer", "linkUtili", locale)}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3.5">
              {nav.map((item) => {
                const targetIsVilla = item.href.includes("/villa-relax-assisi");
                const crossesBoundary = targetIsVilla !== onVillaPage;
                const linkClassName = "font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-cream/75 transition-colors hover:text-cream";
                return (
                  <li key={item.href}>
                    {crossesBoundary ? (
                      <a href={item.href} className={linkClassName}>
                        {item.label}
                      </a>
                    ) : (
                      <Link href={item.href} className={linkClassName}>
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Contatti */}
          <div>
            <p className={HEADING}>{t("nav", "contatti", locale)}</p>
            <address className="mt-4 space-y-3 text-[13px] not-italic leading-[1.5]">
              <a href={onVillaPage ? VILLA_MAPS_URL : MAPS_URL} target="_blank" rel="noopener noreferrer" className={CONTACT}>
                <span className="mt-0.5 shrink-0 text-cream/45"><PinIcon /></span>
                <span>{onVillaPage ? VILLA_ADDRESS : ADDRESS}</span>
              </a>
              <a href={PHONE_TEL} className={CONTACT}>
                <span className="mt-0.5 shrink-0 text-cream/45"><PhoneIcon /></span>
                <span>{PHONE_DISPLAY}</span>
              </a>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={CONTACT}>
                <span className="mt-0.5 shrink-0 text-cream/45"><WhatsAppIcon /></span>
                <span>{WHATSAPP_DISPLAY}</span>
              </a>
              <a href={`mailto:${EMAIL}`} className={CONTACT}>
                <span className="mt-0.5 shrink-0 text-cream/45"><MailIcon /></span>
                <span className="break-all">{EMAIL}</span>
              </a>
            </address>
          </div>
        </div>

        {/* Badge recensioni: account Villa Relax sulle pagine Villa, La Mora
            ovunque altro (stesso confine onVillaPage dei link qui sopra). */}
        <div className="mt-12 border-t border-cream/10 pt-8">
          <RecensioniBadge struttura={onVillaPage ? "villa" : "lamora"} locale={locale} />
        </div>

        {/* Riga legale */}
        <div className="mt-8 flex flex-col gap-4 border-t border-cream/10 pt-6 text-[11px] leading-[1.6] text-cream/50 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <p>
            AZ. AGR. LA MORA DI MAZZOLI GIUSEPPINA E PAOLO SOC. SEMP. AGRICOLA — P.IVA 03900200548 — CIN IT054001B501006646
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
            <Link href={withLocale(locale, "/privacy/")} className="hover:text-cream/80">
              {t("footer", "privacy", locale)}
            </Link>
            <Link href={withLocale(locale, "/cookie-policy/")} className="hover:text-cream/80">
              {t("footer", "cookie", locale)}
            </Link>
            <button type="button" onClick={openCookiePreferences} className="underline decoration-cream/30 underline-offset-4 hover:text-cream/80">
              {consentText.footerLink}
            </button>
            <span>© {year} Agriturismo La Mora</span>
            <button type="button" onClick={scrollToTop} className="inline-flex items-center gap-1.5 text-cream/70 transition-colors hover:text-cream">
              <ArrowUpIcon />
              {t("common", "tornaSu", locale)}
            </button>
          </div>
        </div>

        <p className="mt-5 text-[12px] leading-[1.6] text-cream/70">
          {CREDIT[locale]}{" "}
          <a
            href={CREDIT_URL}
            target="_blank"
            rel="noopener"
            className="text-cream underline decoration-cream/40 underline-offset-4 transition-colors hover:decoration-cream"
          >
            Agria System
          </a>
        </p>
      </div>
    </footer>
  );
}
