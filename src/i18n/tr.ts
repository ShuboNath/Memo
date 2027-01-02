// Turkish (nouns stay singular after numbers: "3 soru")
import type { Strings } from './en';

export const tr: Strings = {
  appName: 'Mémo',
  language: { button: 'Dil', title: 'Dilinizi seçin', confirm: 'Onayla' },
  types: {
    MCQ: 'Çoktan seçmeli',
    TRUE_FALSE: 'Doğru mu yanlış mı',
    MATCH: 'Eşleştirme',
    FILL_BLANKS: 'Boşluk doldurma',
    NAME: 'Adını yazma'
  },
  a11y: {
    folders: 'Klasörler',
    sort: 'Sırala',
    wordBank: 'Kelime havuzu',
    blank: (n) => `Boşluk ${n}`,
    leftItems: 'Soldaki öğeler',
    rightItems: 'Sağdaki öğeler',
    matchedWith: (text, n) => `${text}, ${n} ile eşleşti`,
    question: (n) => `Soru ${n}`
  },
  common: {
    back: 'Geri',
    cancel: 'İptal',
    save: 'Kaydet',
    delete: 'Sil',
    rename: 'Yeniden adlandır',
    restore: 'Geri yükle',
    undo: 'Geri al',
    close: 'Kapat',
    copy: 'Kopyala',
    copied: 'Kopyalandı',
    more: 'Diğer işlemler',
    ok: 'Tamam'
  },
  home: {
    title: 'Sınavların',
    search: 'Sınav ara',
    all: 'Tümü',
    recent: 'Son açılanlar',
    recentClear: 'Temizle',
    recentClearTitle: 'Son açılanlar temizlensin mi?',
    recentClearMsg: 'Yalnızca bu liste temizlenir. Değerlendirmeleriniz ve puanlarınız korunur.',
    recentEmpty: 'Son zamanlarda açılan bir şey yok.',
    allFolders: 'Tüm klasörler',
    newFolder: 'Yeni klasör',
    folderName: 'Klasör adı',
    renameFolder: 'Klasörü yeniden adlandır',
    deleteFolder: 'Klasörü çöp kutusuna taşı',
    deleteFolderMsg: (n) =>
      n ? `Klasör ve içindeki ${n} sınav çöp kutusuna taşınacak.` : 'Klasör çöp kutusuna taşınacak.',
    import: 'İçe aktar',
    sortNewest: 'En yeni',
    sortName: 'A–Z',
    sortCustom: 'Özel',
    unfiledOnly: 'Yalnızca klasörsüz',
    allFiled: 'Her şey bir klasörde.',
    colour: 'Renk',
    arrangeFolders: 'Klasörleri sırala',
    dragHint: 'Bir testi taşımak için üç çizgiyi sürükleyin.',
    editOrder: 'Sırayı düzenle',
    empty: 'Henüz sınav yok',
    emptyHint: 'Talimatları al, yapay zekandan bir sınav hazırlamasını iste ve sonra buraya aktar.',
    emptySearch: 'Aramanla eşleşen bir şey yok.',
    questions: (n) => `${n} soru`,
    inProgress: (a, n) => `Devam ediyor: ${a}/${n} yanıtlandı`,
    lastScore: (c, n) => `Son puan: ${c}/${n}`,
    notStarted: 'Başlanmadı',
    moveTo: 'Klasöre taşı',
    noFolder: 'Klasör yok',
    movedToBin: 'Çöp kutusuna taşındı',
    renameAssessment: 'Sınavı yeniden adlandır',
    label: 'Ad',
    instructions: 'Talimatları al',
    bin: 'Çöp kutusu',
    settings: 'Ayarlar',
    install: 'Mémo’yu yükle',
    installHint: 'Mémo’yu ana ekranına ekle ve çevrimdışıyken bile bir uygulama gibi kullan.'
  },
  welcome: {
    cards: [
      { title: 'Talimatları al', body: 'Mémo’nun küçük bir talimat dosyası var. Onu herhangi bir yapay zeka sohbetine paylaş ya da kopyala.' },
      { title: 'Yapay zekana sor', body: 'Bölümünü ya da notlarını talimatlarla birlikte yapay zekaya ver ve bir sınav hazırlamasını iste.' },
      { title: 'Buraya yapıştır', body: 'Yapay zekanın yanıtını Mémo’ya kopyala ve her yerde, çevrimdışıyken bile çalış.' }
    ],
    next: 'İleri',
    start: 'Başla',
    sample: 'Mémo’yu hemen deneyebilmen için kitaplığında örnek bir sınav var.',
    helpHint: "Yardım mı lazım? İstediğin zaman ana ekranın üstündeki {help} simgesine dokun."
  },
  importer: {
    title: 'Sınavı içe aktar',
    paste: 'Yapıştır',
    upload: 'Dosya yükle',
    pasteButton: 'Panodan yapıştır',
    pasteFailed: 'Kutuya uzun bas ve Yapıştır’ı seç.',
    placeholder: 'Yapay zekanın yanıtını buraya yapıştır. Sınavın etrafındaki sohbet metni sorun değil.',
    chooseFile: 'Bir .txt ya da .md dosyası seç',
    readFailed: 'Bu dosya okunamadı.',
    summary: (s, q) => `${s} bölüm, ${q} soru`,
    skipped: (n) => `${n} soru atlandı`,
    noProblems: 'Sorun bulunamadı.',
    problems: 'Sorunlar',
    fixRequest: 'Düzeltme isteğini kopyala',
    fixHint: 'Düzeltilmiş bir sınav almak için bu mesajı yapay zekaya yapıştır.',
    label: 'Ad',
    folder: 'Klasör',
    save: 'Sınavı kaydet',
    duplicate: (label) => `Bu sınavı zaten “${label}” adıyla içe aktardın.`,
    saved: 'Sınav kaydedildi',
    unsupported: 'Mémo’nun daha yeni bir sürümünü gerektiriyor',
    severity: { fatal: 'İçe aktarılamaz', error: 'Atlandı', warning: 'Uyarı', info: 'Not' }
  },
  instructions: {
    title: 'Talimatları al',
    lead: 'Mémo her yapay zeka sohbetiyle çalışır. Bu talimat dosyasını çalışma materyalinle birlikte ver.',
    steps: [
      'Talimat dosyasını paylaş, kopyala ya da indir.',
      'Yapay zeka sohbetinde bölümünü, notlarını ya da sayfaların fotoğraflarını ve talimat dosyasını ekle.',
      'Bir sınav hazırlamasını iste. Sonra kod bloğunu kopyala ve Mémo’ya aktar.'
    ],
    copy: 'Talimatları kopyala',
    download: 'İndir',
    share: 'Yapay zeka uygulamasıyla paylaş',
    promptTitle: 'Yapay zekan için örnek mesaj',
    prompt: 'Ekteki talimatları kullanarak ekteki bölüm hakkında bir sınav hazırla.',
    languageNote: (language) => `Yapay zekadan soruları ${language} dilinde yazması istenecek.`,
    copyPrompt: 'Mesajı kopyala',
    preview: 'Talimat dosyasını göster',
    copyFailed: 'Bu tarayıcı kopyalamayı engelliyor. İndir’i kullan ya da Mémo’yu Chrome veya Safari’de açıp yeniden dene.',
    sharedByCopy: 'Bu tarayıcıda paylaşım yok, bu yüzden talimatlar kopyalandı. Onları yapay zeka uygulamana yapıştır.'
  },
  source: {
    open: 'Görüntüle, düzenle veya paylaş',
    title: 'Değerlendirme metni',
    edit: 'Düzenle',
    share: 'Paylaş',
    download: '.txt indir',
    hint: '@@ ile başlayan satırları ve TEXT: gibi iki noktadan önceki sözcükleri koruyun.',
    saveTitle: 'Bu değerlendirmede ilerleme veya puan var',
    saveCopy: 'Yeni kopya olarak kaydet (korunur)',
    replace: 'Değiştir (silinir)',
    errorsTitle: 'Sorunlarla kaydedilsin mi?',
    errorsMsg: 'Bazı sorular okunamıyor ve dışarıda bırakılacak.',
    saved: 'Değişiklikler kaydedildi',
    copiedToShare: 'Burada paylaşım yok, bu yüzden metin kopyalandı.',
    copyFailed: 'Metin kopyalanamadı.',
    copyName: 'kopya'
  },
  backup: {
    backup: 'Yedekle',
    restore: 'Geri yükle',
    hint: 'Yedek, klasörlerinizi ve değerlendirmelerinizi içerir; ilerleme ve puanları içermez.',
    fileName: 'Dosya adı',
    ready: 'Denetlendi, hazır. Değerlendirme: {a}. Klasör: {f}.',
    skipped: 'Okunamadığı için dışarıda bırakılacak: {names}',
    nothing: 'Henüz yedeklenecek bir şey yok.',
    failed: 'Yedek dosyası oluşturulamadı.',
    done: 'Yedek kaydedildi. İndirilenlere bakın.',
    notBackup: 'Bu bir Mémo yedeği değil veya bozuk.',
    newer: 'Bu yedek Mémo’nun daha yeni bir sürümüyle alınmış. Lütfen uygulamayı güncelleyin.',
    namesTitle: 'Yeni adlar seçin',
    namesText: 'Bu adlar zaten kullanılıyor. Yedek dosyanız değiştirilmeyecek.',
    folder: 'Klasör',
    assessment: 'Değerlendirme',
    taken: 'Bu ad zaten kullanılıyor.',
    empty: 'Bir ad girin.',
    confirm: 'Geri yükle',
    restored: 'Geri yükleme tamamlandı.',
    summary: 'Değerlendirme: {a}. Klasör: {f}.'
  },
  outline: {
    start: 'Başla',
    continue: 'Devam et',
    submit: 'Teslim et',
    reset: 'Sınavı sıfırla',
    resetTitle: 'Sınav sıfırlansın mı?',
    resetMsg: 'Bu sınavdaki tüm yanıtlar, işaretler ve kontroller silinir. Sorular ve seçenekler yeniden karıştırılır. Önceki puanlar saklanır.',
    answered: 'Yanıtlanan',
    remaining: 'Kalan',
    flagged: 'İşaretli',
    flaggedOnly: 'Yalnızca işaretliler',
    sectionLine: (n, label, q) => `Bölüm ${n}: ${label}, ${q} soru`,
    sectionOnly: (n) => `Bölüm ${n}`,
    unsupported: 'Bu bölüm Mémo’nun daha yeni bir sürümünü gerektiriyor.',
    history: 'Önceki denemeler',
    attemptLine: (n, c, total) => `Deneme ${n}: ${c}/${total}`,
    notFound: 'Bu sınav açılamadı.',
    noneFlagged: 'İşaretli soru yok.'
  },
  question: {
    of: (i, n) => `${i} / ${n}`,
    check: 'Kontrol et',
    showAnswer: 'Yanıtı göster',
    explain: 'Açıklama',
    hideExplain: 'Soruya dön',
    retry: 'Soruyu yeniden dene',
    flag: 'İşaretle',
    unflag: 'İşareti kaldır',
    previous: 'Önceki',
    next: 'Sonraki',
    outline: 'İçindekiler',
    submit: 'Teslim et',
    correct: 'Doğru!',
    wrong: 'Tam değil, yeniden dene',
    revealed: 'Doğru yanıt gösteriliyor',
    locked: 'Yanıt kilitlendi. Yeniden denemek için Yeniden dene’yi kullan.',
    chooseOne: 'Bir yanıt seç',
    chooseMany: 'Uygun olanların hepsini seç',
    trueLabel: 'Doğru',
    falseLabel: 'Yanlış',
    matchHint: 'Soldan bir öğeye, sonra sağdaki eşine dokun.',
    typeAnswer: 'Yanıtını yaz',
    bankHint: 'Seçili boşluğu doldurmak için bir kelimeye dokun.',
    nameBankHint: 'Doğru yanıta dokun.',
    explanation: 'Açıklama',
    yourAnswer: 'Yanıtın',
    correctAnswer: 'Doğru yanıt',
    noAnswer: 'Yanıt yok',
    review: 'Gözden geçir',
    submitTitle: 'Sınav teslim edilsin mi?',
    submitUnanswered: (n) => `${n} soru yanıtsız. Yine de teslim edilsin mi?`,
    submitAll: 'Yanıtların puanlanacak.',
    accepted: 'Bu da kabul edilir'
  },
  results: {
    title: 'Sonuçlar',
    score: (c, n) => `${n} sorudan ${c} doğru`,
    correct: 'Doğru',
    wrong: 'Yanlış',
    unanswered: 'Yanıtsız',
    flagged: 'İşaretli',
    all: 'Tümü',
    bySection: 'Bölümlere göre',
    again: 'Yeniden çalış',
    outline: 'İçindekilere dön',
    none: 'Bu listede soru yok.',
    great: 'Harika iş!',
    good: 'İyi çaba!',
    keepGoing: 'Çalışmaya devam!'
  },
  bin: {
    title: 'Çöp kutusu',
    empty: 'Çöp kutusu boş.',
    emptyBin: 'Çöp kutusunu boşalt',
    emptyTitle: 'Çöp kutusu boşaltılsın mı?',
    emptyMsg: 'Çöp kutusundaki her şey kalıcı olarak silinecek. Bu işlem geri alınamaz.',
    deleteForever: 'Kalıcı olarak sil',
    deleteTitle: 'Kalıcı olarak silinsin mi?',
    deleteMsg: 'Bu işlem geri alınamaz.',
    folder: (n) => `${n} sınav içeren klasör`,
    deleted: (d) => `silinme: ${d}`
  },
  settings: {
    title: 'Ayarlar',
    appearance: 'Görünüm',
    theme: 'Tema',
    themes: { system: 'Sistem', light: 'Açık', dark: 'Koyu' },
    motion: 'Animasyonlar',
    motions: { full: 'Tam', reduced: 'Azaltılmış', off: 'Kapalı' },
    language: 'Dil',
    profile: 'Profil',
    profileName: 'Adın',
    storage: 'Depolama',
    persisted: 'Tarayıcının otomatik temizliğine karşı korunuyor.',
    notPersisted: 'Telefonda yer azalırsa tarayıcı Mémo’nun verilerini silebilir. Mémo’yu yüklemek genellikle bunları korur.',
    clearWarning: 'Bu tarayıcıda site verilerini silmek Mémo’daki her şeyi siler.',
    used: (mb) => `${mb} MB kullanılıyor`,
    install: 'Yükle',
    installed: 'Mémo yüklü.',
    iosInstall: 'iPhone veya iPad’de: Safari’de Paylaş düğmesine, sonra “Ana Ekrana Ekle”ye dokun.',
    about: 'Hakkında',
    version: (v) => `Sürüm ${v}`,
    privacy: 'Gizlilik',
    privacyText:
      'Mémo her şeyi bu cihazda saklar ve hiçbir yere bir şey göndermez. Hesap, izleme ya da sunucu yoktur. Sınavların, yanıtların ve ayarların telefonundan hiç çıkmaz.'
  },
  help: {
    title: "Yardım",
    button: "Yardım",
    lead: "Mémo’da yeni misin? Konuları 1 numaradan başlayarak sırayla izle. Açmak için bir konuya dokun.",
    instructionsButton: "Talimat dosyasını al",
    howToRead: "Kalın yazılan kelimeler Mémo’daki düğmelerin adlarıdır. Küçük resimler bu düğmelerin nasıl göründüğünü gösterir.",
    demo: {
      label: "Bu adımların hareketli örneği. Aynı adımlar aşağıda yazılıdır.",
      tapStep: "Örnekte görmek için bir adıma dokun.",
      play: "Örneği oynat",
      pause: "Örneği duraklat",
      browser: "Tarayıcı",
      aiApp: "Yapay zeka sohbeti",
      installApp: "Uygulama yüklensin mi?",
      addToHome: "Ana Ekrana Ekle",
      add: "Ekle",
      share: "Paylaş",
      newChat: "Yeni sohbet",
      message: "Mesaj",
      photos: "Fotoğraflar",
      files: "Dosyalar",
      aiReply: "İşte sınavın.",
      preference: "Yalnızca çoktan seçmeli, 15 soru.",
      quizName: "Bitkiler",
      question: "Bitkiler besinlerini üretmek için neye ihtiyaç duyar?",
      options: ["Güneş ışığı", "Kum", "Tuz"],
      why: "Bitkiler, suyu ve havayı şekere dönüştürmek için güneş ışığının enerjisini kullanır.",
      saved: "Yanıt kaydedildi"
    },
    topics: [
      {
        title: "Mémo ne yapar",
        steps: [
          "Mémo, çalışma materyalini alıştırma sınavlarına dönüştürür.",
          "ChatGPT ya da Gemini gibi bir yapay zeka sohbet uygulaması soruları senin için yazar.",
          "Mémo soruları tek tek gösterir, yanıtlarını kontrol eder ve sana bir puan verir.",
          "Mémo beş tür soru sorabilir:\n- Çoktan seçmeli: bir ya da birkaç yanıt seç.\n- Doğru mu yanlış mı.\n- Eşleştirme: bir taraftaki her öğeyi diğer taraftaki eşiyle birleştir.\n- Boşluk doldurma: eksik kelimeleri yaz ya da kelime listesinden seç.\n- Adını yazma: yanıtı yaz ya da listeden seç.",
          "Bir sınav Mémo’ya girdikten sonra onu internet olmadan bile tekrar tekrar çalışabilirsin."
        ]
      },
      {
        title: "Mémo’yu ana ekranına ekle",
        steps: [
          "Mémo’yu Android’de Chrome’da, iPhone’da Safari’de aç.",
          "Android: ana ekranda [[home.install]] yazısını görünce [[settings.install]] {install} düğmesine dokun. Sonra onayla.",
          "iPhone: Safari’nin altındaki Paylaş düğmesine {share} dokun. Aşağı kaydır, “Ana Ekrana Ekle”ye ve sonra “Ekle”ye dokun.",
          "Artık Mémo’nun telefonunda kendi simgesi var. Bir dahaki sefere Mémo’yu bu simgeden aç."
        ]
      },
      {
        title: "Talimat dosyasını al",
        steps: [
          "Bu sayfanın üstündeki [[help.instructionsButton]] düğmesine dokun.",
          "[[instructions.share]] {share} düğmesine dokun ve ChatGPT ya da Gemini gibi yapay zeka uygulamanı seç.",
          "Paylaşma çalışmazsa [[common.copy]] {clipboard} düğmesine dokun. Sonra onu yapay zeka uygulamasına yapıştıracaksın.",
          "Talimat dosyası, yapay zekaya Mémo’nun okuyabileceği soruları tam olarak nasıl yazacağını söyler."
        ]
      },
      {
        title: "Yapay zekadan sınavını hazırlamasını iste",
        steps: [
          "ChatGPT ya da Gemini gibi yapay zeka uygulamanı aç ve yeni bir sohbet başlat.",
          "Yapay zeka uygulamasındaki ekleme düğmesine dokun (genellikle + ya da ataş). Kitap sayfalarının fotoğraflarını, bir belgeyi ya da notlarını seç.",
          "Talimat dosyasını da ekle. Kopyaladıysan mesaj kutusuna uzun bas ve Yapıştır’a dokun.",
          "Kısa bir mesaj yaz, örneğin: “Ekteki talimatları kullanarak ekteki bölüm hakkında bir sınav hazırla.”",
          "Yapay zekaya ne istediğini de söyleyebilirsin. Bir sınavda en fazla 100 soru olabilir. Örneğin:\n- “Yalnızca çoktan seçmeli ve doğru yanlış soruları.”\n- “15 soru hazırla.”\n- “Daha zor yap” ya da “Basit tut.”\n- “Fotosentez bölümüne odaklan.”\n- “Yanıtları listeden seçmek yerine yazayım.”",
          "Mesajı gönder ve yapay zeka yazmayı bitirene kadar bekle."
        ]
      },
      {
        title: "Sınavı Mémo’ya getir",
        steps: [
          "Yapay zeka uygulamasında @@BEGIN ASSESSMENT ile başlayan kutuyu bul. Kopyalama düğmesine dokun (genellikle iki küçük kare).",
          "Mémo’yu aç ve ana ekranın altındaki [[home.import]] {plus} düğmesine dokun.",
          "[[importer.pasteButton]] {clipboard} düğmesine dokun. Bir şey çıkmazsa büyük kutuya uzun bas ve Yapıştır’a dokun.",
          "Mémo sınavın adını ve kaç soru olduğunu gösterir. Adı kontrol et, sonra [[importer.save]] düğmesine dokun.",
          "Android’de yapay zeka uygulamasında Paylaş’a dokunup Mémo’yu da seçebilirsin. Sınav kaydedilmeye hazır şekilde Mémo’da açılır."
        ]
      },
      {
        title: "Soruları yanıtla",
        steps: [
          "Ana ekranda sınavına dokun. Bölümlerinin listesini görürsün.",
          "[[outline.start]] düğmesine dokun. İlk soru bir kartta görünür.",
          "Yanıtına dokun. Bazı sorular bir kelime yazmanı, listeden bir kelimeye dokunmanı ya da soldaki öğeleri sağdakilerle eşleştirmeni ister.",
          "Sonraki soruya geçmek için [[question.next]] {next} düğmesine, geri dönmek için {back} düğmesine dokun. Kartı yana da kaydırabilirsin.",
          "Yanıtların hemen kaydedilir. Mémo’yu kapatırsan daha sonra kaldığın yerden devam edebilirsin."
        ]
      },
      {
        title: "Yanıtı kontrol et ve öğren",
        steps: [
          "Yanıtının doğru olup olmadığını görmek için [[question.check]] {check} düğmesine dokun.",
          "Tik işaretli yeşil doğru demektir. Çarpılı kırmızı henüz değil demektir: yanıtını değiştir ve yeniden [[question.check]] düğmesine dokun.",
          "Takıldın mı? Doğru yanıtı görmek için [[question.showAnswer]] {eye} düğmesine dokun.",
          "Kartı çevirip nedenini okumak için [[question.explain]] {bulb} düğmesine dokun. Geri çevirmek için [[question.hideExplain]] düğmesine dokun.",
          "Soruyu temizleyip yeniden denemek için [[question.retry]] {refresh} düğmesine dokun."
        ]
      },
      {
        title: "Dönmek istediğin soruları işaretle",
        steps: [
          "Bir sorudan emin değil misin? Ekranın üstündeki bayrağa {flag} dokun.",
          "Tüm soruları görmek için üstteki liste düğmesine {list} dokun. İşaretli soruların yanında küçük bir bayrak olur.",
          "Yalnızca işaretli soruları görmek için listede [[outline.flagged]] düğmesine dokun, sonra o soruya gitmek için bir numaraya dokun."
        ]
      },
      {
        title: "Bitir ve puanını gör",
        steps: [
          "Her şeyi yanıtladığında son soruda ya da listede [[question.submit]] düğmesine dokun.",
          "Mémo puanını ve her bölümde nasıl yaptığını gösterir.",
          "Yalnızca yanlış yaptığın soruları görmek için [[results.wrong]] düğmesine dokun. Yanıtını, doğru yanıtı ve açıklamayı görmek için bir soruya dokun."
        ]
      },
      {
        title: "Yeniden çalış",
        steps: [
          "Sonuçlar ekranında [[results.again]] {refresh} düğmesine dokun.",
          "Sorular ve yanıtlar yeni bir sırayla gelir, bu yüzden doğru yanıtın yerini hatırlamak yetmez.",
          "Önceki puanların sınavın listesinde [[outline.history]] bölümünde saklanır."
        ]
      },
      {
        title: "Sınavlarını düzenli tut",
        steps: [
          "Klasör oluşturmak için ana ekranda [[home.all]] yanındaki {plus} düğmesine dokun, bir ad yaz ve [[common.save]] düğmesine dokun.",
          'Bir klasörü yeniden adlandırmak, renklendirmek veya silmek için adına basılı tutun.',
          'İkiden fazla klasörünüz varsa sıralarını şöyle değiştirin: [[home.allFolders]] düğmesine dokunun, pencerenin üstündeki {more} simgesine dokunun, çizgileri sürükleyin ve [[common.ok]] düğmesine dokunun.',
          "Bir sınavın adını değiştirmek, onu bir klasöre taşımak ya da silmek için yanındaki üç noktaya {more} dokun.",
          "Silinen sınavlar çöp kutusuna {trash} gider. Bir sınavı geri yüklemek ya da kalıcı olarak silmek için çöp kutusunu ana ekranın üstünden aç.",
          "Bir sınavı adıyla bulmak için arama kutusunu {search} kullan."
        ]
      },
      {
        title: "Dili ya da görünümü değiştir",
        steps: [
          "Ana ekranın üstündeki küreye {globe} dokun.",
          "Diline dokun, sonra [[language.confirm]] {check} düğmesine dokun.",
          "Açık ya da koyu görünüm veya daha az animasyon seçmek için ayarlar düğmesine {settings} dokun."
        ]
      },
      {
        title: "Bir şey ters giderse",
        steps: [
          "Mémo sınav bulunamadı diyorsa: yapay zeka uygulamasına dön ve @@BEGIN ASSESSMENT satırı dahil tüm yanıtı yeniden kopyala.",
          "Mémo sorunlar listeliyorsa: [[importer.fixRequest]] düğmesine dokun, aynı yapay zeka sohbetine yapıştır ve gönder. Sonra yeni yanıtı Mémo’ya getir.",
          "Kopyala ya da Paylaş çalışmıyorsa: talimat sayfasında [[instructions.download]] {download} düğmesine dokun, sonra indirilen dosyayı yapay zeka uygulamasına ekle.",
          "Sınavların yalnızca bu telefonda saklanır. Tarayıcı verilerini silmek onları da siler, bu yüzden silme."
        ]
      }
    ]
  },
  update: {
    ready: 'Mémo’nun yeni sürümü hazır.',
    reload: 'Yeniden yükle',
    offlineReady: 'Mémo çevrimdışı çalışmaya hazır.'
  }
};
