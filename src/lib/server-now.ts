/* Ora del server nel momento in cui genera la pagina: stato delle promo a
   tempo nell'HTML, nei metadata e nel JSON-LD. Sempre come chiamata, mai
   salvata in una costante di modulo: resterebbe ferma all'avvio del server.
   Le pagine che ne dipendono dichiarano `revalidate`, altrimenti l'ora
   sarebbe quella dell'ultima pubblicazione del sito. */
export function serverNow(): number {
  return Date.now();
}
