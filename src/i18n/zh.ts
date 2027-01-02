// Simplified Chinese (Mandarin). Chinese has no plural forms.
import type { Strings } from './en';

export const zh: Strings = {
  appName: 'Mémo',
  language: { button: '语言', title: '选择你的语言', confirm: '确认' },
  types: {
    MCQ: '选择题',
    TRUE_FALSE: '判断题',
    MATCH: '连线题',
    FILL_BLANKS: '填空题',
    NAME: '名称题'
  },
  a11y: {
    folders: '文件夹',
    sort: '排序',
    wordBank: '词库',
    blank: (n) => `第 ${n} 空`,
    leftItems: '左侧项目',
    rightItems: '右侧项目',
    matchedWith: (text, n) => `${text}，已与 ${n} 配对`,
    question: (n) => `第 ${n} 题`
  },
  common: {
    back: '返回',
    cancel: '取消',
    save: '保存',
    delete: '删除',
    rename: '重命名',
    restore: '恢复',
    undo: '撤销',
    close: '关闭',
    copy: '复制',
    copied: '已复制',
    more: '更多操作',
    ok: '好'
  },
  home: {
    title: '我的测验',
    search: '搜索测验',
    all: '全部',
    recent: '最近打开',
    recentClear: '清除',
    recentClearTitle: '清除最近打开记录？',
    recentClearMsg: '只清除此列表，测验和成绩会保留。',
    recentEmpty: '最近没有打开任何内容。',
    allFolders: '所有文件夹',
    newFolder: '新建文件夹',
    folderName: '文件夹名称',
    renameFolder: '重命名文件夹',
    deleteFolder: '将文件夹移到回收站',
    deleteFolderMsg: (n) => (n ? `文件夹及其中的 ${n} 个测验将移到回收站。` : '文件夹将移到回收站。'),
    import: '导入',
    sortNewest: '最新',
    sortName: '按名称',
    sortCustom: '自定义',
    unfiledOnly: '仅未归类',
    allFiled: '所有内容都已归入文件夹。',
    colour: '颜色',
    arrangeFolders: '排列文件夹',
    dragHint: '拖动三条横线即可移动测验。',
    editOrder: '编辑顺序',
    empty: '还没有测验',
    emptyHint: '获取说明文件，请你的 AI 生成测验，然后导入到这里。',
    emptySearch: '没有找到匹配的结果。',
    questions: (n) => `${n} 道题`,
    inProgress: (a, n) => `进行中：已答 ${a}/${n}`,
    lastScore: (c, n) => `上次得分：${c}/${n}`,
    notStarted: '未开始',
    moveTo: '移到文件夹',
    noFolder: '无文件夹',
    movedToBin: '已移到回收站',
    renameAssessment: '重命名测验',
    label: '名称',
    instructions: '获取说明',
    bin: '回收站',
    settings: '设置',
    install: '安装 Mémo',
    installHint: '把 Mémo 添加到主屏幕，像应用一样使用，离线也可以。'
  },
  welcome: {
    cards: [
      { title: '获取说明', body: 'Mémo 有一个小小的说明文件。把它分享或复制到任意 AI 聊天中。' },
      { title: '让 AI 出题', body: '把你的章节或笔记连同说明一起发给 AI，请它生成一份测验。' },
      { title: '粘贴到这里', body: '把 AI 的回复复制到 Mémo，随时随地练习，离线也可以。' }
    ],
    next: '下一步',
    start: '开始使用',
    sample: '你的资料库里已经有一份示例测验，现在就可以试用 Mémo。',
    helpHint: "需要帮助？随时点主页顶部的 {help}。"
  },
  importer: {
    title: '导入测验',
    paste: '粘贴',
    upload: '上传文件',
    pasteButton: '从剪贴板粘贴',
    pasteFailed: '长按输入框，然后选择“粘贴”。',
    placeholder: '在这里粘贴 AI 的回复。测验前后有其他聊天文字也没关系。',
    chooseFile: '选择 .txt 或 .md 文件',
    readFailed: '无法读取这个文件。',
    summary: (s, q) => `${s} 个部分，${q} 道题`,
    skipped: (n) => `跳过了 ${n} 道题`,
    noProblems: '没有发现问题。',
    problems: '问题',
    fixRequest: '复制修改请求',
    fixHint: '把这条消息粘贴给 AI，就能得到修改后的测验。',
    label: '名称',
    folder: '文件夹',
    save: '保存测验',
    duplicate: (label) => `你已经以“${label}”为名导入过这份测验。`,
    saved: '测验已保存',
    unsupported: '需要更新版本的 Mémo',
    severity: { fatal: '无法导入', error: '已跳过', warning: '注意', info: '提示' }
  },
  instructions: {
    title: '获取说明',
    lead: 'Mémo 适用于任何 AI 聊天工具。把这个说明文件和你的学习资料一起发给它。',
    steps: [
      '分享、复制或下载说明文件。',
      '在 AI 聊天中附上你的章节、笔记或页面照片，以及说明文件。',
      '请它生成一份测验。然后复制它的代码块，导入到 Mémo。'
    ],
    copy: '复制说明',
    download: '下载',
    share: '分享到 AI 应用',
    promptTitle: '发给 AI 的示例消息',
    prompt: '请按照附件中的说明，根据附上的章节生成一份测验。',
    languageNote: (language) => `将请 AI 用${language}出题。`,
    copyPrompt: '复制消息',
    preview: '查看说明文件',
    copyFailed: '这个浏览器不允许复制。请使用“下载”，或在 Chrome 或 Safari 中打开 Mémo 后重试。',
    sharedByCopy: '这个浏览器不支持分享，所以已复制说明。请把它粘贴到你的 AI 应用中。'
  },
  source: {
    open: '查看、编辑或分享',
    title: '测评文本',
    edit: '编辑',
    share: '分享',
    download: '下载 .txt',
    hint: '请保留以 @@ 开头的行以及冒号前的词，例如 TEXT:。',
    saveTitle: '此测评已有进度或成绩',
    saveCopy: '另存为新副本（保留记录）',
    replace: '替换（清除记录）',
    errorsTitle: '存在问题，仍要保存吗？',
    errorsMsg: '部分题目无法读取，将被略去。',
    saved: '更改已保存',
    copiedToShare: '此处无法分享，已复制文本。',
    copyFailed: '无法复制文本。',
    copyName: '副本'
  },
  backup: {
    backup: '备份',
    restore: '恢复',
    hint: '备份包含你的文件夹和测评，不含进度和成绩。',
    fileName: '文件名',
    ready: '已检查，可以备份。测评：{a}。文件夹：{f}。',
    skipped: '无法读取，将不包含：{names}',
    nothing: '还没有可备份的内容。',
    failed: '无法生成备份文件。',
    done: '备份已保存，请在下载中查看。',
    notBackup: '这不是 Mémo 备份文件，或文件已损坏。',
    newer: '此备份由更新版本的 Mémo 创建，请更新应用。',
    namesTitle: '请选择新名称',
    namesText: '这些名称已被使用。备份文件不会被更改。',
    folder: '文件夹',
    assessment: '测评',
    taken: '该名称已被使用。',
    empty: '请输入名称。',
    confirm: '恢复',
    restored: '恢复完成。',
    summary: '测评：{a}。文件夹：{f}。'
  },
  outline: {
    start: '开始',
    continue: '继续',
    submit: '交卷',
    reset: '重新开始测验',
    resetTitle: '重新开始测验？',
    resetMsg: '这份测验的所有答案、标记和检查结果都会被清除，题目和选项会重新打乱。以往的成绩会保留。',
    answered: '已答',
    remaining: '未答',
    flagged: '已标记',
    flaggedOnly: '只看已标记',
    sectionLine: (n, label, q) => `第 ${n} 部分：${label}，${q} 道题`,
    sectionOnly: (n) => `第 ${n} 部分`,
    unsupported: '这一部分需要更新版本的 Mémo。',
    history: '以往记录',
    attemptLine: (n, c, total) => `第 ${n} 次：${c}/${total}`,
    notFound: '无法打开这份测验。',
    noneFlagged: '没有已标记的题目。'
  },
  question: {
    of: (i, n) => `${i} / ${n}`,
    check: '检查',
    showAnswer: '查看答案',
    explain: '解析',
    hideExplain: '返回题目',
    retry: '重做本题',
    flag: '标记',
    unflag: '取消标记',
    previous: '上一题',
    next: '下一题',
    outline: '目录',
    submit: '交卷',
    correct: '答对了！',
    wrong: '还不太对，再试一次',
    revealed: '已显示正确答案',
    locked: '答案已锁定。点“重做本题”可以再试一次。',
    chooseOne: '选择一个答案',
    chooseMany: '选择所有正确答案',
    trueLabel: '正确',
    falseLabel: '错误',
    matchHint: '先点左边的一项，再点右边与它对应的一项。',
    typeAnswer: '输入你的答案',
    bankHint: '点一个词，填入选中的空格。',
    nameBankHint: '点正确的答案。',
    explanation: '解析',
    yourAnswer: '你的答案',
    correctAnswer: '正确答案',
    noAnswer: '未作答',
    review: '回顾',
    submitTitle: '要交卷吗？',
    submitUnanswered: (n) => `还有 ${n} 道题没有作答。仍然交卷吗？`,
    submitAll: '将为你的答案评分。',
    accepted: '也算正确'
  },
  results: {
    title: '成绩',
    score: (c, n) => `${n} 道题答对 ${c} 道`,
    correct: '答对',
    wrong: '答错',
    unanswered: '未作答',
    flagged: '已标记',
    all: '全部',
    bySection: '按部分',
    again: '再练一次',
    outline: '返回目录',
    none: '这个列表中没有题目。',
    great: '太棒了！',
    good: '做得不错！',
    keepGoing: '继续加油！'
  },
  bin: {
    title: '回收站',
    empty: '回收站是空的。',
    emptyBin: '清空回收站',
    emptyTitle: '清空回收站？',
    emptyMsg: '回收站中的所有内容都将被永久删除，且无法恢复。',
    deleteForever: '永久删除',
    deleteTitle: '永久删除？',
    deleteMsg: '删除后无法恢复。',
    folder: (n) => `包含 ${n} 个测验的文件夹`,
    deleted: (d) => `删除于 ${d}`
  },
  settings: {
    title: '设置',
    appearance: '外观',
    theme: '主题',
    themes: { system: '跟随系统', light: '浅色', dark: '深色' },
    motion: '动画',
    motions: { full: '完整', reduced: '减少', off: '关闭' },
    language: '语言',
    profile: '个人资料',
    profileName: '你的名字',
    storage: '存储',
    persisted: '已防止浏览器自动清理。',
    notPersisted: '手机存储空间不足时，浏览器可能会清除 Mémo 的数据。安装 Mémo 通常可以保护这些数据。',
    clearWarning: '在这个浏览器中清除网站数据，会删除 Mémo 中的所有内容。',
    used: (mb) => `已使用 ${mb} MB`,
    install: '安装',
    installed: 'Mémo 已安装。',
    iosInstall: '在 iPhone 或 iPad 上：点 Safari 的“分享”按钮，然后选“添加到主屏幕”。',
    about: '关于',
    version: (v) => `版本 ${v}`,
    privacy: '隐私',
    privacyText: 'Mémo 把所有内容都保存在这台设备上，不会发送到任何地方。没有账户、没有跟踪、没有服务器。你的测验、答案和设置永远不会离开你的手机。'
  },
  help: {
    title: "帮助",
    button: "帮助",
    lead: "第一次用 Mémo？请按顺序阅读下面的主题，从第 1 个开始。点一个主题即可打开。",
    instructionsButton: "获取说明文件",
    howToRead: "粗体字是 Mémo 中按钮的名称。小图标表示这些按钮的样子。",
    demo: {
      label: "这些步骤的动画示例。下面写有相同的步骤。",
      tapStep: "点一个步骤，即可在示例中查看。",
      play: "播放示例",
      pause: "暂停示例",
      browser: "浏览器",
      aiApp: "AI 聊天",
      installApp: "安装应用？",
      addToHome: "添加到主屏幕",
      add: "添加",
      share: "分享",
      newChat: "新对话",
      message: "消息",
      photos: "照片",
      files: "文件",
      aiReply: "这是你的测验。",
      preference: "只要选择题，15 道题。",
      quizName: "植物",
      question: "植物需要什么来制造自己的食物？",
      options: ["阳光", "沙子", "盐"],
      why: "植物利用阳光的能量，把水和空气变成糖。",
      saved: "答案已保存"
    },
    topics: [
      {
        title: "Mémo 能做什么",
        steps: [
          "Mémo 把你的学习资料变成练习测验。",
          "ChatGPT、Gemini 等 AI 聊天应用会帮你出题。",
          "Mémo 一次显示一道题，检查你的答案，并给你打分。",
          "Mémo 可以出五种题：\n- 选择题：选一个或多个答案。\n- 判断题。\n- 连线题：把一边的每一项和另一边对应的项连起来。\n- 填空题：输入缺少的词，或从词库中选择。\n- 名称题：输入答案，或从列表中选择。",
          "测验进入 Mémo 之后，你可以反复练习，没有网络也可以。"
        ]
      },
      {
        title: "把 Mémo 添加到主屏幕",
        steps: [
          "在安卓手机上用 Chrome 打开 Mémo，在 iPhone 上用 Safari 打开。",
          "安卓：在主页看到“[[home.install]]”时，点 [[settings.install]] {install}，然后确认。",
          "iPhone：点 Safari 底部的分享按钮 {share}，向下滑动，点“添加到主屏幕”，再点“添加”。",
          "现在手机上有了 Mémo 的图标。下次请从这个图标打开 Mémo。"
        ]
      },
      {
        title: "获取说明文件",
        steps: [
          "点本页顶部的 [[help.instructionsButton]]。",
          "点 [[instructions.share]] {share}，选择你的 AI 应用，例如 ChatGPT 或 Gemini。",
          "如果无法分享，请点 [[common.copy]] {clipboard}，之后再粘贴到 AI 应用中。",
          "说明文件会准确告诉 AI 如何出 Mémo 能读懂的题目。"
        ]
      },
      {
        title: "请 AI 帮你出测验",
        steps: [
          "打开你的 AI 应用，例如 ChatGPT 或 Gemini，开始一个新对话。",
          "点 AI 应用里的附件按钮（通常是 + 或回形针），选择课本页面的照片、文档或你的笔记。",
          "把说明文件也加进去。如果你复制了说明，请长按消息输入框，然后点“粘贴”。",
          "写一句简短的话，例如：“请按照附件中的说明，根据附上的章节生成一份测验。”",
          "你也可以告诉 AI 你想要什么。一份测验最多可以有 100 道题。例如：\n- “只要选择题和判断题。”\n- “出 15 道题。”\n- “难一点”或“简单一点”。\n- “重点放在光合作用那部分。”\n- “让我自己输入答案，不要从列表里选。”",
          "发送消息，等 AI 写完。"
        ]
      },
      {
        title: "把测验导入 Mémo",
        steps: [
          "在 AI 应用中找到以 @@BEGIN ASSESSMENT 开头的方框，点它的复制按钮（通常是两个小方块）。",
          "打开 Mémo，点主页底部的 [[home.import]] {plus}。",
          "点 [[importer.pasteButton]] {clipboard}。如果没有出现内容，请长按大输入框，然后点“粘贴”。",
          "Mémo 会显示测验名称和题目数量。确认名称后，点 [[importer.save]]。",
          "在安卓手机上，你也可以在 AI 应用里点“分享”，然后选择 Mémo。测验会在 Mémo 中打开，可直接保存。"
        ]
      },
      {
        title: "答题",
        steps: [
          "在主页点你的测验，会看到它的各个部分。",
          "点 [[outline.start]]，第一道题会显示在卡片上。",
          "点你的答案。有些题需要输入一个词、从列表中点一个词，或把左边的项目和右边的项目配对。",
          "点 [[question.next]] {next} 进入下一题，点 {back} 返回上一题。也可以左右滑动卡片。",
          "你的答案会立即保存。即使关闭 Mémo，之后也能从中断的地方继续。"
        ]
      },
      {
        title: "检查答案，从中学习",
        steps: [
          "点 [[question.check]] {check} 看看答案对不对。",
          "绿色加对勾表示答对了。红色加叉号表示还不对：改一下答案，再点一次 [[question.check]]。",
          "想不出来？点 [[question.showAnswer]] {eye} 查看正确答案。",
          "点 [[question.explain]] {bulb} 翻转卡片阅读原因，点 [[question.hideExplain]] 翻回来。",
          "点 [[question.retry]] {refresh} 清除这道题，重新作答。"
        ]
      },
      {
        title: "标记要回头再看的题",
        steps: [
          "对某道题没把握？点屏幕顶部的旗子 {flag}。",
          "点顶部的列表按钮 {list} 查看所有题目，已标记的题目会有一面小旗子。",
          "在列表中点 [[outline.flagged]]，只显示已标记的题目，然后点题号跳到那道题。"
        ]
      },
      {
        title: "完成并查看成绩",
        steps: [
          "全部答完后，在最后一道题或列表中点 [[question.submit]]。",
          "Mémo 会显示你的分数和每个部分的表现。",
          "点 [[results.wrong]] 只看答错的题。点一道题，可以看到你的答案、正确答案和解析。"
        ]
      },
      {
        title: "再练一次",
        steps: [
          "在成绩页面点 [[results.again]] {refresh}。",
          "题目和选项会换一个顺序，所以只记住正确答案的位置是不够的。",
          "以前的成绩保存在测验列表的 [[outline.history]] 中。"
        ]
      },
      {
        title: "整理你的测验",
        steps: [
          "要新建文件夹，请点主页 [[home.all]] 旁边的 {plus}，输入名称，然后点 [[common.save]]。",
          '要重命名、设置颜色或删除文件夹，请长按其名称。',
          '当文件夹超过两个时，这样调整顺序：点 [[home.allFolders]]，点窗口顶部的 {more}，拖动横线，然后点 [[common.ok]]。',
          "点测验旁边的三个点 {more}，可以重命名、移到文件夹或删除。",
          "删除的测验会进入回收站 {trash}。从主页顶部打开回收站，可以恢复测验或永久删除。",
          "用搜索框 {search} 按名称查找测验。"
        ]
      },
      {
        title: "更改语言或外观",
        steps: [
          "点主页顶部的地球图标 {globe}。",
          "点你的语言，然后点 [[language.confirm]] {check}。",
          "点设置按钮 {settings}，可以选择浅色或深色外观，或减少动画。"
        ]
      },
      {
        title: "遇到问题时",
        steps: [
          "Mémo 提示没有找到测验：回到 AI 应用，重新复制它的完整回复，包括 @@BEGIN ASSESSMENT 这一行。",
          "Mémo 列出了问题：点 [[importer.fixRequest]]，粘贴到同一个 AI 对话中并发送，然后把新的回复导入 Mémo。",
          "无法复制或分享：在说明页面点 [[instructions.download]] {download}，然后在 AI 应用中附上下载的文件。",
          "你的测验只保存在这台手机上。清除浏览器数据会删除它们，所以请不要清除。"
        ]
      }
    ]
  },
  update: {
    ready: 'Mémo 有新版本了。',
    reload: '重新加载',
    offlineReady: 'Mémo 已可离线使用。'
  }
};
