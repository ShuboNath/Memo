// Spanish
import type { Strings } from './en';
import { plural } from './plural';

const p = plural('es');
const preguntas = (n: number) => p(n, { one: '# pregunta', other: '# preguntas' });

export const es: Strings = {
  appName: 'Mémo',
  language: { button: 'Idioma', title: 'Elige tu idioma', confirm: 'Confirmar' },
  types: {
    MCQ: 'Opción múltiple',
    TRUE_FALSE: 'Verdadero o falso',
    MATCH: 'Relacionar',
    FILL_BLANKS: 'Completar los espacios',
    NAME: 'Nombrar'
  },
  a11y: {
    folders: 'Carpetas',
    sort: 'Ordenar',
    wordBank: 'Banco de palabras',
    blank: (n) => `Espacio ${n}`,
    leftItems: 'Elementos de la izquierda',
    rightItems: 'Elementos de la derecha',
    matchedWith: (text, n) => `${text}, relacionado con ${n}`,
    question: (n) => `Pregunta ${n}`
  },
  common: {
    back: 'Atrás',
    cancel: 'Cancelar',
    save: 'Guardar',
    delete: 'Eliminar',
    rename: 'Cambiar nombre',
    restore: 'Restaurar',
    undo: 'Deshacer',
    close: 'Cerrar',
    copy: 'Copiar',
    copied: 'Copiado',
    more: 'Más acciones',
    ok: 'Aceptar'
  },
  home: {
    title: 'Tus evaluaciones',
    search: 'Buscar evaluaciones',
    all: 'Todas',
    recent: 'Abiertas recientemente',
    recentClear: 'Borrar',
    recentClearTitle: '¿Borrar las abiertas recientemente?',
    recentClearMsg: 'Solo se borra esta lista. Tus evaluaciones y puntuaciones se conservan.',
    recentEmpty: 'No has abierto nada últimamente.',
    allFolders: 'Todas las carpetas',
    newFolder: 'Nueva carpeta',
    folderName: 'Nombre de la carpeta',
    renameFolder: 'Cambiar nombre de la carpeta',
    deleteFolder: 'Mover la carpeta a la papelera',
    deleteFolderMsg: (n) =>
      n
        ? p(n, {
            one: 'La carpeta y la evaluación que contiene se moverán a la papelera.',
            other: 'La carpeta y las # evaluaciones que contiene se moverán a la papelera.'
          })
        : 'La carpeta se moverá a la papelera.',
    import: 'Importar',
    sortNewest: 'Recientes',
    sortName: 'A–Z',
    sortCustom: 'Manual',
    unfiledOnly: 'Solo sin carpeta',
    allFiled: 'Todo está en una carpeta.',
    colour: 'Color',
    arrangeFolders: 'Ordenar carpetas',
    dragHint: 'Arrastra las tres rayas para mover un cuestionario.',
    editOrder: 'Editar orden',
    empty: 'Todavía no hay evaluaciones',
    emptyHint: 'Consigue las instrucciones, pide a tu IA que cree una evaluación y luego impórtala aquí.',
    emptySearch: 'No hay resultados para tu búsqueda.',
    questions: preguntas,
    inProgress: (a, n) => `En curso: ${a}/${n} respondidas`,
    lastScore: (c, n) => `Última puntuación: ${c}/${n}`,
    notStarted: 'Sin empezar',
    moveTo: 'Mover a una carpeta',
    noFolder: 'Sin carpeta',
    movedToBin: 'Movida a la papelera',
    renameAssessment: 'Cambiar nombre de la evaluación',
    label: 'Nombre',
    instructions: 'Obtener instrucciones',
    bin: 'Papelera',
    settings: 'Ajustes',
    install: 'Instalar Mémo',
    installHint: 'Añade Mémo a tu pantalla de inicio para usarlo como una aplicación, incluso sin conexión.'
  },
  welcome: {
    cards: [
      { title: 'Consigue las instrucciones', body: 'Mémo tiene un pequeño archivo de instrucciones. Compártelo o cópialo en cualquier chat de IA.' },
      { title: 'Pregunta a tu IA', body: 'Dale a la IA tu capítulo o tus apuntes junto con las instrucciones y pídele que cree una evaluación.' },
      { title: 'Pégala aquí', body: 'Copia la respuesta de la IA en Mémo y practica donde quieras, incluso sin conexión.' }
    ],
    next: 'Siguiente',
    start: 'Empezar',
    sample: 'Ya tienes una evaluación de ejemplo en tu biblioteca para probar Mémo ahora.',
    helpHint: "¿Necesitas ayuda? Toca {help} arriba en la pantalla de inicio cuando quieras."
  },
  importer: {
    title: 'Importar evaluación',
    paste: 'Pegar',
    upload: 'Subir archivo',
    pasteButton: 'Pegar del portapapeles',
    pasteFailed: 'Mantén pulsado el cuadro y elige Pegar.',
    placeholder: 'Pega aquí la respuesta de la IA. No importa si incluye otro texto del chat.',
    chooseFile: 'Elige un archivo .txt o .md',
    readFailed: 'No se pudo leer ese archivo.',
    summary: (s, q) => `${p(s, { one: '# sección', other: '# secciones' })}, ${preguntas(q)}`,
    skipped: (n) => p(n, { one: '# pregunta omitida', other: '# preguntas omitidas' }),
    noProblems: 'No se encontraron problemas.',
    problems: 'Problemas',
    fixRequest: 'Copiar petición de corrección',
    fixHint: 'Pega este mensaje en la IA para recibir una evaluación corregida.',
    label: 'Nombre',
    folder: 'Carpeta',
    save: 'Guardar evaluación',
    duplicate: (label) => `Ya importaste esta evaluación como «${label}».`,
    saved: 'Evaluación guardada',
    unsupported: 'necesita una versión más reciente de Mémo',
    severity: { fatal: 'No se puede importar', error: 'Omitida', warning: 'Aviso', info: 'Nota' }
  },
  instructions: {
    title: 'Obtener instrucciones',
    lead: 'Mémo funciona con cualquier chat de IA. Dale este archivo de instrucciones junto con tu material de estudio.',
    steps: [
      'Comparte, copia o descarga el archivo de instrucciones.',
      'En tu chat de IA, adjunta tu capítulo, tus apuntes o fotos de las páginas, además del archivo de instrucciones.',
      'Pídele que cree una evaluación. Después copia su bloque de código e impórtalo en Mémo.'
    ],
    copy: 'Copiar instrucciones',
    download: 'Descargar',
    share: 'Compartir con la IA',
    promptTitle: 'Mensaje de ejemplo para tu IA',
    prompt: 'Usando las instrucciones adjuntas, crea una evaluación sobre el capítulo adjunto.',
    languageNote: (language) => `Se pedirá a la IA que escriba las preguntas en ${language}.`,
    copyPrompt: 'Copiar mensaje',
    preview: 'Ver el archivo de instrucciones',
    copyFailed: 'Este navegador no permite copiar. Usa Descargar, o abre Mémo en Chrome o Safari y vuelve a intentarlo.',
    sharedByCopy: 'Este navegador no permite compartir, así que se copiaron las instrucciones. Pégalas en tu aplicación de IA.'
  },
  source: {
    open: 'Ver, editar o compartir',
    title: 'Texto de la evaluación',
    edit: 'Editar',
    share: 'Compartir',
    download: 'Descargar .txt',
    hint: 'Conserva las líneas que empiezan por @@ y las palabras antes de cada dos puntos, como TEXT:.',
    saveTitle: 'Esta evaluación tiene progreso o puntuaciones',
    saveCopy: 'Guardar como copia nueva (se conservan)',
    replace: 'Reemplazar (se borran)',
    errorsTitle: '¿Guardar con problemas?',
    errorsMsg: 'Algunas preguntas no se pueden leer y quedarán fuera.',
    saved: 'Cambios guardados',
    copiedToShare: 'Aquí no se puede compartir, así que se copió el texto.',
    copyFailed: 'No se pudo copiar el texto.',
    copyName: 'copia'
  },
  backup: {
    backup: 'Hacer copia de seguridad',
    restore: 'Restaurar',
    hint: 'La copia guarda tus carpetas y evaluaciones, no el progreso ni las puntuaciones.',
    fileName: 'Nombre del archivo',
    ready: 'Revisado y listo. Evaluaciones: {a}. Carpetas: {f}.',
    skipped: 'No se pueden leer y se omiten: {names}',
    nothing: 'Todavía no hay nada que copiar.',
    failed: 'No se pudo crear la copia de seguridad.',
    done: 'Copia guardada. Búscala en tus descargas.',
    notBackup: 'No es una copia de Mémo o está dañada.',
    newer: 'Esta copia se hizo con una versión más reciente de Mémo. Actualiza la app.',
    namesTitle: 'Elige nombres nuevos',
    namesText: 'Estos nombres ya se usan. Tu archivo de copia no se modificará.',
    folder: 'Carpeta',
    assessment: 'Evaluación',
    taken: 'Este nombre ya está en uso.',
    empty: 'Escribe un nombre.',
    confirm: 'Restaurar',
    restored: 'Restauración completada.',
    summary: 'Evaluaciones: {a}. Carpetas: {f}.'
  },
  outline: {
    start: 'Empezar',
    continue: 'Continuar',
    submit: 'Entregar',
    reset: 'Reiniciar evaluación',
    resetTitle: '¿Reiniciar la evaluación?',
    resetMsg: 'Se borrarán todas las respuestas, marcas y comprobaciones de esta evaluación. Las preguntas y opciones se volverán a mezclar. Las puntuaciones anteriores se conservan.',
    answered: 'Respondidas',
    remaining: 'Pendientes',
    flagged: 'Marcadas',
    flaggedOnly: 'Solo marcadas',
    sectionLine: (n, label, q) => `Sección ${n}: ${label}, ${preguntas(q)}`,
    sectionOnly: (n) => `Sección ${n}`,
    unsupported: 'Esta sección necesita una versión más reciente de Mémo.',
    history: 'Intentos anteriores',
    attemptLine: (n, c, total) => `Intento ${n}: ${c}/${total}`,
    notFound: 'No se pudo abrir esta evaluación.',
    noneFlagged: 'No hay preguntas marcadas.'
  },
  question: {
    of: (i, n) => `${i} / ${n}`,
    check: 'Comprobar',
    showAnswer: 'Ver respuesta',
    explain: 'Explicación',
    hideExplain: 'Volver a la pregunta',
    retry: 'Reintentar pregunta',
    flag: 'Marcar',
    unflag: 'Quitar marca',
    previous: 'Anterior',
    next: 'Siguiente',
    outline: 'Índice',
    submit: 'Entregar',
    correct: '¡Correcto!',
    wrong: 'No del todo, inténtalo de nuevo',
    revealed: 'Se muestra la respuesta correcta',
    locked: 'Respuesta bloqueada. Usa Reintentar para volver a intentarlo.',
    chooseOne: 'Elige una respuesta',
    chooseMany: 'Selecciona todas las correctas',
    trueLabel: 'Verdadero',
    falseLabel: 'Falso',
    matchHint: 'Toca un elemento de la izquierda y después su pareja a la derecha.',
    typeAnswer: 'Escribe tu respuesta',
    bankHint: 'Toca una palabra para completar el espacio seleccionado.',
    nameBankHint: 'Toca la respuesta correcta.',
    explanation: 'Explicación',
    yourAnswer: 'Tu respuesta',
    correctAnswer: 'Respuesta correcta',
    noAnswer: 'Sin respuesta',
    review: 'Revisión',
    submitTitle: '¿Entregar la evaluación?',
    submitUnanswered: (n) =>
      p(n, { one: 'Hay 1 pregunta sin responder. ¿Entregar de todos modos?', other: 'Hay # preguntas sin responder. ¿Entregar de todos modos?' }),
    submitAll: 'Se calificarán tus respuestas.',
    accepted: 'También válido'
  },
  results: {
    title: 'Resultados',
    score: (c, n) => `${c} de ${n} correctas`,
    correct: 'Correctas',
    wrong: 'Incorrectas',
    unanswered: 'Sin responder',
    flagged: 'Marcadas',
    all: 'Todas',
    bySection: 'Por sección',
    again: 'Practicar de nuevo',
    outline: 'Volver al índice',
    none: 'No hay preguntas en esta lista.',
    great: '¡Muy bien!',
    good: '¡Buen trabajo!',
    keepGoing: '¡Sigue practicando!'
  },
  bin: {
    title: 'Papelera',
    empty: 'La papelera está vacía.',
    emptyBin: 'Vaciar papelera',
    emptyTitle: '¿Vaciar la papelera?',
    emptyMsg: 'Todo lo que hay en la papelera se eliminará para siempre. No se puede deshacer.',
    deleteForever: 'Eliminar para siempre',
    deleteTitle: '¿Eliminar para siempre?',
    deleteMsg: 'No se puede deshacer.',
    folder: (n) => p(n, { one: 'Carpeta con 1 evaluación', other: 'Carpeta con # evaluaciones' }),
    deleted: (d) => `eliminado el ${d}`
  },
  settings: {
    title: 'Ajustes',
    appearance: 'Apariencia',
    theme: 'Tema',
    themes: { system: 'Sistema', light: 'Claro', dark: 'Oscuro' },
    motion: 'Animaciones',
    motions: { full: 'Completas', reduced: 'Reducidas', off: 'Desactivadas' },
    language: 'Idioma',
    profile: 'Perfil',
    profileName: 'Tu nombre',
    storage: 'Almacenamiento',
    persisted: 'Protegido contra la limpieza automática del navegador.',
    notPersisted: 'El navegador podría borrar los datos de Mémo si el teléfono se queda sin espacio. Instalar Mémo suele protegerlos.',
    clearWarning: 'Si borras los datos del sitio en este navegador, se borrará todo lo que hay en Mémo.',
    used: (mb) => `${mb} MB en uso`,
    install: 'Instalar',
    installed: 'Mémo está instalado.',
    iosInstall: 'En iPhone o iPad: toca el botón Compartir en Safari y luego «Añadir a pantalla de inicio».',
    about: 'Acerca de',
    version: (v) => `Versión ${v}`,
    privacy: 'Privacidad',
    privacyText:
      'Mémo guarda todo en este dispositivo y no envía nada a ningún sitio. No hay cuentas, ni seguimiento, ni servidores. Tus evaluaciones, respuestas y ajustes nunca salen de tu teléfono.'
  },
  help: {
    title: "Ayuda",
    button: "Ayuda",
    lead: "¿Eres nuevo en Mémo? Sigue los temas en orden, empezando por el número 1. Toca un tema para abrirlo.",
    instructionsButton: "Obtener el archivo de instrucciones",
    howToRead: "Las palabras en negrita son nombres de botones de Mémo. Los dibujos pequeños muestran cómo son esos botones.",
    demo: {
      label: "Ejemplo animado de estos pasos. Los mismos pasos están escritos debajo.",
      tapStep: "Toca un paso para verlo en el ejemplo.",
      play: "Reproducir ejemplo",
      pause: "Pausar ejemplo",
      browser: "Navegador",
      aiApp: "Chat de IA",
      installApp: "¿Instalar la aplicación?",
      addToHome: "Añadir a pantalla de inicio",
      add: "Añadir",
      share: "Compartir",
      newChat: "Nuevo chat",
      message: "Mensaje",
      photos: "Fotos",
      files: "Archivos",
      aiReply: "Aquí tienes tu evaluación.",
      preference: "Solo opción múltiple, 15 preguntas.",
      quizName: "Las plantas",
      question: "¿Qué necesitan las plantas para fabricar su alimento?",
      options: ["Luz solar", "Arena", "Sal"],
      why: "Las plantas usan la energía de la luz solar para convertir el agua y el aire en azúcar.",
      saved: "Respuesta guardada"
    },
    topics: [
      {
        title: "Qué hace Mémo",
        steps: [
          "Mémo convierte tu material de estudio en cuestionarios para practicar.",
          "Una aplicación de chat con IA, como ChatGPT o Gemini, escribe las preguntas por ti.",
          "Mémo muestra las preguntas una a una, comprueba tus respuestas y te da una puntuación.",
          "Mémo puede hacer cinco tipos de preguntas:\n- Opción múltiple: elige una respuesta o varias.\n- Verdadero o falso.\n- Relacionar: une cada elemento de un lado con su pareja del otro.\n- Completar los espacios: escribe las palabras que faltan o elígelas de un banco de palabras.\n- Nombrar: escribe la respuesta o elígela de una lista.",
          "Cuando un cuestionario está en Mémo, puedes practicarlo una y otra vez, incluso sin internet."
        ]
      },
      {
        title: "Pon Mémo en tu pantalla de inicio",
        steps: [
          "Abre Mémo en Chrome si tienes Android, o en Safari si tienes iPhone.",
          "Android: cuando veas [[home.install]] en la pantalla de inicio, toca [[settings.install]] {install}. Después confirma.",
          "iPhone: toca el botón Compartir {share} en la parte de abajo de Safari. Baja, toca «Añadir a pantalla de inicio» y luego «Añadir».",
          "Ahora Mémo tiene su propio icono en tu teléfono. La próxima vez, ábrelo desde ese icono."
        ]
      },
      {
        title: "Consigue el archivo de instrucciones",
        steps: [
          "Toca [[help.instructionsButton]] arriba en esta página.",
          "Toca [[instructions.share]] {share} y elige tu aplicación de IA, por ejemplo ChatGPT o Gemini.",
          "Si compartir no funciona, toca [[common.copy]] {clipboard}. Después lo pegarás en la aplicación de IA.",
          "El archivo de instrucciones le dice a la IA exactamente cómo escribir preguntas que Mémo pueda leer."
        ]
      },
      {
        title: "Pide a una IA que haga tu cuestionario",
        steps: [
          "Abre tu aplicación de IA, por ejemplo ChatGPT o Gemini, y empieza un chat nuevo.",
          "Toca el botón de adjuntar de la aplicación de IA (normalmente + o un clip). Elige fotos de las páginas de tu libro, un documento o tus apuntes.",
          "Añade también el archivo de instrucciones. Si lo copiaste, mantén pulsado el cuadro de mensaje y toca Pegar.",
          "Escribe un mensaje corto, por ejemplo: «Usando las instrucciones adjuntas, crea una evaluación sobre el capítulo adjunto».",
          "También puedes decirle a la IA lo que quieres. Un cuestionario puede tener hasta 100 preguntas. Por ejemplo:\n- «Solo opción múltiple y verdadero o falso.»\n- «Haz 15 preguntas.»\n- «Hazlo más difícil» o «Que sea sencillo.»\n- «Céntrate en la parte sobre la fotosíntesis.»\n- «Déjame escribir las respuestas en lugar de elegirlas de una lista.»",
          "Envía el mensaje y espera a que la IA termine de escribir."
        ]
      },
      {
        title: "Lleva el cuestionario a Mémo",
        steps: [
          "En la aplicación de IA, busca el cuadro que empieza por @@BEGIN ASSESSMENT. Toca su botón de copiar (normalmente dos cuadraditos).",
          "Abre Mémo y toca [[home.import]] {plus} abajo en la pantalla de inicio.",
          "Toca [[importer.pasteButton]] {clipboard}. Si no aparece nada, mantén pulsado el cuadro grande y toca Pegar.",
          "Mémo muestra el nombre del cuestionario y cuántas preguntas tiene. Revisa el nombre y toca [[importer.save]].",
          "En Android también puedes tocar Compartir en la aplicación de IA y elegir Mémo. El cuestionario se abre en Mémo listo para guardar."
        ]
      },
      {
        title: "Responde las preguntas",
        steps: [
          "En la pantalla de inicio, toca tu cuestionario. Verás la lista de sus secciones.",
          "Toca [[outline.start]]. La primera pregunta aparece en una tarjeta.",
          "Toca tu respuesta. Algunas preguntas te piden escribir una palabra, tocar una palabra de una lista o relacionar elementos de la izquierda con los de la derecha.",
          "Toca [[question.next]] {next} para pasar a la siguiente pregunta, o {back} para volver. También puedes deslizar la tarjeta hacia un lado.",
          "Tus respuestas se guardan al momento. Si cierras Mémo, puedes seguir después donde lo dejaste."
        ]
      },
      {
        title: "Comprueba una respuesta y aprende de ella",
        steps: [
          "Toca [[question.check]] {check} para ver si tu respuesta es correcta.",
          "Verde con una marca significa correcto. Rojo con una cruz significa que aún no: cambia tu respuesta y toca [[question.check]] otra vez.",
          "¿Te has atascado? Toca [[question.showAnswer]] {eye} para ver la respuesta correcta.",
          "Toca [[question.explain]] {bulb} para dar la vuelta a la tarjeta y leer por qué. Toca [[question.hideExplain]] para volver.",
          "Toca [[question.retry]] {refresh} para borrar la pregunta e intentarlo de nuevo."
        ]
      },
      {
        title: "Marca preguntas para volver a ellas",
        steps: [
          "¿No estás seguro de una pregunta? Toca la bandera {flag} en la parte de arriba de la pantalla.",
          "Toca el botón de lista {list} arriba para ver todas las preguntas. Las marcadas tienen una banderita.",
          "Toca [[outline.flagged]] en la lista para ver solo las preguntas marcadas y luego toca un número para ir a esa pregunta."
        ]
      },
      {
        title: "Termina y mira tu puntuación",
        steps: [
          "Cuando hayas respondido todo, toca [[question.submit]] en la última pregunta o en la lista.",
          "Mémo muestra tu puntuación y cómo te fue en cada sección.",
          "Toca [[results.wrong]] para ver solo las preguntas que fallaste. Toca una pregunta para ver tu respuesta, la respuesta correcta y la explicación."
        ]
      },
      {
        title: "Practica de nuevo",
        steps: [
          "En la pantalla de resultados, toca [[results.again]] {refresh}.",
          "Las preguntas y respuestas salen en otro orden, así que no basta con recordar dónde estaba la respuesta correcta.",
          "Tus puntuaciones anteriores se guardan en [[outline.history]], en la lista del cuestionario."
        ]
      },
      {
        title: "Mantén tus cuestionarios ordenados",
        steps: [
          "Para crear una carpeta, toca {plus} junto a [[home.all]] en la pantalla de inicio, escribe un nombre y toca [[common.save]].",
          'Para cambiar el nombre o el color de una carpeta, o borrarla, mantén pulsado su nombre.',
          'Si tienes más de dos carpetas, cambia su orden así: toca [[home.allFolders]], toca {more} en la parte superior de la ventana, arrastra las rayas arriba o abajo y toca [[common.ok]].',
          "Toca los tres puntos {more} junto a un cuestionario para cambiarle el nombre, moverlo a una carpeta o eliminarlo.",
          "Los cuestionarios eliminados van a la papelera {trash}. Ábrela desde arriba en la pantalla de inicio para restaurar un cuestionario o eliminarlo para siempre.",
          "Usa el cuadro de búsqueda {search} para encontrar un cuestionario por su nombre."
        ]
      },
      {
        title: "Cambia el idioma o el aspecto",
        steps: [
          "Toca el globo {globe} arriba en la pantalla de inicio.",
          "Toca tu idioma y luego [[language.confirm]] {check}.",
          "Toca el botón de ajustes {settings} para elegir un aspecto claro u oscuro, o menos animaciones."
        ]
      },
      {
        title: "Si algo sale mal",
        steps: [
          "Mémo dice que no encontró ninguna evaluación: vuelve a la aplicación de IA y copia otra vez toda su respuesta, incluida la línea @@BEGIN ASSESSMENT.",
          "Mémo muestra problemas: toca [[importer.fixRequest]], pégalo en el mismo chat de IA y envíalo. Después lleva la nueva respuesta a Mémo.",
          "Copiar o Compartir no funciona: en la página de instrucciones toca [[instructions.download]] {download} y adjunta el archivo descargado en la aplicación de IA.",
          "Tus cuestionarios se guardan solo en este teléfono. Si borras los datos del navegador, se borran, así que no los borres."
        ]
      }
    ]
  },
  update: {
    ready: 'Hay una nueva versión de Mémo.',
    reload: 'Recargar',
    offlineReady: 'Mémo está listo para funcionar sin conexión.'
  }
};
