/**
 * CONTROLLO IN WEBKIT (il motore di Safari): `npm run controllo-webkit`.
 * Copiato dallo script di Villa Relax (dicembre 2026) e adattato a La Mora.
 *
 * Sulla build già fatta (`npm run build`; con `--build` la fa lui) avvia
 * `next start` sulla porta 3171 (la villa usa la 3170), apre in WebKit la
 * home, /in-breve/, una scheda alloggio, le offerte e i contatti (con
 * `--tutte` tutte le pagine della sitemap), come un iPhone 13 (390 × 844) e
 * un iPhone SE (375 × 667), e per ogni pagina segnala:
 *   - lo scorrimento orizzontale e gli elementi che escono dallo schermo;
 *   - gli elementi toccabili sovrapposti;
 *   - le aree toccabili sotto 44 × 44 px (i collegamenti dentro una frase no:
 *     sono testo, WCAG 2.5.8 li esclude);
 *   - i campi con il testo sotto 16 px (iOS ingrandisce la pagina al tocco).
 * Poi apre e fotografa il menu, il pannello «Verifica disponibilità» della
 * barra (anche con le date scelte), la finestra della richiesta e quella del
 * calendario con l'avviso sui cookie: le richieste verso altri siti sono
 * bloccate, e se ne parte una dopo il primo clic e prima del secondo è un
 * errore. Dentro ogni finestra aperta vale lo stesso controllo.
 *
 * Gli scatti vanno in .scatti/webkit/ (fuori da Git). Alla fine il server si
 * ferma sempre. Esce con 1 se ha trovato qualcosa.
 *
 * Opzioni: --build, --tutte, --solo /,/in-breve/ (solo queste pagine), --porta N.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { devices, webkit } from "playwright";

const RADICE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const valore = (n) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const PORTA = Number(valore("porta") ?? process.env.PORTA_WEBKIT ?? 3171);
const BASE = `http://localhost:${PORTA}`;
const CARTELLA = join(RADICE, ".scatti/webkit");
/* Le pagine di base. «/contatti/» è il vecchio indirizzo: porta a /#section-map. */
const PAGINE = ["/", "/in-breve/", "/alloggi/gemelli/", "/offerte/", "/offerte/offerte-in-corso/", "/contatti/"];
const AGGIUNTE = ["/in-breve/"];
const TOCCO_MIN = 44;
/* Nel giro delle pagine il banner dei cookie non deve coprire la pagina: si
   entra con il consenso «solo necessari», nella versione attuale letta da
   src/lib/consent.ts. Il banner si controlla a parte, tra le finestre. */
const VERSIONE_CONSENSO = readFileSync(join(RADICE, "src/lib/consent.ts"), "utf8").match(/CONSENT_VERSION = "([^"]+)"/)?.[1] ?? "0";
const CONSENSO_NECESSARI = encodeURIComponent(
  JSON.stringify({ version: VERSIONE_CONSENSO, timestamp: Date.now(), categories: { necessary: true, functional: false, analytics: false, marketing: false }, via: "banner-custom" }),
);
const TESTO_CAMPO_MIN = 16;

const TELEFONI = [
  { nome: "iphone-13", base: devices["iPhone 13"], viewport: { width: 390, height: 844 } },
  { nome: "iphone-se", base: devices["iPhone SE"], viewport: { width: 375, height: 667 } },
];

/* ------------------------------------------------------------ il server */
const next = join(RADICE, "node_modules/next/dist/bin/next");
if (process.argv.includes("--build")) {
  const b = spawnSync(process.execPath, [next, "build"], { cwd: RADICE, stdio: "inherit" });
  if (b.status !== 0) process.exit(b.status ?? 1);
}
if (!existsSync(join(RADICE, ".next/BUILD_ID"))) {
  console.error("controllo-webkit: manca la build. Prima `npm run build` (o --build).");
  process.exit(1);
}
rmSync(CARTELLA, { recursive: true, force: true });
mkdirSync(CARTELLA, { recursive: true });

const server = spawn(process.execPath, [next, "start", "-p", String(PORTA)], { cwd: RADICE, stdio: ["ignore", "ignore", "ignore"] });
const fermaServer = () => {
  if (server.exitCode !== null) return;
  if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(server.pid), "/t", "/f"], { stdio: "ignore" });
  else server.kill("SIGTERM");
};
process.on("exit", fermaServer);
process.on("SIGINT", () => process.exit(130));

async function aspettaServer() {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(`${BASE}/`)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`il server non risponde sulla porta ${PORTA}`);
}

/** Apre una pagina e aspetta che sia carica (il primo colpo al server, a freddo, può essere lento). */
async function vai(pagina, percorso) {
  await pagina.goto(BASE + percorso, { waitUntil: "domcontentloaded", timeout: 30000 });
  await pagina.waitForLoadState("load", { timeout: 30000 }).catch(() => {});
}

/**
 * Le richieste a terzi si bloccano (e si contano in `terzi`). Nell'HTML delle
 * pagine le <source> dei <video> ricevono un tipo che nessun browser legge:
 * il WebKit di Playwright per Windows non ha il motore multimediale, e un
 * video webm/mp4 tiene fermo per sempre l'evento "load" (verificato il
 * 23/12/2026); con la pagina mai "caricata" anche le fotografie restano in
 * attesa dei caratteri. Togliere le <source> invece cambierebbe la struttura
 * e React segnalerebbe un errore di hydration (#418) che su Safari non c'è.
 * Su Safari vero il video si carica. I video sono aria-hidden e non si
 * toccano: per questo controllo non cambia nulla.
 */
async function instrada(contesto, terzi = []) {
  await contesto.route("**/*", async (r) => {
    const richiesta = r.request();
    if (new URL(richiesta.url()).hostname !== "localhost") {
      terzi.push(richiesta.url());
      return r.abort();
    }
    if (richiesta.resourceType() !== "document") return r.continue();
    const risposta = await r.fetch({ maxRedirects: 0 });
    if (risposta.status() >= 300 && risposta.status() < 400) return r.continue();
    const html = (await risposta.text()).replace(/(<video[^>]*>)([\s\S]*?)(<\/video>)/g, (_, a, dentro, z) => a + dentro.replace(/type="video\/[^"]*"/g, 'type="video/x-nessuno"') + z);
    return r.fulfill({ response: risposta, body: html });
  });
}

/* --------------------------------------------- il controllo, nella pagina */
/**
 * Gira dentro la pagina. `radice` è il punto da cui cercare (la pagina o una
 * finestra aperta). Restituisce un elenco di problemi in parole.
 */
function controllaNellaPagina({ selettoreRadice, toccoMin, testoMin }) {
  const radice = selettoreRadice ? document.querySelector(selettoreRadice) : document.body;
  if (!radice) return [`manca ${selettoreRadice}`];
  const vw = document.documentElement.clientWidth;
  const problemi = [];
  const percorso = (el) => {
    const parti = [];
    for (let p = el; p && p !== document.body && parti.length < 4; p = p.parentElement) {
      parti.unshift(p.id ? `${p.tagName.toLowerCase()}#${p.id}` : p.getAttribute("aria-label") ? `${p.tagName.toLowerCase()}[${p.getAttribute("aria-label").slice(0, 20)}]` : p.tagName.toLowerCase());
    }
    return parti.join(" > ");
  };
  const nome = (el) => {
    const t = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("title") || el.getAttribute("name") || "").trim().replace(/\s+/g, " ").slice(0, 40);
    const id = el.id ? `#${el.id}` : "";
    const cls = typeof el.className === "string" && el.className ? `.${el.className.split(" ")[0].replace(/_[a-z0-9]{5,}$/i, "")}` : "";
    return `<${el.tagName.toLowerCase()}${id}${cls}>${t ? ` «${t}»` : ""}`;
  };
  const visibile = (el) => {
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    if (el.closest("[inert], [aria-hidden='true'], dialog:not([open])")) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    // Testo per i lettori di schermo (1 px, ritagliato).
    const cs = getComputedStyle(el);
    if (cs.clip === "rect(0px, 0px, 0px, 0px)" || cs.clipPath === "inset(50%)") return false;
    return true;
  };
  // Un antenato che ritaglia in orizzontale (una fila che scorre) e sta nello schermo: dentro, uscire è normale.
  const ritagliatoNelloSchermo = (el) => {
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      if (getComputedStyle(p).overflowX === "visible") continue;
      const rc = p.getBoundingClientRect();
      if (rc.right <= vw + 1 && rc.left >= -1) return true;
    }
    return false;
  };
  const fisso = (el) => {
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      const pos = getComputedStyle(p).position;
      if (pos === "fixed" || pos === "sticky") return p;
      if (p.tagName === "DIALOG" && p.open) return p;
    }
    return null;
  };

  // 1. Scorrimento orizzontale ed elementi fuori dallo schermo.
  if (!selettoreRadice) {
    const sw = document.documentElement.scrollWidth;
    if (sw > vw + 1) problemi.push(`scorrimento orizzontale: la pagina è larga ${sw} px, lo schermo ${vw}`);
  }
  const fuori = [];
  for (const el of radice.querySelectorAll("*")) {
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
    if (!visibile(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right <= vw + 1 && r.left >= -1) continue;
    if (ritagliatoNelloSchermo(el)) continue; // esce dal suo contenitore, non dallo schermo
    // Basta il più esterno: i figli escono con lui.
    if (fuori.some((f) => f.contains(el))) continue;
    fuori.push(el);
  }
  for (const el of fuori.slice(0, 8)) {
    const r = el.getBoundingClientRect();
    problemi.push(`fuori dallo schermo: ${nome(el)} da ${Math.round(r.left)} a ${Math.round(r.right)} px (schermo ${vw})`);
  }

  // 2 e 3. Gli elementi toccabili.
  const toccabili = [...radice.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [tabindex]:not([tabindex='-1'])")].filter(
    (el) => visibile(el) && !el.disabled,
  );
  // Un link, o un pulsante che sembra un link, in mezzo a una frase.
  const dentroUnaFrase = (el) => {
    if (el.tagName !== "A" && el.tagName !== "BUTTON") return false;
    const cs = getComputedStyle(el);
    // Un <button> è inline-block di suo: conta come testo se non ha uno stile da pulsante (flex, bordo, sfondo).
    const daPulsante = el.tagName === "BUTTON" && (cs.display !== "inline-block" || parseFloat(cs.borderTopWidth) > 0 || cs.backgroundColor !== "rgba(0, 0, 0, 0)");
    if (daPulsante || !cs.display.startsWith("inline") || cs.display === "inline-flex" || (el.tagName === "A" && cs.display === "inline-block")) return false;
    const blocco = el.parentElement?.closest("p, li, dd, td, figcaption, span");
    if (!blocco) return false;
    const testoFuori = blocco.textContent.replace(el.textContent, "").trim();
    return testoFuori.length > 0;
  };
  const piccoli = [];
  for (const el of toccabili) {
    if (dentroUnaFrase(el)) continue;
    // I campi che stanno in un'etichetta: si tocca l'etichetta intera.
    const r = el.getBoundingClientRect();
    let w = r.width;
    let h = r.height;
    // Un ::before o ::after in posizione assoluta allarga l'area che si tocca (il logo dell'header, per esempio).
    for (const quale of ["::before", "::after"]) {
      const ps = getComputedStyle(el, quale);
      if (ps.content === "none" || ps.position !== "absolute" || ps.pointerEvents === "none") continue;
      const lato = (v) => (v.endsWith("px") ? parseFloat(v) : 0);
      w = Math.max(w, r.width - lato(ps.left) - lato(ps.right));
      h = Math.max(h, r.height - lato(ps.top) - lato(ps.bottom));
    }
    // I campi con la loro etichetta: si tocca l'etichetta intera (porta al campo).
    if (el.matches("input, select, textarea")) {
      const l = el.closest("label") ?? (el.id && document.querySelector(`label[for="${el.id}"]`));
      if (l) {
        const rl = l.getBoundingClientRect();
        w = Math.max(w, rl.width);
        h = Math.max(h, rl.height);
      }
    }
    if (w + 0.5 < toccoMin || h + 0.5 < toccoMin) piccoli.push(`${nome(el)} ${Math.round(w)}×${Math.round(h)} (${percorso(el)})`);
  }
  for (const p of piccoli) problemi.push(`area toccabile sotto ${toccoMin}×${toccoMin}: ${p}`);

  const sovrapposti = [];
  for (let i = 0; i < toccabili.length; i++) {
    const a = toccabili[i];
    const ra = a.getBoundingClientRect();
    for (let j = i + 1; j < toccabili.length; j++) {
      const b = toccabili[j];
      if (a.contains(b) || b.contains(a)) continue;
      // Una barra fissa sopra il contenuto lo copre per scelta: si confrontano solo elementi dello stesso strato.
      if (fisso(a) !== fisso(b)) continue;
      // Riga per riga: un collegamento che va a capo ha un riquadro grande, ma tocca solo le sue righe.
      let x = 0;
      let y = 0;
      for (const qa of a.getClientRects()) {
        for (const qb of b.getClientRects()) {
          const qx = Math.min(qa.right, qb.right) - Math.max(qa.left, qb.left);
          const qy = Math.min(qa.bottom, qb.bottom) - Math.max(qa.top, qb.top);
          if (qx >= 4 && qy >= 4 && qx * qy > x * y) [x, y] = [qx, qy];
        }
      }
      if (x < 4 || y < 4) continue;
      const rb = b.getBoundingClientRect();
      // Un controllo piccolo appoggiato DENTRO uno più grande (le frecce sulla
      // foto della galleria): se è lui a ricevere il tocco, nessuna ambiguità.
      const dentro = (x, y) => x.left >= y.left - 1 && x.right <= y.right + 1 && x.top >= y.top - 1 && x.bottom <= y.bottom + 1;
      // …o quasi dentro: almeno l'80% del più piccolo sta sul più grande.
      const area = (r) => r.width * r.height;
      const minore = area(ra) <= area(rb) ? a : b;
      const piccolo = dentro(ra, rb) ? a : dentro(rb, ra) ? b : x * y >= 0.8 * area(minore.getBoundingClientRect()) ? minore : null;
      if (piccolo) {
        // Fuori dallo schermo elementFromPoint non vede nulla: si porta il controllo in vista e poi si torna dov'eravamo.
        const y0 = window.scrollY;
        let rp = piccolo.getBoundingClientRect();
        if (rp.top < 0 || rp.bottom > window.innerHeight) {
          window.scrollTo({ top: y0 + rp.top - window.innerHeight / 2, behavior: "instant" });
          rp = piccolo.getBoundingClientRect();
        }
        const sopraP = document.elementFromPoint(rp.left + rp.width / 2, rp.top + rp.height / 2);
        window.scrollTo({ top: y0, behavior: "instant" });
        if (sopraP && piccolo.contains(sopraP)) continue;
      }
      // Nascosti da un contenitore che ritaglia (una fila che scorre)? Si guarda chi riceve il tocco.
      const cx = Math.max(ra.left, rb.left) + x / 2;
      const cy = Math.max(ra.top, rb.top) + y / 2;
      // Dentro un contenitore che scorre (il corpo di una finestra) un elemento
      // fuori dalla parte visibile è nascosto: lì non c'è sovrapposizione.
      const nelPunto = (el) => {
        for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
          if (getComputedStyle(p).overflowY === "visible" && getComputedStyle(p).overflowX === "visible") continue;
          const rc = p.getBoundingClientRect();
          if (cx < rc.left || cx > rc.right || cy < rc.top || cy > rc.bottom) return false;
        }
        return true;
      };
      if (!nelPunto(a) || !nelPunto(b)) continue;
      // Fuori dallo schermo elementFromPoint non vede nulla: si porta il punto in vista, si guarda e si torna dov'eravamo.
      const px = cx;
      let py = cy;
      const y0 = window.scrollY;
      if (cy < 0 || cy > window.innerHeight) {
        window.scrollTo({ top: y0 + cy - window.innerHeight / 2, behavior: "instant" });
        py = cy - (window.scrollY - y0);
      }
      if (px < 0 || px > vw) {
        sovrapposti.push(`${nome(a)} e ${nome(b)} (${Math.round(x)}×${Math.round(y)} px)`);
        window.scrollTo({ top: y0, behavior: "instant" });
        continue;
      }
      const sopraQui = document.elementFromPoint(px, py);
      window.scrollTo({ top: y0, behavior: "instant" });
      if (sopraQui && (a.contains(sopraQui) || b.contains(sopraQui))) sovrapposti.push(`${nome(a)} e ${nome(b)} (${Math.round(x)}×${Math.round(y)} px)`);
    }
  }
  for (const s of sovrapposti.slice(0, 8)) problemi.push(`toccabili sovrapposti: ${s}`);

  // 4. Il testo dei campi.
  for (const el of radice.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea")) {
    if (!visibile(el)) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    if (px + 0.01 < testoMin) problemi.push(`campo con il testo a ${px} px (minimo ${testoMin}): ${nome(el)}`);
  }
  return problemi;
}

/* ----------------------------------------------------------- il giro */
async function preparaPagina(pagina) {
  // Tutto impaginato subito (niente content-visibility in attesa), foto comprese.
  await pagina.evaluate(async () => {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await pagina.waitForTimeout(300);
}

async function scorriTutta(pagina) {
  await pagina.evaluate(async () => {
    const passo = Math.round(innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += passo) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 40));
    }
    scrollTo({ top: 0, behavior: "instant" });
  });
  await pagina.waitForTimeout(300);
}

const risultati = [];
const segna = (telefono, dove, problemi) => {
  for (const p of problemi) risultati.push({ telefono, dove, problema: p });
};

async function controllaPagine(browser, telefono, percorsi) {
  const contesto = await browser.newContext({ ...telefono.base, viewport: telefono.viewport, screen: telefono.viewport, locale: "it-IT" });
  await instrada(contesto);
  await contesto.addCookies([{ name: "lamora_consent", value: CONSENSO_NECESSARI, url: BASE }]);
  const pagina = await contesto.newPage();
  pagina.setDefaultTimeout(10000);
  const errori = [];
  pagina.on("pageerror", (e) => errori.push(e.message));
  for (const percorso of percorsi) {
    errori.length = 0;
    try {
      await vai(pagina, percorso);
    } catch (e) {
      segna(telefono.nome, percorso, [`non si apre: ${String(e).split("\n")[0].slice(0, 160)}`]);
      process.stdout.write("×");
      continue;
    }
    await preparaPagina(pagina);
    await scorriTutta(pagina);
    // In cima alla pagina e a metà: la barra in basso compare scorrendo.
    const problemi = await pagina.evaluate(controllaNellaPagina, { selettoreRadice: null, toccoMin: TOCCO_MIN, testoMin: TESTO_CAMPO_MIN });
    await pagina.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: "instant" }));
    await pagina.waitForTimeout(400);
    const aMeta = await pagina.evaluate(controllaNellaPagina, { selettoreRadice: null, toccoMin: TOCCO_MIN, testoMin: TESTO_CAMPO_MIN });
    for (const p of aMeta) if (!problemi.includes(p)) problemi.push(`${p} (a metà pagina)`);
    for (const e of errori) problemi.push(`errore JavaScript: ${e.slice(0, 160)}`);
    segna(telefono.nome, percorso, problemi);
    process.stdout.write(problemi.length ? "×" : ".");
  }
  await contesto.close();
}

async function controllaFinestre(browser, telefono) {
  const contesto = await browser.newContext({ ...telefono.base, viewport: telefono.viewport, screen: telefono.viewport, locale: "it-IT" });
  const terzi = [];
  await instrada(contesto, terzi);
  const pagina = await contesto.newPage();
  pagina.setDefaultTimeout(10000);
  const scatto = (n) => pagina.screenshot({ path: join(CARTELLA, `${telefono.nome}-${n}.png`) });
  /* `aperta`: il selettore della finestra quando è aperta. */
  const finestra = async (n, aperta) => {
    await pagina.waitForSelector(aperta, { state: "visible", timeout: 5000 });
    await pagina.waitForTimeout(700);
    await scatto(n);
    segna(telefono.nome, `finestra: ${n}`, await pagina.evaluate(controllaNellaPagina, { selettoreRadice: aperta, toccoMin: TOCCO_MIN, testoMin: TESTO_CAMPO_MIN }));
  };
  /* Un tocco vero al centro dell'elemento. locator.tap() di Playwright in
     WebKit resta fermo su "scrolling into view" per gli elementi dentro un
     contenitore fisso (la barra in basso, il pannello del menu). */
  const tocca = async (locatore) => {
    await locatore.waitFor({ state: "visible" });
    const r = await locatore.boundingBox();
    if (!r || r.y + r.height / 2 > telefono.viewport.height || r.y + r.height / 2 < 0) await locatore.scrollIntoViewIfNeeded();
    const q = await locatore.boundingBox();
    await pagina.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2);
  };
  const chiudi = async () => {
    await pagina.keyboard.press("Escape");
    await pagina.waitForTimeout(500);
    if (await pagina.locator("dialog[open]").count()) await pagina.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close()));
  };
  const apri = async (n, locatore, aperta) => {
    try {
      await tocca(locatore);
      await finestra(n, aperta);
    } catch (e) {
      segna(telefono.nome, `finestra: ${n}`, [`non si apre: ${String(e).split("\n")[0].slice(0, 160)}`]);
    }
    await chiudi();
  };
  const MENU = 'header button[aria-controls="site-menu-panel"]';
  const PANNELLO_MENU = "#site-menu-panel.visible";
  const PANNELLO = "dialog[data-booking-sheet][open]";

  await vai(pagina, "/");
  await preparaPagina(pagina);
  await scatto("home");

  // Il banner dei cookie (visitatore nuovo) e le sue preferenze: controllati
  // come finestre, poi chiusi con «Rifiuta non essenziali», altrimenti
  // coprirebbero la barra in basso e il menu.
  const BANNER = '[role="dialog"][aria-labelledby="cookie-banner-heading"]';
  const PREFERENZE = '[role="dialog"][aria-labelledby="cookie-prefs-heading"]';
  try {
    await finestra("banner-cookie", BANNER);
    await tocca(pagina.locator(`${BANNER} button:has-text("Personalizza")`).first());
    await finestra("preferenze-cookie", PREFERENZE);
    await pagina.keyboard.press("Escape");
    await pagina.waitForTimeout(400);
    if (await pagina.locator(PREFERENZE).isVisible().catch(() => false)) await tocca(pagina.locator(`${PREFERENZE} button[aria-label="Chiudi"]`).first());
  } catch (e) {
    segna(telefono.nome, "finestra: cookie", [`non si apre: ${String(e).split("\n")[0].slice(0, 160)}`]);
  }
  if (await pagina.locator(BANNER).isVisible().catch(() => false)) await tocca(pagina.locator(`${BANNER} button:has-text("Rifiuta")`).first());
  await pagina.waitForTimeout(400);

  await apri("menu", pagina.locator(MENU), PANNELLO_MENU);
  // Il menu si chiude col suo pulsante (Esc non lo chiude): se è ancora aperto, si ricarica.
  if (await pagina.locator(PANNELLO_MENU).count()) await vai(pagina, "/");

  // La richiesta, dalla voce del menu (su telefono non ha un pulsante fisso).
  try {
    await tocca(pagina.locator(MENU));
    await pagina.waitForSelector(PANNELLO_MENU, { state: "visible" });
    await pagina.waitForTimeout(400);
    await tocca(pagina.locator(`${PANNELLO_MENU} button:has-text("Richiedi senza impegno")`));
    await finestra("richiesta", '[role="dialog"][aria-modal="true"]:not(.hidden):not([aria-labelledby="cookie-prefs-heading"])');
  } catch (e) {
    segna(telefono.nome, "finestra: richiesta", [`non si apre: ${String(e).split("\n")[0].slice(0, 160)}`]);
  }
  await vai(pagina, "/");
  await preparaPagina(pagina);

  // Il pannello «Verifica disponibilità»: la barra in basso compare dopo un po' di scorrimento.
  await pagina.evaluate(() => scrollTo({ top: innerHeight * 2, behavior: "instant" }));
  await pagina.waitForTimeout(800);
  const primaPannello = terzi.length;
  await apri("pannello", pagina.locator('[data-bar="compact"] button').first(), PANNELLO);

  // Il pannello con le date scelte: i campi data pieni sono quelli che su iPhone si allargavano.
  try {
    await tocca(pagina.locator('[data-bar="compact"] button').first());
    await pagina.waitForSelector(PANNELLO);
    const date = pagina.locator(`${PANNELLO} input[type="date"]`);
    const oggi = new Date();
    const giorno = (d) => new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() + d).toLocaleDateString("sv-SE");
    await date.nth(0).fill(giorno(40));
    await date.nth(1).fill(giorno(47));
    await pagina.locator(`${PANNELLO} select`).first().selectOption("2");
    await finestra("pannello-con-date", PANNELLO);
  } catch (e) {
    segna(telefono.nome, "finestra: pannello-con-date", [`non si compila: ${String(e).split("\n")[0].slice(0, 160)}`]);
  }
  await chiudi();
  if (terzi.length > primaPannello) segna(telefono.nome, "finestre", [`richieste a terzi aprendo il pannello: ${terzi.slice(primaPannello).join(", ").slice(0, 200)}`]);

  // Il calendario da un pulsante della pagina: si apre sull'avviso, il motore aspetta il secondo clic.
  await vai(pagina, "/in-breve/");
  await preparaPagina(pagina);
  const primaCalendario = terzi.length;
  await apri("calendario-avviso", pagina.locator("main [data-actions] button").first(), "dialog[open]");
  if (terzi.length > primaCalendario) segna(telefono.nome, "finestre", [`richieste a terzi prima del secondo clic: ${terzi.slice(primaCalendario).join(", ").slice(0, 200)}`]);

  await contesto.close();
}

/* --------------------------------------------------------------- avvio */
let codice = 0;
try {
  await aspettaServer();
  const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const dallaSitemap = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const solo = valore("solo")?.split(",");
  const percorsi = solo ?? (process.argv.includes("--tutte") ? [...new Set([...dallaSitemap, ...AGGIUNTE])] : PAGINE);
  console.log(`controllo-webkit: ${percorsi.length} pagine × ${TELEFONI.length} telefoni, in WebKit`);
  // Un primo giro a vuoto, così il controllo non misura il server a freddo.
  for (const p of percorsi) await fetch(BASE + p).catch(() => {});

  const browser = await webkit.launch();
  try {
    await Promise.all(TELEFONI.map((t) => controllaPagine(browser, t, percorsi)));
    await Promise.all(TELEFONI.map((t) => controllaFinestre(browser, t)));
  } finally {
    await browser.close();
  }
  console.log("");

  if (risultati.length) {
    codice = 1;
    // Lo stesso problema su più pagine si scrive una volta, con l'elenco delle pagine.
    const perProblema = new Map();
    for (const r of risultati) {
      const dove = perProblema.get(r.problema) ?? [];
      dove.push(`${r.telefono} ${r.dove}`);
      perProblema.set(r.problema, dove);
    }
    for (const [problema, dove] of perProblema) {
      const elenco = dove.length > 6 ? `${dove.slice(0, 6).join(", ")} e altre ${dove.length - 6}` : dove.join(", ");
      console.log(`- ${problema}\n    ${elenco}`);
    }
    console.log(`\ncontrollo-webkit: ${perProblema.size} problemi diversi (${risultati.length} in tutto). Scatti in .scatti/webkit/`);
  } else {
    console.log("controllo-webkit: tutto pulito. Scatti in .scatti/webkit/");
  }
} catch (e) {
  console.error(`controllo-webkit: ${e.message}`);
  codice = 1;
} finally {
  fermaServer();
}
process.exit(codice);
