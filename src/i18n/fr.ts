// French
import type { Strings } from './en';
import { plural } from './plural';

const p = plural('fr');
const questions = (n: number) => p(n, { one: '# question', other: '# questions' });

export const fr: Strings = {
  appName: 'Mémo',
  language: { button: 'Langue', title: 'Choisissez votre langue', confirm: 'Confirmer' },
  types: {
    MCQ: 'Choix multiple',
    TRUE_FALSE: 'Vrai ou faux',
    MATCH: 'Associer',
    FILL_BLANKS: 'Texte à trous',
    NAME: 'Nommer'
  },
  a11y: {
    folders: 'Dossiers',
    sort: 'Trier',
    wordBank: 'Banque de mots',
    blank: (n) => `Trou ${n}`,
    leftItems: 'Éléments de gauche',
    rightItems: 'Éléments de droite',
    matchedWith: (text, n) => `${text}, associé à ${n}`,
    question: (n) => `Question ${n}`
  },
  common: {
    back: 'Retour',
    cancel: 'Annuler',
    save: 'Enregistrer',
    delete: 'Supprimer',
    rename: 'Renommer',
    restore: 'Restaurer',
    undo: 'Annuler',
    close: 'Fermer',
    copy: 'Copier',
    copied: 'Copié',
    more: 'Plus d’actions',
    ok: 'OK'
  },
  home: {
    title: 'Vos évaluations',
    search: 'Rechercher une évaluation',
    all: 'Toutes',
    recent: 'Ouvertes récemment',
    recentClear: 'Effacer',
    recentClearTitle: 'Effacer les ouvertures récentes ?',
    recentClearMsg: 'Seule cette liste est effacée. Vos évaluations et vos scores sont conservés.',
    recentEmpty: 'Rien d’ouvert récemment.',
    allFolders: 'Tous les dossiers',
    newFolder: 'Nouveau dossier',
    folderName: 'Nom du dossier',
    renameFolder: 'Renommer le dossier',
    deleteFolder: 'Mettre le dossier à la corbeille',
    deleteFolderMsg: (n) =>
      n
        ? p(n, {
            one: 'Le dossier et l’évaluation qu’il contient seront mis à la corbeille.',
            other: 'Le dossier et les # évaluations qu’il contient seront mis à la corbeille.'
          })
        : 'Le dossier sera mis à la corbeille.',
    import: 'Importer',
    sortNewest: 'Récentes',
    sortName: 'A–Z',
    sortCustom: 'Manuel',
    unfiledOnly: 'Sans dossier',
    allFiled: 'Tout est rangé dans un dossier.',
    colour: 'Couleur',
    arrangeFolders: 'Réorganiser les dossiers',
    dragHint: 'Faites glisser les trois traits pour déplacer un questionnaire.',
    editOrder: 'Modifier l’ordre',
    empty: 'Aucune évaluation pour l’instant',
    emptyHint: 'Récupérez les instructions, demandez à votre IA de créer une évaluation, puis importez-la ici.',
    emptySearch: 'Aucun résultat pour cette recherche.',
    questions,
    inProgress: (a, n) => `En cours : ${a}/${n} réponses`,
    lastScore: (c, n) => `Dernier score : ${c}/${n}`,
    notStarted: 'Pas commencée',
    moveTo: 'Déplacer vers un dossier',
    noFolder: 'Aucun dossier',
    movedToBin: 'Mise à la corbeille',
    renameAssessment: 'Renommer l’évaluation',
    label: 'Nom',
    instructions: 'Obtenir les instructions',
    bin: 'Corbeille',
    settings: 'Réglages',
    install: 'Installer Mémo',
    installHint: 'Ajoutez Mémo à votre écran d’accueil pour l’utiliser comme une application, même hors ligne.'
  },
  welcome: {
    cards: [
      { title: 'Récupérez les instructions', body: 'Mémo a un petit fichier d’instructions. Partagez-le ou copiez-le dans n’importe quel chat d’IA.' },
      { title: 'Demandez à votre IA', body: 'Donnez à l’IA votre chapitre ou vos notes avec les instructions, et demandez-lui de créer une évaluation.' },
      { title: 'Collez ici', body: 'Copiez la réponse de l’IA dans Mémo et entraînez-vous partout, même hors ligne.' }
    ],
    next: 'Suivant',
    start: 'Commencer',
    sample: 'Une évaluation d’exemple est déjà dans votre bibliothèque pour essayer Mémo tout de suite.',
    helpHint: "Besoin d’aide ? Touchez {help} en haut de l’écran d’accueil à tout moment."
  },
  importer: {
    title: 'Importer une évaluation',
    paste: 'Coller',
    upload: 'Envoyer un fichier',
    pasteButton: 'Coller depuis le presse-papiers',
    pasteFailed: 'Appuyez longuement dans la zone et choisissez Coller.',
    placeholder: 'Collez ici la réponse de l’IA. Le texte de conversation autour de l’évaluation ne pose pas de problème.',
    chooseFile: 'Choisissez un fichier .txt ou .md',
    readFailed: 'Impossible de lire ce fichier.',
    summary: (s, q) => `${p(s, { one: '# section', other: '# sections' })}, ${questions(q)}`,
    skipped: (n) => p(n, { one: '# question ignorée', other: '# questions ignorées' }),
    noProblems: 'Aucun problème trouvé.',
    problems: 'Problèmes',
    fixRequest: 'Copier la demande de correction',
    fixHint: 'Collez ce message dans l’IA pour obtenir une évaluation corrigée.',
    label: 'Nom',
    folder: 'Dossier',
    save: 'Enregistrer l’évaluation',
    duplicate: (label) => `Vous avez déjà importé cette évaluation sous le nom « ${label} ».`,
    saved: 'Évaluation enregistrée',
    unsupported: 'nécessite une version plus récente de Mémo',
    severity: { fatal: 'Import impossible', error: 'Ignorée', warning: 'Avertissement', info: 'Remarque' }
  },
  instructions: {
    title: 'Obtenir les instructions',
    lead: 'Mémo fonctionne avec n’importe quel chat d’IA. Donnez-lui ce fichier d’instructions avec votre support de cours.',
    steps: [
      'Partagez, copiez ou téléchargez le fichier d’instructions.',
      'Dans votre chat d’IA, joignez votre chapitre, vos notes ou des photos des pages, ainsi que le fichier d’instructions.',
      'Demandez-lui de créer une évaluation. Copiez ensuite son bloc de code et importez-le dans Mémo.'
    ],
    copy: 'Copier les instructions',
    download: 'Télécharger',
    share: 'Partager avec l’IA',
    promptTitle: 'Exemple de message pour votre IA',
    prompt: 'À l’aide des instructions jointes, crée une évaluation sur le chapitre joint.',
    languageNote: (language) => `L’IA devra rédiger les questions en ${language}.`,
    copyPrompt: 'Copier le message',
    preview: 'Afficher le fichier d’instructions',
    copyFailed: 'Ce navigateur bloque la copie. Utilisez Télécharger, ou ouvrez Mémo dans Chrome ou Safari et réessayez.',
    sharedByCopy: 'Le partage n’est pas disponible dans ce navigateur, les instructions ont donc été copiées. Collez-les dans votre application d’IA.'
  },
  source: {
    open: 'Voir, modifier ou partager',
    title: 'Texte de l’évaluation',
    edit: 'Modifier',
    share: 'Partager',
    download: 'Télécharger .txt',
    hint: 'Gardez les lignes qui commencent par @@ et les mots avant chaque deux-points, comme TEXT:.',
    saveTitle: 'Cette évaluation a une progression ou des scores',
    saveCopy: 'Enregistrer une copie (ils sont conservés)',
    replace: 'Remplacer (ils sont effacés)',
    errorsTitle: 'Enregistrer malgré les problèmes ?',
    errorsMsg: 'Certaines questions sont illisibles et seront écartées.',
    saved: 'Modifications enregistrées',
    copiedToShare: 'Le partage n’est pas disponible ici : le texte a été copié.',
    copyFailed: 'Impossible de copier le texte.',
    copyName: 'copie'
  },
  backup: {
    backup: 'Sauvegarder',
    restore: 'Restaurer',
    hint: 'Une sauvegarde contient vos dossiers et évaluations, sans la progression ni les scores.',
    fileName: 'Nom du fichier',
    ready: 'Vérifié et prêt. Évaluations : {a}. Dossiers : {f}.',
    skipped: 'Illisibles, donc écartées : {names}',
    nothing: 'Rien à sauvegarder pour le moment.',
    failed: 'Impossible de créer la sauvegarde.',
    done: 'Sauvegarde enregistrée. Voyez vos téléchargements.',
    notBackup: 'Ce n’est pas une sauvegarde Mémo, ou elle est endommagée.',
    newer: 'Cette sauvegarde vient d’une version plus récente de Mémo. Mettez l’application à jour.',
    namesTitle: 'Choisissez de nouveaux noms',
    namesText: 'Ces noms sont déjà utilisés. Votre fichier de sauvegarde ne sera pas modifié.',
    folder: 'Dossier',
    assessment: 'Évaluation',
    taken: 'Ce nom est déjà utilisé.',
    empty: 'Saisissez un nom.',
    confirm: 'Restaurer',
    restored: 'Restauration terminée.',
    summary: 'Évaluations : {a}. Dossiers : {f}.'
  },
  outline: {
    start: 'Commencer',
    continue: 'Continuer',
    submit: 'Valider',
    reset: 'Réinitialiser l’évaluation',
    resetTitle: 'Réinitialiser l’évaluation ?',
    resetMsg: 'Toutes les réponses, marques et vérifications de cette évaluation seront effacées. Les questions et les options seront à nouveau mélangées. Les scores précédents sont conservés.',
    answered: 'Répondues',
    remaining: 'Restantes',
    flagged: 'Marquées',
    flaggedOnly: 'Marquées seulement',
    sectionLine: (n, label, q) => `Section ${n} : ${label}, ${questions(q)}`,
    sectionOnly: (n) => `Section ${n}`,
    unsupported: 'Cette section nécessite une version plus récente de Mémo.',
    history: 'Tentatives précédentes',
    attemptLine: (n, c, total) => `Tentative ${n} : ${c}/${total}`,
    notFound: 'Impossible d’ouvrir cette évaluation.',
    noneFlagged: 'Aucune question marquée.'
  },
  question: {
    of: (i, n) => `${i} / ${n}`,
    check: 'Vérifier',
    showAnswer: 'Voir la réponse',
    explain: 'Explication',
    hideExplain: 'Retour à la question',
    retry: 'Recommencer la question',
    flag: 'Marquer',
    unflag: 'Retirer la marque',
    previous: 'Précédente',
    next: 'Suivante',
    outline: 'Sommaire',
    submit: 'Valider',
    correct: 'Correct !',
    wrong: 'Pas tout à fait, réessayez',
    revealed: 'Bonne réponse affichée',
    locked: 'Réponse verrouillée. Utilisez Recommencer pour réessayer.',
    chooseOne: 'Choisissez une réponse',
    chooseMany: 'Sélectionnez toutes les bonnes réponses',
    trueLabel: 'Vrai',
    falseLabel: 'Faux',
    matchHint: 'Touchez un élément à gauche, puis son correspondant à droite.',
    typeAnswer: 'Tapez votre réponse',
    bankHint: 'Touchez un mot pour remplir le trou sélectionné.',
    nameBankHint: 'Touchez la bonne réponse.',
    explanation: 'Explication',
    yourAnswer: 'Votre réponse',
    correctAnswer: 'Bonne réponse',
    noAnswer: 'Pas de réponse',
    review: 'Révision',
    submitTitle: 'Valider l’évaluation ?',
    submitUnanswered: (n) =>
      p(n, { one: '# question est sans réponse. Valider quand même ?', other: '# questions sont sans réponse. Valider quand même ?' }),
    submitAll: 'Vos réponses vont être corrigées.',
    accepted: 'Également accepté'
  },
  results: {
    title: 'Résultats',
    score: (c, n) => `${c} sur ${n} correctes`,
    correct: 'Correctes',
    wrong: 'Fausses',
    unanswered: 'Sans réponse',
    flagged: 'Marquées',
    all: 'Toutes',
    bySection: 'Par section',
    again: 'S’entraîner à nouveau',
    outline: 'Retour au sommaire',
    none: 'Aucune question dans cette liste.',
    great: 'Excellent travail !',
    good: 'Bon effort !',
    keepGoing: 'Continuez à vous entraîner !'
  },
  bin: {
    title: 'Corbeille',
    empty: 'La corbeille est vide.',
    emptyBin: 'Vider la corbeille',
    emptyTitle: 'Vider la corbeille ?',
    emptyMsg: 'Tout le contenu de la corbeille sera supprimé définitivement. Cette action est irréversible.',
    deleteForever: 'Supprimer définitivement',
    deleteTitle: 'Supprimer définitivement ?',
    deleteMsg: 'Cette action est irréversible.',
    folder: (n) => p(n, { one: 'Dossier avec # évaluation', other: 'Dossier avec # évaluations' }),
    deleted: (d) => `supprimé le ${d}`
  },
  settings: {
    title: 'Réglages',
    appearance: 'Apparence',
    theme: 'Thème',
    themes: { system: 'Système', light: 'Clair', dark: 'Sombre' },
    motion: 'Animations',
    motions: { full: 'Complètes', reduced: 'Réduites', off: 'Désactivées' },
    language: 'Langue',
    profile: 'Profil',
    profileName: 'Votre nom',
    storage: 'Stockage',
    persisted: 'Protégé contre le nettoyage automatique du navigateur.',
    notPersisted: 'Le navigateur peut effacer les données de Mémo si le téléphone manque d’espace. Installer Mémo les protège généralement.',
    clearWarning: 'Effacer les données de ce site dans le navigateur supprime tout le contenu de Mémo.',
    used: (mb) => `${mb} Mo utilisés`,
    install: 'Installer',
    installed: 'Mémo est installé.',
    iosInstall: 'Sur iPhone ou iPad : touchez le bouton Partager dans Safari, puis « Sur l’écran d’accueil ».',
    about: 'À propos',
    version: (v) => `Version ${v}`,
    privacy: 'Confidentialité',
    privacyText:
      'Mémo enregistre tout sur cet appareil et n’envoie rien nulle part. Pas de compte, pas de suivi, pas de serveur. Vos évaluations, réponses et réglages ne quittent jamais votre téléphone.'
  },
  help: {
    title: "Aide",
    button: "Aide",
    lead: "Vous découvrez Mémo ? Suivez les sujets dans l’ordre, en commençant par le numéro 1. Touchez un sujet pour l’ouvrir.",
    instructionsButton: "Obtenir le fichier d’instructions",
    howToRead: "Les mots en gras sont les noms des boutons de Mémo. Les petits dessins montrent à quoi ressemblent ces boutons.",
    demo: {
      label: "Exemple animé de ces étapes. Les mêmes étapes sont écrites en dessous.",
      tapStep: "Touchez une étape pour la voir dans l’exemple.",
      play: "Lire l’exemple",
      pause: "Mettre l’exemple en pause",
      browser: "Navigateur",
      aiApp: "Chat IA",
      installApp: "Installer l’application ?",
      addToHome: "Sur l’écran d’accueil",
      add: "Ajouter",
      share: "Partager",
      newChat: "Nouvelle discussion",
      message: "Message",
      photos: "Photos",
      files: "Fichiers",
      aiReply: "Voici votre évaluation.",
      preference: "Seulement des choix multiples, 15 questions.",
      quizName: "Les plantes",
      question: "De quoi les plantes ont-elles besoin pour fabriquer leur nourriture ?",
      options: ["La lumière du soleil", "Le sable", "Le sel"],
      why: "Les plantes utilisent l’énergie de la lumière du soleil pour transformer l’eau et l’air en sucre.",
      saved: "Réponse enregistrée"
    },
    topics: [
      {
        title: "Ce que fait Mémo",
        steps: [
          "Mémo transforme votre support de cours en quiz d’entraînement.",
          "Une application de chat avec IA, comme ChatGPT ou Gemini, écrit les questions pour vous.",
          "Mémo affiche les questions une par une, vérifie vos réponses et vous donne un score.",
          "Mémo peut poser cinq types de questions :\n- Choix multiple : choisissez une réponse, ou plusieurs.\n- Vrai ou faux.\n- Associer : reliez chaque élément d’un côté à son partenaire de l’autre.\n- Texte à trous : tapez les mots manquants ou choisissez-les dans une banque de mots.\n- Nommer : tapez la réponse ou choisissez-la dans une liste.",
          "Une fois un quiz dans Mémo, vous pouvez vous entraîner encore et encore, même sans internet."
        ]
      },
      {
        title: "Mettez Mémo sur votre écran d’accueil",
        steps: [
          "Ouvrez Mémo dans Chrome sur Android, ou dans Safari sur iPhone.",
          "Android : quand vous voyez [[home.install]] sur l’écran d’accueil, touchez [[settings.install]] {install}. Puis confirmez.",
          "iPhone : touchez le bouton Partager {share} en bas de Safari. Faites défiler, touchez « Sur l’écran d’accueil », puis « Ajouter ».",
          "Mémo a maintenant sa propre icône sur votre téléphone. La prochaine fois, ouvrez Mémo depuis cette icône."
        ]
      },
      {
        title: "Récupérez le fichier d’instructions",
        steps: [
          "Touchez [[help.instructionsButton]] en haut de cette page.",
          "Touchez [[instructions.share]] {share} et choisissez votre application d’IA, par exemple ChatGPT ou Gemini.",
          "Si le partage ne fonctionne pas, touchez [[common.copy]] {clipboard}. Vous le collerez ensuite dans l’application d’IA.",
          "Le fichier d’instructions indique à l’IA exactement comment écrire des questions que Mémo peut lire."
        ]
      },
      {
        title: "Demandez à une IA de créer votre quiz",
        steps: [
          "Ouvrez votre application d’IA, par exemple ChatGPT ou Gemini, et commencez une nouvelle conversation.",
          "Touchez le bouton pour joindre un fichier dans l’application d’IA (souvent + ou un trombone). Choisissez des photos des pages de votre livre, un document ou vos notes.",
          "Ajoutez aussi le fichier d’instructions. Si vous l’avez copié, appuyez longuement dans la zone de message, puis touchez Coller.",
          "Écrivez un court message, par exemple : « À l’aide des instructions jointes, crée une évaluation sur le chapitre joint. »",
          "Vous pouvez aussi dire à l’IA ce que vous voulez. Un quiz peut contenir jusqu’à 100 questions. Par exemple :\n- « Seulement des questions à choix multiple et vrai ou faux. »\n- « Fais 15 questions. »\n- « Rends-le plus difficile » ou « Reste simple. »\n- « Concentre-toi sur la partie sur la photosynthèse. »\n- « Laisse-moi taper les réponses au lieu de les choisir dans une liste. »",
          "Envoyez le message et attendez que l’IA ait fini d’écrire."
        ]
      },
      {
        title: "Importez le quiz dans Mémo",
        steps: [
          "Dans l’application d’IA, trouvez le cadre qui commence par @@BEGIN ASSESSMENT. Touchez son bouton de copie (souvent deux petits carrés).",
          "Ouvrez Mémo et touchez [[home.import]] {plus} en bas de l’écran d’accueil.",
          "Touchez [[importer.pasteButton]] {clipboard}. Si rien n’apparaît, appuyez longuement dans la grande zone, puis touchez Coller.",
          "Mémo affiche le nom du quiz et son nombre de questions. Vérifiez le nom, puis touchez [[importer.save]].",
          "Sur Android, vous pouvez aussi toucher Partager dans l’application d’IA et choisir Mémo. Le quiz s’ouvre dans Mémo, prêt à être enregistré."
        ]
      },
      {
        title: "Répondez aux questions",
        steps: [
          "Sur l’écran d’accueil, touchez votre quiz. Vous voyez la liste de ses sections.",
          "Touchez [[outline.start]]. La première question apparaît sur une carte.",
          "Touchez votre réponse. Certaines questions demandent de taper un mot, de toucher un mot dans une liste ou d’associer des éléments de gauche à ceux de droite.",
          "Touchez [[question.next]] {next} pour passer à la question suivante, ou {back} pour revenir. Vous pouvez aussi faire glisser la carte sur le côté.",
          "Vos réponses sont enregistrées tout de suite. Si vous fermez Mémo, vous pourrez reprendre plus tard là où vous vous êtes arrêté."
        ]
      },
      {
        title: "Vérifiez une réponse et apprenez",
        steps: [
          "Touchez [[question.check]] {check} pour savoir si votre réponse est juste.",
          "Vert avec une coche veut dire correct. Rouge avec une croix veut dire pas encore : changez votre réponse et touchez à nouveau [[question.check]].",
          "Bloqué ? Touchez [[question.showAnswer]] {eye} pour voir la bonne réponse.",
          "Touchez [[question.explain]] {bulb} pour retourner la carte et lire pourquoi. Touchez [[question.hideExplain]] pour la remettre.",
          "Touchez [[question.retry]] {refresh} pour effacer la question et réessayer."
        ]
      },
      {
        title: "Marquez des questions pour y revenir",
        steps: [
          "Pas sûr d’une question ? Touchez le drapeau {flag} en haut de l’écran.",
          "Touchez le bouton de liste {list} en haut pour voir toutes les questions. Les questions marquées ont un petit drapeau.",
          "Touchez [[outline.flagged]] dans la liste pour n’afficher que les questions marquées, puis touchez un numéro pour aller à cette question."
        ]
      },
      {
        title: "Terminez et voyez votre score",
        steps: [
          "Quand vous avez tout répondu, touchez [[question.submit]] sur la dernière question ou dans la liste.",
          "Mémo affiche votre score et vos résultats pour chaque section.",
          "Touchez [[results.wrong]] pour voir seulement les questions ratées. Touchez une question pour voir votre réponse, la bonne réponse et l’explication."
        ]
      },
      {
        title: "Entraînez-vous à nouveau",
        steps: [
          "Sur l’écran des résultats, touchez [[results.again]] {refresh}.",
          "Les questions et les réponses arrivent dans un nouvel ordre : il ne suffit donc pas de se souvenir de la place de la bonne réponse.",
          "Vos scores précédents sont conservés dans [[outline.history]], dans la liste du quiz."
        ]
      },
      {
        title: "Rangez vos quiz",
        steps: [
          "Pour créer un dossier, touchez {plus} à côté de [[home.all]] sur l’écran d’accueil, tapez un nom et touchez [[common.save]].",
          'Pour renommer, colorer ou supprimer un dossier, appuyez longuement sur son nom.',
          'Avec plus de deux dossiers, changez leur ordre ainsi : touchez [[home.allFolders]], touchez {more} en haut de la fenêtre, faites glisser les traits et touchez [[common.ok]].',
          "Touchez les trois points {more} à côté d’un quiz pour le renommer, le déplacer dans un dossier ou le supprimer.",
          "Les quiz supprimés vont dans la corbeille {trash}. Ouvrez-la depuis le haut de l’écran d’accueil pour restaurer un quiz ou le supprimer définitivement.",
          "Utilisez la zone de recherche {search} pour trouver un quiz par son nom."
        ]
      },
      {
        title: "Changez la langue ou l’apparence",
        steps: [
          "Touchez le globe {globe} en haut de l’écran d’accueil.",
          "Touchez votre langue, puis [[language.confirm]] {check}.",
          "Touchez le bouton des réglages {settings} pour choisir un affichage clair ou sombre, ou moins d’animations."
        ]
      },
      {
        title: "En cas de problème",
        steps: [
          "Mémo ne trouve aucune évaluation : retournez dans l’application d’IA et copiez à nouveau toute sa réponse, y compris la ligne @@BEGIN ASSESSMENT.",
          "Mémo affiche des problèmes : touchez [[importer.fixRequest]], collez-la dans la même conversation avec l’IA et envoyez-la. Puis importez la nouvelle réponse dans Mémo.",
          "Copier ou Partager ne fonctionne pas : sur la page des instructions, touchez [[instructions.download]] {download}, puis joignez le fichier téléchargé dans l’application d’IA.",
          "Vos quiz sont gardés sur ce téléphone uniquement. Effacer les données du navigateur les supprime, alors ne les effacez pas."
        ]
      }
    ]
  },
  update: {
    ready: 'Une nouvelle version de Mémo est disponible.',
    reload: 'Recharger',
    offlineReady: 'Mémo est prêt à fonctionner hors ligne.'
  }
};
