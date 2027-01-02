// English text. Every other language file in this folder has exactly the same
// shape (the Strings type below), so the app can switch between them.

export const en = {
  appName: 'Mémo',
  language: {
    button: 'Language',
    title: 'Choose your language',
    confirm: 'Confirm'
  },
  types: {
    MCQ: 'Multiple choice',
    TRUE_FALSE: 'True or false',
    MATCH: 'Match the following',
    FILL_BLANKS: 'Fill in the blanks',
    NAME: 'Name the following'
  } as Record<string, string>,
  a11y: {
    folders: 'Folders',
    sort: 'Sort',
    wordBank: 'Word bank',
    blank: (n: number) => `Blank ${n}`,
    leftItems: 'Left items',
    rightItems: 'Right items',
    matchedWith: (text: string, n: number) => `${text}, matched with ${n}`,
    question: (n: number) => `Question ${n}`
  },
  common: {
    back: 'Back',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    rename: 'Rename',
    restore: 'Restore',
    undo: 'Undo',
    close: 'Close',
    copy: 'Copy',
    copied: 'Copied',
    more: 'More actions',
    ok: 'OK'
  },
  home: {
    title: 'Your assessments',
    search: 'Search assessments',
    all: 'All',
    recent: 'Recently opened',
    recentClear: 'Clear',
    recentClearTitle: 'Clear recently opened?',
    recentClearMsg: 'Only this list is cleared. Your assessments and scores are kept.',
    recentEmpty: 'Nothing opened recently.',
    allFolders: 'All folders',
    newFolder: 'New folder',
    folderName: 'Folder name',
    renameFolder: 'Rename folder',
    deleteFolder: 'Move folder to bin',
    deleteFolderMsg: (n: number) =>
      n ? `The folder and the ${n} assessment${n === 1 ? '' : 's'} in it will move to the recycle bin.` : 'The folder will move to the recycle bin.',
    import: 'Import',
    sortNewest: 'Newest',
    sortName: 'A–Z',
    sortCustom: 'Custom',
    unfiledOnly: 'Unfiled only',
    allFiled: 'Everything is in a folder.',
    colour: 'Colour',
    arrangeFolders: 'Arrange folders',
    dragHint: 'Drag the three lines to move an assessment.',
    editOrder: 'Edit order',
    empty: 'No assessments yet',
    emptyHint: 'Get the instructions, ask your AI to make an assessment, then import it here.',
    emptySearch: 'Nothing matches your search.',
    questions: (n: number) => `${n} question${n === 1 ? '' : 's'}`,
    inProgress: (a: number, n: number) => `In progress: ${a}/${n} answered`,
    lastScore: (c: number, n: number) => `Last score ${c}/${n}`,
    notStarted: 'Not started',
    moveTo: 'Move to folder',
    noFolder: 'No folder',
    movedToBin: 'Moved to recycle bin',
    renameAssessment: 'Rename assessment',
    label: 'Label',
    instructions: 'Get instructions',
    bin: 'Recycle bin',
    settings: 'Settings',
    install: 'Install Mémo',
    installHint: 'Add Mémo to your home screen to use it like an app, even offline.'
  },
  welcome: {
    cards: [
      { title: 'Get the instructions', body: 'Mémo has a small instruction file. Share or copy it into any AI chatbot.' },
      { title: 'Ask your AI', body: 'Give the AI your chapter or notes plus the instructions, and ask it to create an assessment.' },
      { title: 'Paste here', body: 'Copy the AI’s answer into Mémo and practise – anywhere, even offline.' }
    ],
    next: 'Next',
    start: 'Get started',
    sample: 'A sample assessment is already in your library so you can try Mémo now.',
    helpHint: 'Need help? Tap {help} at the top of the home screen at any time.'
  },
  importer: {
    title: 'Import assessment',
    paste: 'Paste',
    upload: 'Upload file',
    pasteButton: 'Paste from clipboard',
    pasteFailed: 'Long-press the box and choose Paste.',
    placeholder: 'Paste the AI’s answer here. Extra chat text around the assessment is fine.',
    chooseFile: 'Choose a .txt or .md file',
    readFailed: 'That file could not be read.',
    summary: (s: number, q: number) => `${s} section${s === 1 ? '' : 's'}, ${q} question${q === 1 ? '' : 's'}`,
    skipped: (n: number) => `${n} question${n === 1 ? '' : 's'} skipped`,
    noProblems: 'No problems found.',
    problems: 'Problems',
    fixRequest: 'Copy fix request',
    fixHint: 'Paste this message back to the AI to get a corrected assessment.',
    label: 'Label',
    folder: 'Folder',
    save: 'Save assessment',
    duplicate: (label: string) => `You already imported this assessment as “${label}”.`,
    saved: 'Assessment saved',
    unsupported: 'needs a newer version of Mémo',
    severity: { fatal: 'Cannot import', error: 'Skipped', warning: 'Warning', info: 'Note' }
  },
  instructions: {
    title: 'Get instructions',
    lead: 'Mémo works with any AI chatbot. Give it this instruction file together with your study material.',
    steps: [
      'Share, copy or download the instruction file below.',
      'In your AI chatbot, attach your chapter, notes or photos of pages, plus the instruction file.',
      'Ask it to create an assessment. Then copy its code block and import it into Mémo.'
    ],
    copy: 'Copy instructions',
    download: 'Download',
    share: 'Share to AI app',
    promptTitle: 'Example message for your AI',
    prompt: 'Using the attached instructions, create an assessment on the attached chapter.',
    /** Shown above the instruction file: the AI writes the assessment in the app's language. */
    languageNote: (language: string) => `The AI will be asked to write the questions in ${language}.`,
    copyPrompt: 'Copy message',
    preview: 'Show the instruction file',
    copyFailed: 'This browser blocks copying. Use Download, or open Mémo in Chrome or Safari and try again.',
    sharedByCopy: 'Sharing isn’t available in this browser, so the instructions were copied instead. Paste them into your AI app.'
  },
  source: {
    open: 'View, edit or share',
    title: 'Assessment text',
    edit: 'Edit',
    share: 'Share',
    download: 'Download .txt',
    hint: 'Keep the lines that start with @@ and the words before each colon, such as TEXT:.',
    saveTitle: 'This assessment has progress or scores',
    saveCopy: 'Save as a new copy (keeps them)',
    replace: 'Replace (clears them)',
    errorsTitle: 'Save with problems?',
    errorsMsg: 'Some questions cannot be read and will be left out.',
    saved: 'Changes saved',
    copiedToShare: 'Sharing is not available here, so the text was copied.',
    copyFailed: 'Could not copy the text.',
    copyName: 'copy'
  },
  backup: {
    backup: 'Backup',
    restore: 'Restore',
    hint: 'A backup holds your folders and assessments, not progress or scores.',
    fileName: 'File name',
    ready: 'Checked and ready. Assessments: {a}. Folders: {f}.',
    skipped: 'Cannot be read, so left out: {names}',
    nothing: 'There is nothing to back up yet.',
    failed: 'The backup file could not be made.',
    done: 'Backup saved. Look in your downloads.',
    notBackup: 'This is not a Mémo backup file, or it is damaged.',
    newer: 'This backup was made by a newer version of Mémo. Please update the app.',
    namesTitle: 'Choose new names',
    namesText: 'These names are already in use. Your backup file will not be changed.',
    folder: 'Folder',
    assessment: 'Assessment',
    taken: 'This name is already in use.',
    empty: 'Enter a name.',
    confirm: 'Restore',
    restored: 'Restore complete.',
    summary: 'Assessments: {a}. Folders: {f}.'
  },
  outline: {
    start: 'Start',
    continue: 'Continue',
    submit: 'Submit',
    reset: 'Reset assessment',
    resetTitle: 'Reset assessment?',
    resetMsg: 'This clears all answers, flags and checks for this assessment. Questions and options will be shuffled again. Past scores are kept.',
    answered: 'Answered',
    remaining: 'Remaining',
    flagged: 'Flagged',
    flaggedOnly: 'Flagged only',
    sectionLine: (n: number, label: string, q: number) => `Section ${n}: ${label}, ${q} question${q === 1 ? '' : 's'}`,
    sectionOnly: (n: number) => `Section ${n}`,
    unsupported: 'This section needs a newer version of Mémo.',
    history: 'Past attempts',
    attemptLine: (n: number, c: number, total: number) => `Attempt ${n}: ${c}/${total}`,
    notFound: 'This assessment could not be opened.',
    noneFlagged: 'No flagged questions.'
  },
  question: {
    of: (i: number, n: number) => `${i} / ${n}`,
    check: 'Check',
    showAnswer: 'Show answer',
    explain: 'Explain',
    hideExplain: 'Back to question',
    retry: 'Retry question',
    flag: 'Flag',
    unflag: 'Unflag',
    previous: 'Previous',
    next: 'Next',
    outline: 'Outline',
    submit: 'Submit',
    correct: 'Correct!',
    wrong: 'Not quite – try again',
    revealed: 'Correct answer shown',
    locked: 'Answer locked. Use Retry to try again.',
    chooseOne: 'Choose one answer',
    chooseMany: 'Select all that apply',
    trueLabel: 'True',
    falseLabel: 'False',
    matchHint: 'Tap an item on the left, then its match on the right.',
    typeAnswer: 'Type your answer',
    bankHint: 'Tap a word to fill the selected blank.',
    nameBankHint: 'Tap the correct answer.',
    explanation: 'Explanation',
    yourAnswer: 'Your answer',
    correctAnswer: 'Correct answer',
    noAnswer: 'No answer',
    review: 'Review',
    submitTitle: 'Submit assessment?',
    submitUnanswered: (n: number) => `${n} question${n === 1 ? ' is' : 's are'} unanswered. Submit anyway?`,
    submitAll: 'Your answers will be graded.',
    accepted: 'Also accepted'
  },
  results: {
    title: 'Results',
    score: (c: number, n: number) => `${c} of ${n} correct`,
    correct: 'Correct',
    wrong: 'Wrong',
    unanswered: 'Unanswered',
    flagged: 'Flagged',
    all: 'All',
    bySection: 'By section',
    again: 'Practise again',
    outline: 'Back to outline',
    none: 'No questions in this list.',
    great: 'Great work!',
    good: 'Good effort!',
    keepGoing: 'Keep practising!'
  },
  bin: {
    title: 'Recycle bin',
    empty: 'The recycle bin is empty.',
    emptyBin: 'Empty bin',
    emptyTitle: 'Empty the recycle bin?',
    emptyMsg: 'Everything in the bin will be deleted permanently. This cannot be undone.',
    deleteForever: 'Delete forever',
    deleteTitle: 'Delete permanently?',
    deleteMsg: 'This cannot be undone.',
    folder: (n: number) => `Folder with ${n} assessment${n === 1 ? '' : 's'}`,
    deleted: (d: string) => `deleted ${d}`
  },
  settings: {
    title: 'Settings',
    appearance: 'Appearance',
    theme: 'Theme',
    themes: { system: 'System', light: 'Light', dark: 'Dark' },
    motion: 'Animations',
    motions: { full: 'Full', reduced: 'Reduced', off: 'Off' },
    language: 'Language',
    profile: 'Profile',
    profileName: 'Your name',
    storage: 'Storage',
    persisted: 'Protected from automatic clean-up by the browser.',
    notPersisted: 'The browser may clear Mémo’s data if the phone runs low on space. Installing Mémo usually protects it.',
    clearWarning: 'Clearing this browser’s site data deletes everything in Mémo.',
    used: (mb: string) => `${mb} MB used`,
    install: 'Install',
    installed: 'Mémo is installed.',
    iosInstall: 'On iPhone or iPad: tap the Share button in Safari, then “Add to Home Screen”.',
    about: 'About',
    version: (v: string) => `Version ${v}`,
    privacy: 'Privacy',
    privacyText:
      'Mémo stores everything on this device and sends nothing anywhere. There are no accounts, no tracking and no servers. Your assessments, answers and settings never leave your phone.'
  },
  help: {
    title: 'Help',
    button: 'Help',
    lead: 'New to Mémo? Follow the topics in order, starting with number 1. Tap a topic to open it.',
    instructionsButton: 'Get the instruction file',
    howToRead: 'Words in bold are the names of buttons in Mémo. The small pictures show what the buttons look like.',
    /** The animated examples shown above the steps of some topics. */
    demo: {
      label: 'Animated example of these steps. The same steps are written below it.',
      tapStep: 'Tap a step to see it in the example.',
      play: 'Play example',
      pause: 'Pause example',
      browser: 'Browser',
      aiApp: 'AI chat',
      installApp: 'Install app?',
      addToHome: 'Add to Home Screen',
      add: 'Add',
      share: 'Share',
      newChat: 'New chat',
      message: 'Message',
      photos: 'Photos',
      files: 'Files',
      aiReply: 'Here is your assessment.',
      preference: "Only multiple choice, 15 questions.",
      quizName: 'Plants',
      question: 'What do plants need to make their food?',
      options: ['Sunlight', 'Sand', 'Salt'],
      why: 'Plants use the energy in sunlight to turn water and air into sugar.',
      saved: 'Answer saved'
    },
    topics: [
      {
        title: 'What Mémo does',
        steps: [
          'Mémo turns your study material into practice quizzes.',
          'An AI chat app, such as ChatGPT or Gemini, writes the questions for you.',
          'Mémo shows the questions one at a time, checks your answers and gives you a score.',
          "Mémo can ask five kinds of questions:\n- Multiple choice: pick one answer, or several.\n- True or false.\n- Match the following: pair each item on one side with its match on the other.\n- Fill in the blanks: type the missing words, or pick them from a word bank.\n- Name the following: type the answer, or pick it from a list.",
          'Once a quiz is in Mémo, you can practise it again and again, even without internet.'
        ]
      },
      {
        title: 'Put Mémo on your home screen',
        steps: [
          'Open Mémo in Chrome on Android, or in Safari on iPhone.',
          'Android: when you see [[home.install]] on the home screen, tap [[settings.install]] {install}. Then confirm.',
          'iPhone: tap the Share button {share} at the bottom of Safari. Scroll down, tap “Add to Home Screen”, then tap “Add”.',
          'Mémo now has its own icon on your phone. Next time, open Mémo from that icon.'
        ]
      },
      {
        title: 'Get the instruction file',
        steps: [
          'Tap [[help.instructionsButton]] at the top of this page.',
          'Tap [[instructions.share]] {share} and choose your AI app, for example ChatGPT or Gemini.',
          'If sharing does not work, tap [[common.copy]] {clipboard}. You will paste it into the AI app later.',
          'The instruction file tells the AI exactly how to write questions that Mémo can read.'
        ]
      },
      {
        title: 'Ask an AI to make your quiz',
        steps: [
          'Open your AI app, for example ChatGPT or Gemini, and start a new chat.',
          'Tap the attach button in the AI app (usually + or a paper clip). Choose photos of your book pages, a document or your notes.',
          'Add the instruction file too. If you copied it, press and hold in the message box, then tap Paste.',
          'Write a short message, for example: “Using the attached instructions, create an assessment on the attached chapter.”',
          "You can also tell the AI what you want. A quiz can have up to 100 questions. For example:\n- “Only multiple choice and true or false.”\n- “Make 15 questions.”\n- “Make it harder” or “Keep it simple.”\n- “Focus on the part about photosynthesis.”\n- “Let me type the answers instead of choosing from a list.”",
          'Send the message and wait until the AI has finished writing.'
        ]
      },
      {
        title: 'Bring the quiz into Mémo',
        steps: [
          'In the AI app, find the box that starts with @@BEGIN ASSESSMENT. Tap its copy button (usually two small squares).',
          'Open Mémo and tap [[home.import]] {plus} at the bottom of the home screen.',
          'Tap [[importer.pasteButton]] {clipboard}. If nothing appears, press and hold in the big box, then tap Paste.',
          'Mémo shows the name of the quiz and how many questions it has. Check the name, then tap [[importer.save]].',
          'On Android you can also tap Share in the AI app and choose Mémo. The quiz opens in Mémo, ready to save.'
        ]
      },
      {
        title: 'Answer the questions',
        steps: [
          'On the home screen, tap your quiz. You see the list of its sections.',
          'Tap [[outline.start]]. The first question appears on a card.',
          'Tap your answer. Some questions ask you to type a word, tap a word from a list, or match items on the left with items on the right.',
          'Tap [[question.next]] {next} to go to the next question, or {back} to go back. You can also swipe the card sideways.',
          'Your answers are saved straight away. If you close Mémo, you can continue later where you stopped.'
        ]
      },
      {
        title: 'Check an answer and learn from it',
        steps: [
          'Tap [[question.check]] {check} to see if your answer is right.',
          'Green with a tick means correct. Red with a cross means not yet: change your answer and tap [[question.check]] again.',
          'Stuck? Tap [[question.showAnswer]] {eye} to see the correct answer.',
          'Tap [[question.explain]] {bulb} to turn the card over and read why. Tap [[question.hideExplain]] to turn it back.',
          'Tap [[question.retry]] {refresh} to clear the question and try it again.'
        ]
      },
      {
        title: 'Mark questions to come back to',
        steps: [
          'Not sure about a question? Tap the flag {flag} at the top of the screen.',
          'Tap the list button {list} at the top to see all the questions. Marked questions show a small flag.',
          'Tap [[outline.flagged]] in the list to show only the marked questions, then tap a number to go to that question.'
        ]
      },
      {
        title: 'Finish and see your score',
        steps: [
          'When you have answered everything, tap [[question.submit]] on the last question, or in the list.',
          'Mémo shows your score and how you did in each section.',
          'Tap [[results.wrong]] to see only the questions you got wrong. Tap a question to see your answer, the correct answer and the explanation.'
        ]
      },
      {
        title: 'Practise again',
        steps: [
          'On the results screen, tap [[results.again]] {refresh}.',
          'The questions and answers come in a new order, so you cannot simply remember where the right answer was.',
          'Your earlier scores are kept under [[outline.history]] in the list of the quiz.'
        ]
      },
      {
        title: 'Keep your quizzes tidy',
        steps: [
          'To make a folder, tap {plus} next to [[home.all]] on the home screen, type a name and tap [[common.save]].',
          'To rename, colour or delete a folder, press and hold its name.',
          'When you have more than two folders, change their order like this: tap [[home.allFolders]], tap {more} at the top of the window, drag the lines up or down and tap [[common.ok]].',
          'Tap the three dots {more} next to a quiz to rename it, move it to a folder or delete it.',
          'Deleted quizzes go to the recycle bin {trash}. Open it from the top of the home screen to restore a quiz or delete it for good.',
          'Use the search box {search} to find a quiz by its name.'
        ]
      },
      {
        title: 'Change the language or the look',
        steps: [
          'Tap the globe {globe} at the top of the home screen.',
          'Tap your language, then tap [[language.confirm]] {check}.',
          'Tap the settings button {settings} to choose a light or dark look, or fewer animations.'
        ]
      },
      {
        title: 'If something goes wrong',
        steps: [
          'Mémo says no assessment was found: go back to the AI app and copy its whole answer again, including the line @@BEGIN ASSESSMENT.',
          'Mémo lists problems: tap [[importer.fixRequest]], paste it into the same AI chat and send it. Then bring the new answer into Mémo.',
          'Copy or Share does not work: on the instruction page tap [[instructions.download]] {download}, then attach the downloaded file in the AI app.',
          'Your quizzes are kept on this phone only. Clearing your browser’s data deletes them, so do not clear it.'
        ]
      }
    ]
  },
  update: {
    ready: 'A new version of Mémo is ready.',
    reload: 'Reload',
    offlineReady: 'Mémo is ready to work offline.'
  }
};

export type Strings = typeof en;
