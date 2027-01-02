// Italian
import type { Strings } from './en';
import { plural } from './plural';

const p = plural('it');
const domande = (n: number) => p(n, { one: '# domanda', other: '# domande' });

export const it: Strings = {
  appName: 'Mémo',
  language: { button: 'Lingua', title: 'Scegli la tua lingua', confirm: 'Conferma' },
  types: {
    MCQ: 'Scelta multipla',
    TRUE_FALSE: 'Vero o falso',
    MATCH: 'Abbinamento',
    FILL_BLANKS: 'Completa gli spazi',
    NAME: 'Indica il nome'
  },
  a11y: {
    folders: 'Cartelle',
    sort: 'Ordina',
    wordBank: 'Elenco di parole',
    blank: (n) => `Spazio ${n}`,
    leftItems: 'Elementi a sinistra',
    rightItems: 'Elementi a destra',
    matchedWith: (text, n) => `${text}, abbinato a ${n}`,
    question: (n) => `Domanda ${n}`
  },
  common: {
    back: 'Indietro',
    cancel: 'Annulla',
    save: 'Salva',
    delete: 'Elimina',
    rename: 'Rinomina',
    restore: 'Ripristina',
    undo: 'Annulla',
    close: 'Chiudi',
    copy: 'Copia',
    copied: 'Copiato',
    more: 'Altre azioni',
    ok: 'OK'
  },
  home: {
    title: 'Le tue verifiche',
    search: 'Cerca verifiche',
    all: 'Tutte',
    recent: 'Aperte di recente',
    recentClear: 'Cancella',
    recentClearTitle: 'Cancellare le aperte di recente?',
    recentClearMsg: 'Viene cancellato solo questo elenco. Le verifiche e i punteggi restano.',
    recentEmpty: 'Nessuna apertura recente.',
    allFolders: 'Tutte le cartelle',
    newFolder: 'Nuova cartella',
    folderName: 'Nome della cartella',
    renameFolder: 'Rinomina cartella',
    deleteFolder: 'Sposta la cartella nel cestino',
    deleteFolderMsg: (n) =>
      n
        ? p(n, {
            one: 'La cartella e la verifica che contiene verranno spostate nel cestino.',
            other: 'La cartella e le # verifiche che contiene verranno spostate nel cestino.'
          })
        : 'La cartella verrà spostata nel cestino.',
    import: 'Importa',
    sortNewest: 'Recenti',
    sortName: 'A–Z',
    sortCustom: 'Manuale',
    unfiledOnly: 'Solo senza cartella',
    allFiled: 'Tutto è in una cartella.',
    colour: 'Colore',
    arrangeFolders: 'Riordina cartelle',
    dragHint: 'Trascina le tre lineette per spostare un quiz.',
    editOrder: 'Modifica ordine',
    empty: 'Ancora nessuna verifica',
    emptyHint: 'Ottieni le istruzioni, chiedi alla tua IA di creare una verifica, poi importala qui.',
    emptySearch: 'Nessun risultato per la ricerca.',
    questions: domande,
    inProgress: (a, n) => `In corso: ${a}/${n} risposte`,
    lastScore: (c, n) => `Ultimo punteggio: ${c}/${n}`,
    notStarted: 'Non iniziata',
    moveTo: 'Sposta in una cartella',
    noFolder: 'Nessuna cartella',
    movedToBin: 'Spostata nel cestino',
    renameAssessment: 'Rinomina verifica',
    label: 'Nome',
    instructions: 'Ottieni le istruzioni',
    bin: 'Cestino',
    settings: 'Impostazioni',
    install: 'Installa Mémo',
    installHint: 'Aggiungi Mémo alla schermata Home per usarlo come un’app, anche offline.'
  },
  welcome: {
    cards: [
      { title: 'Ottieni le istruzioni', body: 'Mémo ha un piccolo file di istruzioni. Condividilo o copialo in qualsiasi chat di IA.' },
      { title: 'Chiedi alla tua IA', body: 'Dai all’IA il tuo capitolo o i tuoi appunti insieme alle istruzioni e chiedile di creare una verifica.' },
      { title: 'Incolla qui', body: 'Copia la risposta dell’IA in Mémo ed esercitati ovunque, anche offline.' }
    ],
    next: 'Avanti',
    start: 'Inizia',
    sample: 'Nella tua raccolta c’è già una verifica di esempio, così puoi provare subito Mémo.',
    helpHint: "Ti serve aiuto? Tocca {help} in alto nella schermata iniziale quando vuoi."
  },
  importer: {
    title: 'Importa verifica',
    paste: 'Incolla',
    upload: 'Carica file',
    pasteButton: 'Incolla dagli appunti',
    pasteFailed: 'Tieni premuto nel riquadro e scegli Incolla.',
    placeholder: 'Incolla qui la risposta dell’IA. Va bene anche se contiene altro testo della chat.',
    chooseFile: 'Scegli un file .txt o .md',
    readFailed: 'Impossibile leggere il file.',
    summary: (s, q) => `${p(s, { one: '# sezione', other: '# sezioni' })}, ${domande(q)}`,
    skipped: (n) => p(n, { one: '# domanda saltata', other: '# domande saltate' }),
    noProblems: 'Nessun problema trovato.',
    problems: 'Problemi',
    fixRequest: 'Copia richiesta di correzione',
    fixHint: 'Incolla questo messaggio nell’IA per ricevere una verifica corretta.',
    label: 'Nome',
    folder: 'Cartella',
    save: 'Salva verifica',
    duplicate: (label) => `Hai già importato questa verifica come «${label}».`,
    saved: 'Verifica salvata',
    unsupported: 'richiede una versione più recente di Mémo',
    severity: { fatal: 'Impossibile importare', error: 'Saltata', warning: 'Avviso', info: 'Nota' }
  },
  instructions: {
    title: 'Ottieni le istruzioni',
    lead: 'Mémo funziona con qualsiasi chat di IA. Dai all’IA questo file di istruzioni insieme al tuo materiale di studio.',
    steps: [
      'Condividi, copia o scarica il file di istruzioni.',
      'Nella chat di IA, allega il capitolo, gli appunti o le foto delle pagine, oltre al file di istruzioni.',
      'Chiedile di creare una verifica. Poi copia il suo blocco di codice e importalo in Mémo.'
    ],
    copy: 'Copia istruzioni',
    download: 'Scarica',
    share: 'Condividi con l’IA',
    promptTitle: 'Messaggio di esempio per la tua IA',
    prompt: 'Usando le istruzioni allegate, crea una verifica sul capitolo allegato.',
    languageNote: (language) => `All’IA verrà chiesto di scrivere le domande in ${language}.`,
    copyPrompt: 'Copia messaggio',
    preview: 'Mostra il file di istruzioni',
    copyFailed: 'Questo browser blocca la copia. Usa Scarica, oppure apri Mémo in Chrome o Safari e riprova.',
    sharedByCopy: 'La condivisione non è disponibile in questo browser, quindi le istruzioni sono state copiate. Incollale nella tua app di IA.'
  },
  source: {
    open: 'Vedi, modifica o condividi',
    title: 'Testo della verifica',
    edit: 'Modifica',
    share: 'Condividi',
    download: 'Scarica .txt',
    hint: 'Mantieni le righe che iniziano con @@ e le parole prima dei due punti, come TEXT:.',
    saveTitle: 'Questa verifica ha progressi o punteggi',
    saveCopy: 'Salva come nuova copia (restano)',
    replace: 'Sostituisci (vengono cancellati)',
    errorsTitle: 'Salvare con problemi?',
    errorsMsg: 'Alcune domande non sono leggibili e saranno escluse.',
    saved: 'Modifiche salvate',
    copiedToShare: 'La condivisione non è disponibile: il testo è stato copiato.',
    copyFailed: 'Impossibile copiare il testo.',
    copyName: 'copia'
  },
  backup: {
    backup: 'Backup',
    restore: 'Ripristina',
    hint: 'Il backup contiene cartelle e verifiche, non i progressi né i punteggi.',
    fileName: 'Nome del file',
    ready: 'Controllato e pronto. Verifiche: {a}. Cartelle: {f}.',
    skipped: 'Illeggibili, quindi escluse: {names}',
    nothing: 'Non c’è ancora nulla da salvare.',
    failed: 'Impossibile creare il backup.',
    done: 'Backup salvato. Controlla i download.',
    notBackup: 'Non è un backup di Mémo o è danneggiato.',
    newer: 'Questo backup è di una versione più recente di Mémo. Aggiorna l’app.',
    namesTitle: 'Scegli nuovi nomi',
    namesText: 'Questi nomi sono già in uso. Il file di backup non verrà modificato.',
    folder: 'Cartella',
    assessment: 'Verifica',
    taken: 'Questo nome è già in uso.',
    empty: 'Inserisci un nome.',
    confirm: 'Ripristina',
    restored: 'Ripristino completato.',
    summary: 'Verifiche: {a}. Cartelle: {f}.'
  },
  outline: {
    start: 'Inizia',
    continue: 'Continua',
    submit: 'Consegna',
    reset: 'Ricomincia la verifica',
    resetTitle: 'Ricominciare la verifica?',
    resetMsg: 'Verranno cancellate tutte le risposte, i contrassegni e le verifiche di questa prova. Domande e opzioni verranno rimescolate. I punteggi precedenti restano salvati.',
    answered: 'Risposte',
    remaining: 'Rimanenti',
    flagged: 'Contrassegnate',
    flaggedOnly: 'Solo contrassegnate',
    sectionLine: (n, label, q) => `Sezione ${n}: ${label}, ${domande(q)}`,
    sectionOnly: (n) => `Sezione ${n}`,
    unsupported: 'Questa sezione richiede una versione più recente di Mémo.',
    history: 'Tentativi precedenti',
    attemptLine: (n, c, total) => `Tentativo ${n}: ${c}/${total}`,
    notFound: 'Impossibile aprire questa verifica.',
    noneFlagged: 'Nessuna domanda contrassegnata.'
  },
  question: {
    of: (i, n) => `${i} / ${n}`,
    check: 'Controlla',
    showAnswer: 'Mostra risposta',
    explain: 'Spiegazione',
    hideExplain: 'Torna alla domanda',
    retry: 'Riprova la domanda',
    flag: 'Contrassegna',
    unflag: 'Togli contrassegno',
    previous: 'Precedente',
    next: 'Successiva',
    outline: 'Indice',
    submit: 'Consegna',
    correct: 'Corretto!',
    wrong: 'Non proprio, riprova',
    revealed: 'Risposta corretta mostrata',
    locked: 'Risposta bloccata. Usa Riprova per tentare di nuovo.',
    chooseOne: 'Scegli una risposta',
    chooseMany: 'Seleziona tutte le risposte corrette',
    trueLabel: 'Vero',
    falseLabel: 'Falso',
    matchHint: 'Tocca un elemento a sinistra, poi il suo abbinamento a destra.',
    typeAnswer: 'Scrivi la tua risposta',
    bankHint: 'Tocca una parola per completare lo spazio selezionato.',
    nameBankHint: 'Tocca la risposta corretta.',
    explanation: 'Spiegazione',
    yourAnswer: 'La tua risposta',
    correctAnswer: 'Risposta corretta',
    noAnswer: 'Nessuna risposta',
    review: 'Revisione',
    submitTitle: 'Consegnare la verifica?',
    submitUnanswered: (n) =>
      p(n, { one: 'C’è # domanda senza risposta. Consegnare comunque?', other: 'Ci sono # domande senza risposta. Consegnare comunque?' }),
    submitAll: 'Le tue risposte verranno valutate.',
    accepted: 'Accettato anche'
  },
  results: {
    title: 'Risultati',
    score: (c, n) => `${c} su ${n} corrette`,
    correct: 'Corrette',
    wrong: 'Sbagliate',
    unanswered: 'Senza risposta',
    flagged: 'Contrassegnate',
    all: 'Tutte',
    bySection: 'Per sezione',
    again: 'Esercitati di nuovo',
    outline: 'Torna all’indice',
    none: 'Nessuna domanda in questo elenco.',
    great: 'Ottimo lavoro!',
    good: 'Buon impegno!',
    keepGoing: 'Continua a esercitarti!'
  },
  bin: {
    title: 'Cestino',
    empty: 'Il cestino è vuoto.',
    emptyBin: 'Svuota cestino',
    emptyTitle: 'Svuotare il cestino?',
    emptyMsg: 'Tutto ciò che è nel cestino verrà eliminato definitivamente. L’operazione non si può annullare.',
    deleteForever: 'Elimina definitivamente',
    deleteTitle: 'Eliminare definitivamente?',
    deleteMsg: 'L’operazione non si può annullare.',
    folder: (n) => p(n, { one: 'Cartella con # verifica', other: 'Cartella con # verifiche' }),
    deleted: (d) => `eliminato il ${d}`
  },
  settings: {
    title: 'Impostazioni',
    appearance: 'Aspetto',
    theme: 'Tema',
    themes: { system: 'Sistema', light: 'Chiaro', dark: 'Scuro' },
    motion: 'Animazioni',
    motions: { full: 'Complete', reduced: 'Ridotte', off: 'Disattivate' },
    language: 'Lingua',
    profile: 'Profilo',
    profileName: 'Il tuo nome',
    storage: 'Spazio di archiviazione',
    persisted: 'Protetto dalla pulizia automatica del browser.',
    notPersisted: 'Il browser potrebbe cancellare i dati di Mémo se il telefono ha poco spazio. Installare Mémo di solito li protegge.',
    clearWarning: 'Cancellare i dati del sito in questo browser elimina tutto ciò che è in Mémo.',
    used: (mb) => `${mb} MB utilizzati`,
    install: 'Installa',
    installed: 'Mémo è installato.',
    iosInstall: 'Su iPhone o iPad: tocca il pulsante Condividi in Safari, poi «Aggiungi alla schermata Home».',
    about: 'Informazioni',
    version: (v) => `Versione ${v}`,
    privacy: 'Privacy',
    privacyText:
      'Mémo salva tutto su questo dispositivo e non invia nulla da nessuna parte. Niente account, niente tracciamento, niente server. Le tue verifiche, risposte e impostazioni non lasciano mai il telefono.'
  },
  help: {
    title: "Aiuto",
    button: "Aiuto",
    lead: "Nuovo su Mémo? Segui gli argomenti in ordine, partendo dal numero 1. Tocca un argomento per aprirlo.",
    instructionsButton: "Ottieni il file di istruzioni",
    howToRead: "Le parole in grassetto sono i nomi dei pulsanti di Mémo. I piccoli disegni mostrano come sono fatti quei pulsanti.",
    demo: {
      label: "Esempio animato di questi passaggi. Gli stessi passaggi sono scritti sotto.",
      tapStep: "Tocca un passaggio per vederlo nell’esempio.",
      play: "Avvia l’esempio",
      pause: "Metti in pausa l’esempio",
      browser: "Browser",
      aiApp: "Chat IA",
      installApp: "Installare l’app?",
      addToHome: "Aggiungi alla schermata Home",
      add: "Aggiungi",
      share: "Condividi",
      newChat: "Nuova chat",
      message: "Messaggio",
      photos: "Foto",
      files: "File",
      aiReply: "Ecco la tua verifica.",
      preference: "Solo scelta multipla, 15 domande.",
      quizName: "Le piante",
      question: "Di cosa hanno bisogno le piante per produrre il loro cibo?",
      options: ["Luce del sole", "Sabbia", "Sale"],
      why: "Le piante usano l’energia della luce del sole per trasformare acqua e aria in zucchero.",
      saved: "Risposta salvata"
    },
    topics: [
      {
        title: "Cosa fa Mémo",
        steps: [
          "Mémo trasforma il tuo materiale di studio in quiz per esercitarti.",
          "Un’app di chat con IA, come ChatGPT o Gemini, scrive le domande per te.",
          "Mémo mostra le domande una alla volta, controlla le tue risposte e ti dà un punteggio.",
          "Mémo può fare cinque tipi di domande:\n- Scelta multipla: scegli una risposta, o più di una.\n- Vero o falso.\n- Abbinamento: unisci ogni elemento di un lato con quello giusto dell’altro.\n- Completa gli spazi: scrivi le parole mancanti o sceglile da un elenco di parole.\n- Indica il nome: scrivi la risposta o sceglila da un elenco.",
          "Quando un quiz è in Mémo, puoi esercitarti tutte le volte che vuoi, anche senza internet."
        ]
      },
      {
        title: "Metti Mémo nella schermata Home",
        steps: [
          "Apri Mémo in Chrome su Android, oppure in Safari su iPhone.",
          "Android: quando vedi [[home.install]] nella schermata iniziale, tocca [[settings.install]] {install}. Poi conferma.",
          "iPhone: tocca il pulsante Condividi {share} in basso in Safari. Scorri, tocca «Aggiungi alla schermata Home», poi «Aggiungi».",
          "Ora Mémo ha la sua icona sul telefono. La prossima volta, apri Mémo da quell’icona."
        ]
      },
      {
        title: "Ottieni il file di istruzioni",
        steps: [
          "Tocca [[help.instructionsButton]] in alto in questa pagina.",
          "Tocca [[instructions.share]] {share} e scegli la tua app di IA, per esempio ChatGPT o Gemini.",
          "Se la condivisione non funziona, tocca [[common.copy]] {clipboard}. Poi lo incollerai nell’app di IA.",
          "Il file di istruzioni dice all’IA esattamente come scrivere domande che Mémo può leggere."
        ]
      },
      {
        title: "Chiedi a un’IA di creare il tuo quiz",
        steps: [
          "Apri la tua app di IA, per esempio ChatGPT o Gemini, e inizia una nuova chat.",
          "Tocca il pulsante per allegare nell’app di IA (di solito + o una graffetta). Scegli le foto delle pagine del libro, un documento o i tuoi appunti.",
          "Aggiungi anche il file di istruzioni. Se l’hai copiato, tieni premuto nella casella del messaggio e tocca Incolla.",
          "Scrivi un breve messaggio, per esempio: «Usando le istruzioni allegate, crea una verifica sul capitolo allegato.»",
          "Puoi anche dire all’IA cosa vuoi. Un quiz può avere fino a 100 domande. Per esempio:\n- «Solo scelta multipla e vero o falso.»\n- «Fai 15 domande.»\n- «Rendilo più difficile» oppure «Tienilo semplice.»\n- «Concentrati sulla parte sulla fotosintesi.»\n- «Fammi scrivere le risposte invece di sceglierle da un elenco.»",
          "Invia il messaggio e aspetta che l’IA finisca di scrivere."
        ]
      },
      {
        title: "Porta il quiz in Mémo",
        steps: [
          "Nell’app di IA, trova il riquadro che inizia con @@BEGIN ASSESSMENT. Tocca il suo pulsante per copiare (di solito due quadratini).",
          "Apri Mémo e tocca [[home.import]] {plus} in basso nella schermata iniziale.",
          "Tocca [[importer.pasteButton]] {clipboard}. Se non appare nulla, tieni premuto nel riquadro grande e tocca Incolla.",
          "Mémo mostra il nome del quiz e quante domande ha. Controlla il nome, poi tocca [[importer.save]].",
          "Su Android puoi anche toccare Condividi nell’app di IA e scegliere Mémo. Il quiz si apre in Mémo, pronto da salvare."
        ]
      },
      {
        title: "Rispondi alle domande",
        steps: [
          "Nella schermata iniziale, tocca il tuo quiz. Vedi l’elenco delle sue sezioni.",
          "Tocca [[outline.start]]. La prima domanda appare su una scheda.",
          "Tocca la tua risposta. Alcune domande chiedono di scrivere una parola, toccare una parola in un elenco o abbinare elementi a sinistra con elementi a destra.",
          "Tocca [[question.next]] {next} per passare alla domanda successiva, oppure {back} per tornare indietro. Puoi anche far scorrere la scheda di lato.",
          "Le tue risposte vengono salvate subito. Se chiudi Mémo, potrai continuare più tardi da dove ti sei fermato."
        ]
      },
      {
        title: "Controlla una risposta e impara",
        steps: [
          "Tocca [[question.check]] {check} per vedere se la risposta è giusta.",
          "Verde con un segno di spunta vuol dire corretto. Rosso con una croce vuol dire non ancora: cambia la risposta e tocca di nuovo [[question.check]].",
          "Sei bloccato? Tocca [[question.showAnswer]] {eye} per vedere la risposta corretta.",
          "Tocca [[question.explain]] {bulb} per girare la scheda e leggere il perché. Tocca [[question.hideExplain]] per rigirarla.",
          "Tocca [[question.retry]] {refresh} per cancellare la domanda e riprovare."
        ]
      },
      {
        title: "Segna le domande da rivedere",
        steps: [
          "Non sei sicuro di una domanda? Tocca la bandierina {flag} in alto sullo schermo.",
          "Tocca il pulsante elenco {list} in alto per vedere tutte le domande. Quelle segnate hanno una piccola bandierina.",
          "Tocca [[outline.flagged]] nell’elenco per vedere solo le domande segnate, poi tocca un numero per andare a quella domanda."
        ]
      },
      {
        title: "Finisci e guarda il punteggio",
        steps: [
          "Quando hai risposto a tutto, tocca [[question.submit]] nell’ultima domanda o nell’elenco.",
          "Mémo mostra il tuo punteggio e come sei andato in ogni sezione.",
          "Tocca [[results.wrong]] per vedere solo le domande sbagliate. Tocca una domanda per vedere la tua risposta, quella corretta e la spiegazione."
        ]
      },
      {
        title: "Esercitati di nuovo",
        steps: [
          "Nella schermata dei risultati, tocca [[results.again]] {refresh}.",
          "Domande e risposte arrivano in un ordine nuovo, quindi non basta ricordare dove era la risposta giusta.",
          "I punteggi precedenti restano in [[outline.history]], nell’elenco del quiz."
        ]
      },
      {
        title: "Tieni in ordine i tuoi quiz",
        steps: [
          "Per creare una cartella, tocca {plus} accanto a [[home.all]] nella schermata iniziale, scrivi un nome e tocca [[common.save]].",
          'Per rinominare, colorare o eliminare una cartella, tieni premuto il suo nome.',
          'Se hai più di due cartelle, cambia il loro ordine così: tocca [[home.allFolders]], tocca {more} in alto nella finestra, trascina le lineette e tocca [[common.ok]].',
          "Tocca i tre puntini {more} accanto a un quiz per rinominarlo, spostarlo in una cartella o eliminarlo.",
          "I quiz eliminati vanno nel cestino {trash}. Aprilo dall’alto della schermata iniziale per ripristinare un quiz o eliminarlo per sempre.",
          "Usa la casella di ricerca {search} per trovare un quiz dal nome."
        ]
      },
      {
        title: "Cambia la lingua o l’aspetto",
        steps: [
          "Tocca il globo {globe} in alto nella schermata iniziale.",
          "Tocca la tua lingua, poi [[language.confirm]] {check}.",
          "Tocca il pulsante delle impostazioni {settings} per scegliere un aspetto chiaro o scuro, o meno animazioni."
        ]
      },
      {
        title: "Se qualcosa non va",
        steps: [
          "Mémo dice che non ha trovato nessuna verifica: torna nell’app di IA e copia di nuovo tutta la risposta, compresa la riga @@BEGIN ASSESSMENT.",
          "Mémo elenca dei problemi: tocca [[importer.fixRequest]], incollala nella stessa chat con l’IA e inviala. Poi porta la nuova risposta in Mémo.",
          "Copia o Condividi non funzionano: nella pagina delle istruzioni tocca [[instructions.download]] {download}, poi allega il file scaricato nell’app di IA.",
          "I tuoi quiz sono salvati solo su questo telefono. Cancellare i dati del browser li elimina, quindi non cancellarli."
        ]
      }
    ]
  },
  update: {
    ready: 'È disponibile una nuova versione di Mémo.',
    reload: 'Ricarica',
    offlineReady: 'Mémo è pronto per funzionare offline.'
  }
};
