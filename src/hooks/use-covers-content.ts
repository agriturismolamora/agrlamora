"use client";

import { useEffect, useState, type RefObject } from "react";

const CONTROLS = "button, input, select, textarea, summary, [role='button'], a";
/* Un link più alto di così è una card con foto: conta solo il suo testo. */
const CONTROL_MAX_HEIGHT = 90;
const SETTLE_MS = 250;

function intersects(a: DOMRect, b: DOMRect) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/* Sotto il riquadro c'è un pulsante, un campo o del testo della pagina? */
function coversContent(el: HTMLElement): boolean {
  const main = document.getElementById("main");
  const box = el.getBoundingClientRect();
  if (!main || box.width === 0) return false;
  const seen = new Set<Element>();
  for (const x of [0, 0.5, 1]) {
    for (const y of [0, 0.5, 1]) {
      const under = document
        .elementsFromPoint(box.left + 1 + (box.width - 2) * x, box.top + 1 + (box.height - 2) * y)
        .find((node) => main.contains(node));
      if (!under || seen.has(under)) continue;
      seen.add(under);
      const control = under.closest(CONTROLS);
      if (control && control.getBoundingClientRect().height <= CONTROL_MAX_HEIGHT) return true;
      for (const node of under.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        if ([...range.getClientRects()].some((rect) => intersects(rect, box))) return true;
      }
    }
  }
  return false;
}

/* Per un pulsante fisso sul telefono (sotto 768px): true mentre starebbe sopra
   testo o pulsanti della pagina. Scorrendo si toglie subito, e torna quando la
   pagina è ferma e sotto c'è spazio. */
export function useCoversContent(ref: RefObject<HTMLElement | null>): boolean {
  const [covers, setCovers] = useState(false);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 767px)");
    let frame = 0;
    let settle = 0;
    const now = () => phone.matches && ref.current !== null && coversContent(ref.current);
    const later = (ms: number) => {
      window.clearTimeout(settle);
      settle = window.setTimeout(() => setCovers(now()), ms);
    };
    const onScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          if (now()) setCovers(true);
        });
      }
      later(SETTLE_MS);
    };
    // Un clic può aprire una risposta o una scheda proprio lì sotto.
    const onClick = () => later(500);
    later(SETTLE_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("click", onClick);
    return () => {
      window.clearTimeout(settle);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("click", onClick);
    };
  }, [ref]);

  return covers;
}
