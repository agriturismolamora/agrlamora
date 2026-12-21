import { getCancellation, getDeposit } from "@/data/stay-info";
import { LegalPageLayout, type LegalSection } from "@/components/legal-page-layout";
import { TERMS_BOOKING_ANCHOR } from "@/data/booking-text";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";

const PAGE_TITLE: Record<Locale, string> = {
  it: "Termini e Condizioni",
  en: "Terms and Conditions",
  fr: "Conditions Générales",
  de: "Allgemeine Geschäftsbedingungen",
};

const UPDATED_LABEL: Record<Locale, string> = {
  it: "Ultimo aggiornamento: 7 settembre 2026",
  en: "Last updated: 7 September 2026",
  fr: "Dernière mise à jour : 7 septembre 2026",
  de: "Zuletzt aktualisiert: 7. September 2026",
};

const LABEL: Record<Locale, string> = { it: "Condizioni d’uso", en: "Terms of use", fr: "Conditions d’utilisation", de: "Nutzungsbedingungen" };

function buildSections(locale: Locale): LegalSection[] {
  const cancellation = getCancellation(locale);
  const content: Record<Locale, LegalSection[]> = {
    it: [
      {
        heading: "1. Chi gestisce questo sito",
        body: (
          <p>
            Il sito lamoraassisi.com è gestito da <strong>AZ. AGR. LA MORA DI MAZZOLI GIUSEPPINA E PAOLO SOC. SEMP. AGRICOLA</strong>,
            P.IVA 03900200548, Via Fonte Citerna 7, 06081 Assisi (PG) — di seguito «La Mora» o «noi». Usando questo sito, accetti le
            condizioni descritte qui sotto.
          </p>
        ),
      },
      {
        heading: "2. Come funziona il sito",
        body: (
          <p>
            Il sito ha finalità informativa e di contatto: presenta gli appartamenti, i servizi e le condizioni di soggiorno, e
            include un motore di prenotazione online, fornito da bed-and-breakfast.it. Le richieste inviate tramite WhatsApp,
            telefono o email si considerano confermate solo dopo una conferma esplicita da parte nostra.
          </p>
        ),
      },
      {
        id: TERMS_BOOKING_ANCHOR,
        heading: "3. Prenotazione, caparra e cancellazione",
        body: (
          <>
            <p>
              Per cancellazione e caparra valgono le condizioni indicate nel motore di prenotazione al momento della prenotazione o, per
              le richieste dirette, nella nostra conferma scritta. In generale: {getDeposit("it").inline}; sconto del 10% per soggiorni da 7 notti e per chi ha già soggiornato da noi in precedenza.
            </p>
            {cancellation && <p>{cancellation.full}</p>}
          </>
        ),
      },
      {
        heading: "4. Pagamenti",
        body: (
          <p>
            I pagamenti delle prenotazioni online sono gestiti da bed-and-breakfast.it tramite il suo motore; il sito non elabora
            direttamente dati di pagamento. Per le richieste dirette, le modalità di pagamento della caparra e del saldo vengono
            concordate con noi al momento della conferma della prenotazione.
          </p>
        ),
      },
      {
        heading: "5. Animali al seguito",
        body: (
          <p>
            Gli appartamenti Gemelli e Sagittario, entrambi con giardino privato, accettano animali al costo di 25€ a
            soggiorno (guinzaglio obbligatorio negli spazi comuni). Negli appartamenti Pesci, Acquario e Bilancia sono ammessi solo
            animali di piccola taglia, previo accordo diretto con noi, allo stesso costo.
          </p>
        ),
      },
      {
        heading: "6. Uso del sito e proprietà dei contenuti",
        body: (
          <p>
            Testi, fotografie e marchio «Agriturismo La Mora» presenti sul sito sono di nostra proprietà o utilizzati con relativa
            autorizzazione, e non possono essere riprodotti senza il nostro consenso scritto. Ti impegni a usare il sito in modo lecito
            e a non tentare di comprometterne la sicurezza o il funzionamento.
          </p>
        ),
      },
      {
        heading: "7. Link e contenuti di terze parti",
        body: (
          <p>
            Il sito contiene collegamenti a piattaforme di terze parti (Google Maps, WhatsApp, TripAdvisor, Facebook, Smartbox): non
            siamo responsabili dei contenuti o delle pratiche di questi siti esterni, che restano regolati dalle loro rispettive
            condizioni e informative privacy.
          </p>
        ),
      },
      {
        heading: "8. Limitazione di responsabilità",
        body: (
          <p>
            Ci impegniamo a mantenere le informazioni sul sito accurate e aggiornate, ma non garantiamo l&apos;assenza totale di errori
            o l&apos;ininterrotta disponibilità del sito.
          </p>
        ),
      },
      {
        heading: "9. Legge applicabile e contatti",
        body: (
          <p>
            Queste condizioni sono regolate dalla legge italiana. Per qualsiasi domanda, scrivi a{" "}
            <a href="mailto:agriturismolamora@gmail.com">agriturismolamora@gmail.com</a> o consulta la nostra{" "}
            <a href={withLocale(locale, "/privacy/")}>Privacy Policy</a> e la{" "}
            <a href={withLocale(locale, "/cookie-policy/")}>Cookie Policy</a>.
          </p>
        ),
      },
    ],
    en: [
      {
        heading: "1. Who runs this site",
        body: (
          <p>
            The website lamoraassisi.com is run by <strong>AZ. AGR. LA MORA DI MAZZOLI GIUSEPPINA E PAOLO SOC. SEMP. AGRICOLA</strong>,
            VAT number 03900200548, Via Fonte Citerna 7, 06081 Assisi (PG) — hereinafter “La Mora” or “we”. By using this site, you
            accept the terms described below.
          </p>
        ),
      },
      {
        heading: "2. How the site works",
        body: (
          <p>
            The site is informational and contact-oriented: it presents the apartments, services, and stay conditions, and
            includes an online booking engine provided by bed-and-breakfast.it. Requests sent by WhatsApp, phone, or email are only
            considered confirmed after our explicit confirmation.
          </p>
        ),
      },
      {
        id: TERMS_BOOKING_ANCHOR,
        heading: "3. Booking, deposit, and cancellation",
        body: (
          <>
            <p>
              For cancellation and deposit, the conditions shown in the booking engine at the time of booking apply or, for direct
              requests, those in our written confirmation. In general: {getDeposit("en").inline}; 10% discount for stays of
              7 nights or more and for guests who have stayed with us before.
            </p>
            {cancellation && <p>{cancellation.full}</p>}
          </>
        ),
      },
      {
        heading: "4. Payments",
        body: (
          <p>
            Payments for online bookings are handled by bed-and-breakfast.it through its booking engine; the site does not directly
            process payment data. For direct requests, payment arrangements for the deposit and balance are agreed with us when the
            booking is confirmed.
          </p>
        ),
      },
      {
        heading: "5. Pets",
        body: (
          <p>
            The Gemelli and Sagittario apartments, both with a private garden, accept pets for €25 per stay (leash required in
            common areas). In the Pesci, Acquario, and Bilancia apartments, only small pets are allowed, subject to direct agreement
            with us, at the same cost.
          </p>
        ),
      },
      {
        heading: "6. Site use and content ownership",
        body: (
          <p>
            Text, photographs, and the “Agriturismo La Mora” trademark on the site are our property or used with proper authorisation,
            and may not be reproduced without our written consent. You agree to use the site lawfully and not to attempt to compromise
            its security or operation.
          </p>
        ),
      },
      {
        heading: "7. Third-party links and content",
        body: (
          <p>
            The site contains links to third-party platforms (Google Maps, WhatsApp, TripAdvisor, Facebook, Smartbox): we are not
            responsible for the content or practices of these external sites, which remain governed by their own terms and privacy
            notices.
          </p>
        ),
      },
      {
        heading: "8. Limitation of liability",
        body: (
          <p>
            We work to keep the information on the site accurate and up to date, but we do not guarantee it is entirely free of errors
            or that the site is continuously available.
          </p>
        ),
      },
      {
        heading: "9. Applicable law and contact",
        body: (
          <p>
            These terms are governed by Italian law. For any question, write to{" "}
            <a href="mailto:agriturismolamora@gmail.com">agriturismolamora@gmail.com</a> or see our{" "}
            <a href={withLocale(locale, "/privacy/")}>Privacy Policy</a> and{" "}
            <a href={withLocale(locale, "/cookie-policy/")}>Cookie Policy</a>.
          </p>
        ),
      },
    ],
    fr: [
      {
        heading: "1. Qui gère ce site",
        body: (
          <p>
            Le site lamoraassisi.com est géré par <strong>AZ. AGR. LA MORA DI MAZZOLI GIUSEPPINA E PAOLO SOC. SEMP. AGRICOLA</strong>,
            TVA 03900200548, Via Fonte Citerna 7, 06081 Assise (PG) — ci-après « La Mora » ou « nous ». En utilisant ce site, vous
            acceptez les conditions décrites ci-dessous.
          </p>
        ),
      },
      {
        heading: "2. Comment fonctionne le site",
        body: (
          <p>
            Le site a une finalité informative et de contact : il présente les appartements, les services et les conditions de séjour,
            et inclut un moteur de réservation en ligne fourni par bed-and-breakfast.it. Les demandes envoyées par WhatsApp, téléphone
            ou email ne sont considérées confirmées qu’après une confirmation explicite de notre part.
          </p>
        ),
      },
      {
        id: TERMS_BOOKING_ANCHOR,
        heading: "3. Réservation, acompte et annulation",
        body: (
          <>
            <p>
              Pour l’annulation et l’acompte, les conditions applicables sont celles indiquées dans le moteur de réservation au moment de
              la réservation ou, pour les demandes directes, dans notre confirmation écrite. En général : {getDeposit("fr").inline} ; remise de 10% pour les séjours de 7 nuits ou plus et pour les hôtes ayant déjà séjourné chez nous.
            </p>
            {cancellation && <p>{cancellation.full}</p>}
          </>
        ),
      },
      {
        heading: "4. Paiements",
        body: (
          <p>
            Les paiements des réservations en ligne sont gérés par bed-and-breakfast.it via son moteur ; le site ne traite pas
            directement de données de paiement. Pour les demandes directes, les modalités de paiement de l’acompte et du solde sont
            convenues avec nous lors de la confirmation de la réservation.
          </p>
        ),
      },
      {
        heading: "5. Animaux",
        body: (
          <p>
            Les appartements Gemelli et Sagittario, tous deux avec jardin privé, acceptent les animaux pour 25€ par séjour
            (laisse obligatoire dans les espaces communs). Dans les appartements Pesci, Acquario et Bilancia, seuls les petits animaux
            sont admis, sous réserve d’accord direct avec nous, au même tarif.
          </p>
        ),
      },
      {
        heading: "6. Utilisation du site et propriété des contenus",
        body: (
          <p>
            Les textes, photographies et la marque « Agriturismo La Mora » présents sur le site sont notre propriété ou utilisés avec
            l’autorisation appropriée, et ne peuvent être reproduits sans notre consentement écrit. Vous vous engagez à utiliser le site
            de manière licite et à ne pas tenter de compromettre sa sécurité ou son fonctionnement.
          </p>
        ),
      },
      {
        heading: "7. Liens et contenus de tiers",
        body: (
          <p>
            Le site contient des liens vers des plateformes tierces (Google Maps, WhatsApp, TripAdvisor, Facebook, Smartbox) : nous ne
            sommes pas responsables du contenu ou des pratiques de ces sites externes, qui restent régis par leurs propres conditions et
            politiques de confidentialité.
          </p>
        ),
      },
      {
        heading: "8. Limitation de responsabilité",
        body: (
          <p>
            Nous nous efforçons de maintenir les informations du site exactes et à jour, mais nous ne garantissons pas l’absence totale
            d’erreurs ni la disponibilité ininterrompue du site.
          </p>
        ),
      },
      {
        heading: "9. Droit applicable et contact",
        body: (
          <p>
            Ces conditions sont régies par le droit italien. Pour toute question, écrivez à{" "}
            <a href="mailto:agriturismolamora@gmail.com">agriturismolamora@gmail.com</a> ou consultez notre{" "}
            <a href={withLocale(locale, "/privacy/")}>Politique de confidentialité</a> et notre{" "}
            <a href={withLocale(locale, "/cookie-policy/")}>Politique de cookies</a>.
          </p>
        ),
      },
    ],
    de: [
      {
        heading: "1. Wer diese Website betreibt",
        body: (
          <p>
            Die Website lamoraassisi.com wird betrieben von <strong>AZ. AGR. LA MORA DI MAZZOLI GIUSEPPINA E PAOLO SOC. SEMP.
            AGRICOLA</strong>, USt-IdNr. 03900200548, Via Fonte Citerna 7, 06081 Assisi (PG) — im Folgenden „La Mora“ oder „wir“. Mit der
            Nutzung dieser Website akzeptieren Sie die unten beschriebenen Bedingungen.
          </p>
        ),
      },
      {
        heading: "2. Wie die Website funktioniert",
        body: (
          <p>
            Die Website dient der Information und Kontaktaufnahme: sie stellt die Apartments, Leistungen und Aufenthaltsbedingungen
            vor und enthält ein Online-Buchungssystem von bed-and-breakfast.it. Anfragen per WhatsApp, Telefon oder E-Mail gelten erst
            nach unserer ausdrücklichen Bestätigung als bestätigt.
          </p>
        ),
      },
      {
        id: TERMS_BOOKING_ANCHOR,
        heading: "3. Buchung, Anzahlung und Stornierung",
        body: (
          <>
            <p>
              Für Stornierung und Anzahlung gelten die Bedingungen, die zum Zeitpunkt der Buchung im Buchungssystem angegeben sind,
              oder bei direkten Anfragen die Bedingungen in unserer schriftlichen Bestätigung. Im Allgemeinen: {getDeposit("de").inline}; 10% Rabatt für Aufenthalte ab 7 Nächten und für Gäste, die bereits bei uns waren.
            </p>
            {cancellation && <p>{cancellation.full}</p>}
          </>
        ),
      },
      {
        heading: "4. Zahlungen",
        body: (
          <p>
            Zahlungen für Online-Buchungen werden von bed-and-breakfast.it über dessen Buchungssystem abgewickelt; die Website
            verarbeitet selbst keine Zahlungsdaten. Bei direkten Anfragen werden die Zahlungsmodalitäten für Anzahlung und Restbetrag
            bei der Buchungsbestätigung mit uns vereinbart.
          </p>
        ),
      },
      {
        heading: "5. Haustiere",
        body: (
          <p>
            Die Apartments Gemelli und Sagittario, beide mit eigenem Garten, akzeptieren Haustiere für 25€ pro Aufenthalt
            (Leinenpflicht in Gemeinschaftsbereichen). In den Apartments Pesci, Acquario und Bilancia sind nur kleine Haustiere erlaubt,
            nach direkter Absprache mit uns, zu denselben Kosten.
          </p>
        ),
      },
      {
        heading: "6. Nutzung der Website und Eigentum an Inhalten",
        body: (
          <p>
            Texte, Fotografien und die Marke „Agriturismo La Mora“ auf der Website sind unser Eigentum oder werden mit entsprechender
            Genehmigung verwendet und dürfen ohne unsere schriftliche Zustimmung nicht vervielfältigt werden. Sie verpflichten sich, die
            Website rechtmäßig zu nutzen und nicht zu versuchen, deren Sicherheit oder Funktion zu beeinträchtigen.
          </p>
        ),
      },
      {
        heading: "7. Links und Inhalte Dritter",
        body: (
          <p>
            Die Website enthält Links zu Plattformen Dritter (Google Maps, WhatsApp, TripAdvisor, Facebook, Smartbox): wir sind nicht
            verantwortlich für Inhalte oder Praktiken dieser externen Websites, die weiterhin ihren eigenen Bedingungen und
            Datenschutzhinweisen unterliegen.
          </p>
        ),
      },
      {
        heading: "8. Haftungsbeschränkung",
        body: (
          <p>
            Wir bemühen uns, die Informationen auf der Website korrekt und aktuell zu halten, garantieren jedoch nicht deren völlige
            Fehlerfreiheit oder die unterbrechungsfreie Verfügbarkeit der Website.
          </p>
        ),
      },
      {
        heading: "9. Anwendbares Recht und Kontakt",
        body: (
          <p>
            Diese Bedingungen unterliegen italienischem Recht. Bei Fragen schreiben Sie an{" "}
            <a href="mailto:agriturismolamora@gmail.com">agriturismolamora@gmail.com</a> oder lesen Sie unsere{" "}
            <a href={withLocale(locale, "/privacy/")}>Datenschutzerklärung</a> und unsere{" "}
            <a href={withLocale(locale, "/cookie-policy/")}>Cookie-Richtlinie</a>.
          </p>
        ),
      },
    ],
  };
  return content[locale];
}

export function TermsPageView({ locale }: { locale: Locale }) {
  return (
    <LegalPageLayout label={LABEL[locale]} title={PAGE_TITLE[locale]} updated={UPDATED_LABEL[locale]} sections={buildSections(locale)} />
  );
}
