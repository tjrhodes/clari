/** Ogni parola dell'interfaccia di clari, in italiano. Same shape as en.ts (TypeScript checks it). */
import type { en } from "./en";

export const it: typeof en = {
  nav: { scan: "Scansiona", letters: "Lettere", deadlines: "Scadenze", signOut: "Esci", switchLanguage: "English" },
  home: {
    title: "Capire le lettere degli uffici pubblici italiani",
    intro: "Fotografa una lettera dell'Agenzia delle Entrate, dell'INPS, del comune o dell'ASL. clari ti spiega cos'è, cosa chiede e entro quando.",
    signIn: "Accedi con Google",
    privacy: "Viene salvato solo ciò che clari legge dalla lettera, mai le foto.",
  },
  scan: {
    title: "Scansiona una lettera",
    takePhoto: "Scatta una foto",
    chooseFiles: "Scegli foto o un PDF",
    read: "Leggi questa lettera",
    reading: "Lettura in corso…",
    remove: "Togli la pagina {number}",
    page: "Pagina {number}",
    offline: "Impossibile raggiungere clari. Controlla la connessione.",
  },
  reading: {
    whatToDo: "Cosa fare",
    dates: "Date",
    amounts: "Importi",
    ifIgnored: "Se la ignori",
    draftReply: "Bozza di risposta",
    unreadable: "Non leggibile con chiarezza",
    fromTheLetter: "Dalla lettera",
    unsure: "da verificare",
    actionNeeded: "Da fare",
    nothingToDo: "Niente da fare ora",
    risk: { low: "Rischio basso", medium: "Rischio medio", high: "Rischio alto: chiedi consiglio" },
    when: { today: "oggi", ahead: "tra {days} giorni", passed: "{days} giorni fa" },
    addToCalendar: "Aggiungi al calendario",
    disclaimer: "clari spiega la tua lettera; non è una consulenza legale o fiscale. Per le lettere importanti, rivolgiti a un CAF, un patronato, un commercialista o un avvocato.",
    dateKinds: { deadline: "Scadenza", appointment: "Appuntamento", event: "Evento", starts: "Inizio", ends: "Fine", review: "Revisione" },
    amountKinds: { to_pay: "Da pagare", to_receive: "Da ricevere", limit: "Limite", for_reference: "Per riferimento" },
  },
  letters: {
    title: "Le tue lettere",
    empty: "Nessuna lettera per ora. Scansiona la prima.",
    markDone: "Segna come gestita",
    markNotDone: "Segna come da gestire",
    done: "Gestita",
  },
  deadlines: {
    title: "In arrivo",
    empty: "Nessuna scadenza in arrivo dalle lettere aperte.",
  },
};
