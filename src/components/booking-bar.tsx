"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type RefObject } from "react";
import { BookingCalendarDialog, CloseGlyph } from "@/components/booking-calendar-dialog";
import { BookingModalButton } from "@/components/booking-modal-button";
import { BookingNotice } from "@/components/booking-notice";
import { CancellationLine } from "@/components/cancellation-line";
import { ChildAges, StayFields } from "@/components/stay-fields";
import { BOOKING_TEXT } from "@/data/booking-text";
import { t } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { splitLocaleFromPath } from "@/lib/i18n";
import { openRoomsWidget } from "@/lib/rrp-widget";
import { engineParams, getStay, openCalendar, openRequest, useStay } from "@/lib/stay-store";
import s from "./booking-bar.module.css";

/* Barra di prenotazione fissa in basso (dicembre 2026): stesso funzionamento
   di quella di villaassisi.it, con la grafica di La Mora. Sostituisce il
   vecchio "Prenota ora" in basso e quello dell'header.

   - Computer (da 1100px): una riga con arrivo, partenza, adulti, bambini,
     "Verifica disponibilità", "Richiedi senza impegno" e la riga della
     cancellazione. Se in pagina c'è un riquadro con le date
     (`data-booking-box`, oggi quello della home), quando si vede il riquadro
     la barra non c'è; quando esce dallo schermo la barra ne prende il posto.
   - Telefono e tablet: "Verifica disponibilità" (apre il pannello con date e
     ospiti), WhatsApp e la riga della cancellazione. Si ritira quando in
     pagina si vedono già un pulsante uguale e la sua riga (`data-actions`).
   - La sua altezza vera sta in --booking-bar-h su <html>: la usano il footer
     e i pulsanti flottanti (globals.css) per non finirci sotto.
   - Il motore si apre solo dopo l'avviso sui cookie: scritto nel pannello,
     oppure nella finestra di BookingCalendarDialog. */

/* Pagine senza prenotazione diretta di un soggiorno (voucher regalo /
   redirect esterno; Villa Relax si prenota sul suo sito, villaassisi.it):
   niente barra, né etichetta "Offerte in corso!" nell'header. */
export const NO_DIRECT_BOOKING_PATHS = ["/offerte/cofanetti-regalo", "/offerte/smartbox", "/villa-relax-assisi"];

const WHATSAPP_HREF = "https://wa.me/393934363917";
const DESKTOP = "(min-width: 1100px)";
const MOVE_MS = 350;
const MOVE_EASING = "cubic-bezier(0.2, 0.7, 0.2, 1)";
/* Sotto questa parte visibile il riquadro diventa barra; sopra l'altra torna
   riquadro. Due soglie, così al confine non lampeggia. */
const LEAVE = 0.3;
const RETURN = 0.45;
const HEADER_H = 88;

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.39 1.26 4.81L2 22l5.4-1.42a9.86 9.86 0 0 0 4.64 1.18h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2Zm5.8 14.03c-.24.68-1.4 1.3-1.93 1.37-.5.07-1.02.1-3.31-.75-2.79-1.04-4.59-3.9-4.73-4.08-.14-.19-1.13-1.5-1.13-2.86 0-1.36.71-2.03.97-2.3.24-.26.55-.33.73-.33h.53c.17 0 .4-.03.62.48.24.55.8 1.91.87 2.05.07.14.11.3.02.49-.09.19-.14.3-.28.46-.14.16-.29.36-.42.48-.14.14-.28.29-.12.57.16.28.71 1.18 1.53 1.91 1.05.94 1.94 1.24 2.22 1.38.28.14.44.12.6-.07.16-.19.68-.79.87-1.06.19-.28.37-.23.62-.14.26.09 1.63.77 1.9.91.28.14.46.21.53.33.07.12.07.68-.17 1.36Z" />
    </svg>
  );
}

function visiblePart(box: HTMLElement): number {
  const r = box.getBoundingClientRect();
  return Math.max(0, Math.min(r.bottom, window.innerHeight) - Math.max(r.top, HEADER_H)) / r.height;
}

/* Transform che porta il rettangolo `from` su `to`: primo passo del FLIP. Il
   viaggio si accorcia se il riquadro è lontano fuori schermo. */
function toward(from: DOMRect, to: DOMRect): string {
  const limit = window.innerHeight * 0.6;
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = Math.max(-limit, Math.min(limit, to.top + to.height / 2 - (from.top + from.height / 2)));
  return `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${Math.min(1.1, to.width / from.width).toFixed(3)})`;
}

/* Computer: scambio fra il riquadro della pagina e la barra. */
function useBoxSwap(bar: RefObject<HTMLDivElement | null>, pathname: string | null) {
  useEffect(() => {
    const root = document.documentElement;
    const desktop = window.matchMedia(DESKTOP);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let box: HTMLElement | null = null;
    let inBar: boolean | null = null;
    let frame = 0;

    const release = () => {
      box?.removeAttribute("data-away");
      box?.removeAttribute("inert");
    };
    const apply = (next: boolean) => {
      root.toggleAttribute("data-booking-bar", next);
      box?.toggleAttribute("data-away", next);
      box?.toggleAttribute("inert", next);
    };
    const swap = (next: boolean, animate: boolean) => {
      const el = bar.current;
      inBar = next;
      if (!animate || !el || !box) return apply(next);
      const options = { duration: MOVE_MS, easing: MOVE_EASING };
      const still = reduced.matches;
      const shrink = still ? "none" : "scale(0.97)";
      const travel = still ? "none" : toward(el.getBoundingClientRect(), box.getBoundingClientRect());
      const shown = { opacity: 1, filter: "blur(0px)", transform: "none" };
      const gone = (transform: string) => ({ opacity: 0, filter: still ? "blur(0px)" : "blur(6px)", transform });
      apply(next);
      if (next) {
        box.animate([shown, gone(shrink)], options);
        el.animate([gone(travel), shown], options);
      } else {
        el.animate(
          [
            { ...shown, visibility: "visible" },
            { ...gone(travel), visibility: "visible" },
          ],
          options,
        );
        box.animate([gone(shrink), shown], options);
      }
    };

    const update = () => {
      frame = 0;
      const found = desktop.matches ? document.querySelector<HTMLElement>("main [data-booking-box]") : null;
      const changed = found !== box;
      if (changed) {
        release();
        box = found;
      }
      if (!box) {
        if (inBar !== true) swap(true, false);
        return;
      }
      const part = visiblePart(box);
      const next = part < (inBar === false && !changed ? LEAVE : RETURN);
      if (changed) return swap(next, false);
      if (next !== inBar) swap(next, true);
    };
    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    // La pagina nuova può disegnarsi un attimo dopo il cambio di indirizzo.
    const mutations = new MutationObserver(request);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      mutations.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      release();
      root.removeAttribute("data-booking-bar");
    };
  }, [bar, pathname]);
}

/* Telefono e tablet: `data-withdrawn` sulla barra quando in pagina si vedono
   insieme il pulsante e la riga della cancellazione di un `data-actions`. */
function useWithdraw(bar: RefObject<HTMLDivElement | null>, pathname: string | null) {
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const groups = new Map<Element, readonly [Element, Element]>();
    const apply = () => {
      const el = bar.current;
      if (!el) return;
      const away = [...groups].some(([group, [button, line]]) => group.isConnected && seen.get(button) && seen.get(line));
      // Chi è nella barra con la tastiera non la perde.
      if (away && el.contains(document.activeElement)) return;
      el.toggleAttribute("data-withdrawn", away);
      el.toggleAttribute("inert", away);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) seen.set(entry.target, entry.isIntersecting && entry.intersectionRatio > 0.9);
        apply();
      },
      { threshold: [0, 0.95], rootMargin: "-60px 0px 0px 0px" },
    );
    const search = () => {
      for (const group of document.querySelectorAll("main [data-actions]")) {
        if (groups.has(group)) continue;
        const button = group.querySelector("button.booking-sheen");
        const line = group.querySelector("[data-cancellation-line]");
        if (!button || !line) continue;
        groups.set(group, [button, line]);
        observer.observe(button);
        observer.observe(line);
      }
    };
    search();
    let timer = 0;
    const mutations = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(search, 200);
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      mutations.disconnect();
      observer.disconnect();
    };
  }, [bar, pathname]);
}

export function BookingBar({ locale }: { locale: Locale }) {
  const { path } = splitLocaleFromPath(usePathname() ?? "/");
  const hidden = NO_DIRECT_BOOKING_PATHS.some((p) => path.startsWith(p));
  return (
    <>
      {!hidden && <Bar locale={locale} />}
      {/* Sempre montata: la chiama anche la chat ("vai alla prenotazione"). */}
      <BookingCalendarDialog locale={locale} />
    </>
  );
}

function Bar({ locale }: { locale: Locale }) {
  const text = BOOKING_TEXT[locale];
  const pathname = usePathname();
  const desktopBar = useRef<HTMLDivElement>(null);
  const compactBar = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const stay = useStay();
  useBoxSwap(desktopBar, pathname);
  useWithdraw(compactBar, pathname);

  useEffect(() => {
    const root = document.documentElement;
    const bars = [desktopBar.current, compactBar.current].filter((el) => el !== null);
    // Delle due versioni una è sempre display: none, quindi alta 0.
    const measure = () => {
      const height = Math.max(...bars.map((el) => el.offsetHeight));
      root.style.setProperty("--booking-bar-h", `${height}px`);
    };
    const observer = new ResizeObserver(measure);
    bars.forEach((el) => observer.observe(el));
    measure();
    return () => {
      observer.disconnect();
      root.style.removeProperty("--booking-bar-h");
    };
  }, []);

  const closeSheet = () => sheet.current?.close();

  return (
    <>
      <div ref={desktopBar} className={s.desktop} role="region" aria-label={text.check} data-bar="desktop">
        {stay.ages.length > 0 && (
          <div className={s.above}>
            <ChildAges locale={locale} />
          </div>
        )}
        <form
          className={s.row}
          onSubmit={(e) => {
            e.preventDefault();
            openCalendar();
          }}
        >
          <StayFields locale={locale} />
          <BookingModalButton submit className={s.primary}>
            {text.check}
          </BookingModalButton>
          <button type="button" aria-haspopup="dialog" className={s.secondary} onClick={openRequest}>
            {text.request}
          </button>
          <CancellationLine locale={locale} className={s.cancellation} />
        </form>
      </div>

      <div ref={compactBar} className={s.compact} role="region" aria-label={text.check} data-bar="compact">
        <div className={s.pair}>
          <BookingModalButton onActivate={() => sheet.current?.showModal()} className={s.primary}>
            {text.check}
          </BookingModalButton>
          <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" aria-label={t("booking", "whatsappAgriturismo", locale)} className={s.whatsapp}>
            <WhatsAppIcon />
          </a>
        </div>
        <CancellationLine locale={locale} className={s.cancellation} />
      </div>

      <dialog
        ref={sheet}
        className={s.sheet}
        aria-labelledby="booking-sheet-title"
        data-booking-sheet
        onClick={(e) => {
          if (e.target === sheet.current) closeSheet();
        }}
      >
        <div className={s.head}>
          <h2 id="booking-sheet-title">{text.check}</h2>
          <button type="button" aria-label={t("nav", "chiudi", locale)} onClick={closeSheet}>
            <CloseGlyph />
          </button>
        </div>
        <form
          className={s.body}
          onSubmit={(e) => {
            e.preventDefault();
            // Chiuso prima: il focus torna alla barra, e da lì alla modale.
            closeSheet();
            openRoomsWidget(engineParams(getStay()));
          }}
        >
          <div className={s.columns}>
            <StayFields locale={locale} />
          </div>
          <ChildAges locale={locale} />
          <BookingModalButton submit className={s.primary}>
            {text.check}
          </BookingModalButton>
          <button
            type="button"
            aria-haspopup="dialog"
            className={s.secondary}
            onClick={() => {
              closeSheet();
              openRequest();
            }}
          >
            {text.request}
          </button>
          <CancellationLine locale={locale} onNavigate={closeSheet} className={s.cancellation} />
          {stay.ages.length > 0 && <p className={s.note}>{text.childrenNote}</p>}
          <BookingNotice locale={locale} onLeave={closeSheet} className={s.notice} />
        </form>
      </dialog>
    </>
  );
}
