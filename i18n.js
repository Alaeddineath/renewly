/* Renewly translations: English, Français, العربية. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RenewlyI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = {
    en: { label: 'English', dir: 'ltr', locale: 'en' },
    fr: { label: 'Français', dir: 'ltr', locale: 'fr' },
    ar: { label: 'العربية', dir: 'rtl', locale: 'ar-u-nu-latn' }
  };

  var S = {};

  S.en = {
    tagline: 'Every subscription, one calm view.',
    navOverview: 'Overview', navSubs: 'Subscriptions', navCalendar: 'Calendar',
    add: 'Add', addTitle: 'Add a subscription', editTitle: 'Edit subscription',
    settings: 'Settings', theme: 'Theme', themeAuto: 'Match my device', themeLight: 'Light', themeDark: 'Dark',
    toggleTheme: 'Switch light or dark', language: 'Language',

    perMonth: 'Per month', perYear: 'Per year', next30: 'Next 30 days', activePlans: 'Active plans',
    perDay: 'About {x} a day', next30Hint: 'What will actually be charged',
    plansHint: { one: '{n} paused or ended', other: '{n} paused or ended' }, plansAllActive: 'All running',
    comingUp: 'Coming up', next14: 'Next 14 days', nothingSoon: 'Nothing renews in the next two weeks. Enjoy the quiet.',
    whereItGoes: 'Where it goes', biggest: 'Biggest costs', perMonthShort: '/ month', seeAll: 'See all',
    alertTrial: 'The free trial of {name} ends {when}. Cancel before then if you don’t want to pay {price}.',
    alertRenew: '{name} renews {when} for {price}.',
    missingRates: 'Add an exchange rate for {list} so these plans count in your totals.', setRates: 'Set rates',
    today: 'today', tomorrow: 'tomorrow',
    inDays: { one: 'in {n} day', other: 'in {n} days' },

    search: 'Search subscriptions', sortBy: 'Sort by', sortNext: 'Next charge', sortCost: 'Monthly cost', sortName: 'Name',
    all: 'All', monthlyEq: '≈ {x} / month', nextOn: 'Next charge {date}',
    statusPaused: 'Paused', statusEnded: 'Ended', statusEnds: 'Ends {date}', trial: 'Free trial',
    actions: 'Actions for {name}', edit: 'Edit', pause: 'Pause', resume: 'Resume',
    markCancelled: 'Mark as cancelled', reactivate: 'Keep it going', delete: 'Delete',
    deleted: '{name} deleted.', undo: 'Undo', cancelledToast: '{name} will end after {date}.',
    pausedToast: '{name} paused.', resumedToast: '{name} is running again.',
    emptyTitle: 'Nothing tracked yet',
    emptyText: 'Add the things you pay for again and again: streaming, phone, gym, cloud storage, rent. Renewly shows what’s coming and what it all costs.',
    emptyAdd: 'Add your first one', emptySample: 'Try it with sample data',
    noMatch: 'No subscription matches your search.',

    monthTotal: 'Charged this month', noCharges: 'No charges on this day.', todayBtn: 'Today',
    prevMonth: 'Previous month', nextMonth: 'Next month', chargesOn: 'Charges on {date}',

    quickStart: 'Quick start', name: 'Name', namePh: 'e.g. Video streaming', price: 'Price', currency: 'Currency',
    billedEvery: 'Billed every', firstCharge: 'First charge date',
    firstChargeHint: 'Any past or future charge date works. Renewly works out the rest.',
    category: 'Category', color: 'Colour', trialLabel: 'This is a free trial',
    trialHint: 'Put the date of the first paid charge above. Renewly will warn you before it.',
    remind: 'Remind me', remindNone: 'No reminder', remindDays: { one: '{n} day before', other: '{n} days before' },
    endDate: 'Ends on', endDateHint: 'Optional. Leave empty if it keeps going.',
    notes: 'Notes', notesPh: 'Plan, account, how to cancel…', save: 'Save', cancel: 'Cancel', close: 'Close',
    errName: 'Give it a name.', errAmount: 'Enter a price of 0 or more.', errDate: 'Pick a valid date.',
    errEvery: 'Use a whole number from 1 to 366.', errEnd: 'The end date can’t be before the first charge.',
    saved: 'Saved.', added: '{name} added.',

    baseCurrency: 'Main currency', baseHint: 'Totals are shown in this currency.',
    rates: 'Exchange rates', ratesHint: 'How many {base} is 1 unit of each currency? Renewly never goes online, so the rates are yours to set.',
    noRates: 'All your plans use your main currency.',
    notifications: 'Notifications', notifLabel: 'Notify me when I open Renewly and something renews soon',
    notifBlocked: 'Notifications are blocked for this page in your browser settings.',
    data: 'Your data', exportJson: 'Back up (JSON)', importJson: 'Restore a backup', exportCsv: 'Export spreadsheet (CSV)',
    exportIcs: 'Add to my calendar (.ics)',
    icsHint: 'Open the .ics file with Google Calendar, Outlook or Apple Calendar to get the reminders there too.',
    loadSample: 'Load sample data', erase: 'Erase everything',
    eraseConfirm: 'Erase all subscriptions and settings on this device? This can’t be undone.',
    replaceConfirm: { one: 'Replace your {n} current subscription with this backup?', other: 'Replace your {n} current subscriptions with this backup?' },
    sampleConfirm: 'Replace what you have with sample data?',
    restored: { one: '{n} subscription restored.', other: '{n} subscriptions restored.' },
    skipped: { one: '{n} entry could not be read and was skipped.', other: '{n} entries could not be read and were skipped.' },
    importInvalid: 'This file isn’t a Renewly backup.', importNewer: 'This backup comes from a newer version of Renewly.',
    erased: 'Everything was erased.', privacy: 'Everything stays in this browser. No account, no server, no tracking.',
    shortcuts: 'Shortcuts', scAdd: 'Add a subscription', scSearch: 'Search', scViews: 'Switch view', scClose: 'Close a window',
    offlineReady: 'Renewly now works offline.',

    icsTitle: '{name} renews ({price})', icsDesc: 'Renewly reminder: {name}, {price} {cycle}.', icsCalendar: 'Renewly subscriptions',

    cat: {
      streaming: 'Streaming', music: 'Music', software: 'Software', cloud: 'Cloud storage', gaming: 'Gaming',
      news: 'News and reading', fitness: 'Fitness', education: 'Learning', phone: 'Phone', internet: 'Internet',
      utilities: 'Utilities', housing: 'Housing', insurance: 'Insurance', transport: 'Transport', other: 'Other'
    },
    sample: {
      video: 'Video streaming', music: 'Music', cloud: 'Cloud storage', gym: 'Gym', phone: 'Phone plan',
      internet: 'Home internet', design: 'Design app', news: 'News', insurance: 'Car insurance', course: 'Language course'
    }
  };

  S.fr = {
    tagline: 'Tous vos abonnements, en un coup d’œil.',
    navOverview: 'Aperçu', navSubs: 'Abonnements', navCalendar: 'Calendrier',
    add: 'Ajouter', addTitle: 'Ajouter un abonnement', editTitle: 'Modifier l’abonnement',
    settings: 'Réglages', theme: 'Thème', themeAuto: 'Comme mon appareil', themeLight: 'Clair', themeDark: 'Sombre',
    toggleTheme: 'Passer en clair ou sombre', language: 'Langue',

    perMonth: 'Par mois', perYear: 'Par an', next30: '30 prochains jours', activePlans: 'Abonnements actifs',
    perDay: 'Environ {x} par jour', next30Hint: 'Ce qui sera vraiment prélevé',
    plansHint: { one: '{n} en pause ou terminé', other: '{n} en pause ou terminés' }, plansAllActive: 'Tous en cours',
    comingUp: 'À venir', next14: '14 prochains jours', nothingSoon: 'Rien ne se renouvelle dans les deux prochaines semaines. Profitez du calme.',
    whereItGoes: 'Où va l’argent', biggest: 'Les plus chers', perMonthShort: '/ mois', seeAll: 'Tout voir',
    alertTrial: 'L’essai gratuit de {name} se termine {when}. Résiliez avant si vous ne voulez pas payer {price}.',
    alertRenew: '{name} se renouvelle {when} pour {price}.',
    missingRates: 'Ajoutez un taux de change pour {list} afin de compter ces abonnements dans vos totaux.', setRates: 'Saisir les taux',
    today: 'aujourd’hui', tomorrow: 'demain',
    inDays: { one: 'dans {n} jour', other: 'dans {n} jours' },

    search: 'Rechercher un abonnement', sortBy: 'Trier par', sortNext: 'Prochain prélèvement', sortCost: 'Coût mensuel', sortName: 'Nom',
    all: 'Tous', monthlyEq: '≈ {x} / mois', nextOn: 'Prochain prélèvement le {date}',
    statusPaused: 'En pause', statusEnded: 'Terminé', statusEnds: 'Se termine le {date}', trial: 'Essai gratuit',
    actions: 'Actions pour {name}', edit: 'Modifier', pause: 'Mettre en pause', resume: 'Reprendre',
    markCancelled: 'Marquer comme résilié', reactivate: 'Le garder', delete: 'Supprimer',
    deleted: '{name} supprimé.', undo: 'Annuler', cancelledToast: '{name} prendra fin après le {date}.',
    pausedToast: '{name} est en pause.', resumedToast: '{name} reprend.',
    emptyTitle: 'Rien pour l’instant',
    emptyText: 'Ajoutez ce que vous payez encore et encore : streaming, téléphone, salle de sport, stockage en ligne, loyer. Renewly vous montre ce qui arrive et ce que tout cela coûte.',
    emptyAdd: 'Ajouter le premier', emptySample: 'Essayer avec des exemples',
    noMatch: 'Aucun abonnement ne correspond à votre recherche.',

    monthTotal: 'Prélevé ce mois-ci', noCharges: 'Aucun prélèvement ce jour-là.', todayBtn: 'Aujourd’hui',
    prevMonth: 'Mois précédent', nextMonth: 'Mois suivant', chargesOn: 'Prélèvements du {date}',

    quickStart: 'Démarrage rapide', name: 'Nom', namePh: 'ex. Streaming vidéo', price: 'Prix', currency: 'Devise',
    billedEvery: 'Facturé tous les', firstCharge: 'Date du premier prélèvement',
    firstChargeHint: 'N’importe quelle date de prélèvement, passée ou future, convient. Renewly calcule le reste.',
    category: 'Catégorie', color: 'Couleur', trialLabel: 'C’est un essai gratuit',
    trialHint: 'Indiquez ci-dessus la date du premier prélèvement payant. Renewly vous prévient avant.',
    remind: 'Me le rappeler', remindNone: 'Pas de rappel', remindDays: { one: '{n} jour avant', other: '{n} jours avant' },
    endDate: 'Se termine le', endDateHint: 'Facultatif. Laissez vide s’il continue.',
    notes: 'Notes', notesPh: 'Formule, compte, comment résilier…', save: 'Enregistrer', cancel: 'Annuler', close: 'Fermer',
    errName: 'Donnez-lui un nom.', errAmount: 'Saisissez un prix de 0 ou plus.', errDate: 'Choisissez une date valide.',
    errEvery: 'Un nombre entier de 1 à 366.', errEnd: 'La date de fin ne peut pas précéder le premier prélèvement.',
    saved: 'Enregistré.', added: '{name} ajouté.',

    baseCurrency: 'Devise principale', baseHint: 'Les totaux sont affichés dans cette devise.',
    rates: 'Taux de change', ratesHint: 'Combien de {base} vaut 1 unité de chaque devise ? Renewly ne va jamais en ligne, c’est donc à vous de fixer les taux.',
    noRates: 'Tous vos abonnements sont dans votre devise principale.',
    notifications: 'Notifications', notifLabel: 'Me prévenir à l’ouverture de Renewly quand un renouvellement approche',
    notifBlocked: 'Les notifications sont bloquées pour cette page dans les réglages du navigateur.',
    data: 'Vos données', exportJson: 'Sauvegarder (JSON)', importJson: 'Restaurer une sauvegarde', exportCsv: 'Exporter un tableur (CSV)',
    exportIcs: 'Ajouter à mon agenda (.ics)',
    icsHint: 'Ouvrez le fichier .ics avec Google Agenda, Outlook ou Apple Calendrier pour y recevoir aussi les rappels.',
    loadSample: 'Charger des exemples', erase: 'Tout effacer',
    eraseConfirm: 'Effacer tous les abonnements et réglages de cet appareil ? C’est définitif.',
    replaceConfirm: { one: 'Remplacer votre abonnement actuel par cette sauvegarde ?', other: 'Remplacer vos {n} abonnements actuels par cette sauvegarde ?' },
    sampleConfirm: 'Remplacer vos données par des exemples ?',
    restored: { one: '{n} abonnement restauré.', other: '{n} abonnements restaurés.' },
    skipped: { one: '{n} entrée illisible a été ignorée.', other: '{n} entrées illisibles ont été ignorées.' },
    importInvalid: 'Ce fichier n’est pas une sauvegarde Renewly.', importNewer: 'Cette sauvegarde vient d’une version plus récente de Renewly.',
    erased: 'Tout a été effacé.', privacy: 'Tout reste dans ce navigateur. Pas de compte, pas de serveur, pas de pistage.',
    shortcuts: 'Raccourcis', scAdd: 'Ajouter un abonnement', scSearch: 'Rechercher', scViews: 'Changer de vue', scClose: 'Fermer une fenêtre',
    offlineReady: 'Renewly fonctionne maintenant hors ligne.',

    icsTitle: 'Renouvellement de {name} ({price})', icsDesc: 'Rappel Renewly : {name}, {price} {cycle}.', icsCalendar: 'Abonnements Renewly',

    cat: {
      streaming: 'Streaming', music: 'Musique', software: 'Logiciels', cloud: 'Stockage en ligne', gaming: 'Jeux vidéo',
      news: 'Presse et lecture', fitness: 'Sport', education: 'Formation', phone: 'Téléphone', internet: 'Internet',
      utilities: 'Énergie et eau', housing: 'Logement', insurance: 'Assurance', transport: 'Transport', other: 'Autre'
    },
    sample: {
      video: 'Streaming vidéo', music: 'Musique', cloud: 'Stockage en ligne', gym: 'Salle de sport', phone: 'Forfait mobile',
      internet: 'Internet maison', design: 'Appli de design', news: 'Journal', insurance: 'Assurance auto', course: 'Cours de langue'
    }
  };

  S.ar = {
    tagline: 'كل اشتراكاتك في نظرة واحدة هادئة.',
    navOverview: 'نظرة عامة', navSubs: 'الاشتراكات', navCalendar: 'التقويم',
    add: 'إضافة', addTitle: 'إضافة اشتراك', editTitle: 'تعديل الاشتراك',
    settings: 'الإعدادات', theme: 'المظهر', themeAuto: 'مثل جهازي', themeLight: 'فاتح', themeDark: 'داكن',
    toggleTheme: 'التبديل بين الفاتح والداكن', language: 'اللغة',

    perMonth: 'في الشهر', perYear: 'في السنة', next30: 'الأيام الثلاثون القادمة', activePlans: 'اشتراكات نشطة',
    perDay: 'حوالي {x} في اليوم', next30Hint: 'ما سيُخصم فعلًا',
    plansHint: { zero: 'لا شيء متوقف', one: 'اشتراك واحد متوقف أو منتهٍ', two: 'اشتراكان متوقفان أو منتهيان', few: '{n} اشتراكات متوقفة أو منتهية', many: '{n} اشتراكًا متوقفًا أو منتهيًا', other: '{n} اشتراك متوقف أو منتهٍ' },
    plansAllActive: 'كلها تعمل',
    comingUp: 'القادم', next14: 'الأيام الأربعة عشر القادمة', nothingSoon: 'لا شيء يتجدد خلال الأسبوعين القادمين. استمتع بالهدوء.',
    whereItGoes: 'أين يذهب المال', biggest: 'الأعلى تكلفة', perMonthShort: '/ شهر', seeAll: 'عرض الكل',
    alertTrial: 'تنتهي الفترة التجريبية المجانية لـ {name} {when}. ألغِها قبل ذلك إن كنت لا تريد دفع {price}.',
    alertRenew: 'يتجدد {name} {when} بمبلغ {price}.',
    missingRates: 'أضف سعر صرف لـ {list} حتى تُحسب هذه الاشتراكات في المجاميع.', setRates: 'إدخال الأسعار',
    today: 'اليوم', tomorrow: 'غدًا',
    inDays: { zero: 'اليوم', one: 'غدًا', two: 'بعد يومين', few: 'بعد {n} أيام', many: 'بعد {n} يومًا', other: 'بعد {n} يوم' },

    search: 'ابحث في الاشتراكات', sortBy: 'الترتيب حسب', sortNext: 'الخصم القادم', sortCost: 'التكلفة الشهرية', sortName: 'الاسم',
    all: 'الكل', monthlyEq: '≈ {x} / شهر', nextOn: 'الخصم القادم {date}',
    statusPaused: 'متوقف', statusEnded: 'منتهٍ', statusEnds: 'ينتهي {date}', trial: 'تجربة مجانية',
    actions: 'إجراءات {name}', edit: 'تعديل', pause: 'إيقاف مؤقت', resume: 'استئناف',
    markCancelled: 'تحديده كملغى', reactivate: 'إبقاؤه', delete: 'حذف',
    deleted: 'تم حذف {name}.', undo: 'تراجع', cancelledToast: 'سينتهي {name} بعد {date}.',
    pausedToast: 'تم إيقاف {name} مؤقتًا.', resumedToast: 'عاد {name} للعمل.',
    emptyTitle: 'لا شيء بعد',
    emptyText: 'أضف ما تدفعه مرة بعد مرة: البث، الهاتف، النادي الرياضي، التخزين السحابي، الإيجار. يُريك Renewly ما هو قادم وكم يكلّف كل ذلك.',
    emptyAdd: 'أضف أول اشتراك', emptySample: 'جرّب ببيانات نموذجية',
    noMatch: 'لا يوجد اشتراك يطابق بحثك.',

    monthTotal: 'المخصوم هذا الشهر', noCharges: 'لا خصم في هذا اليوم.', todayBtn: 'اليوم',
    prevMonth: 'الشهر السابق', nextMonth: 'الشهر التالي', chargesOn: 'خصومات {date}',

    quickStart: 'بداية سريعة', name: 'الاسم', namePh: 'مثال: بث الفيديو', price: 'السعر', currency: 'العملة',
    billedEvery: 'يُدفع كل', firstCharge: 'تاريخ أول خصم',
    firstChargeHint: 'أي تاريخ خصم سابق أو قادم يكفي. يحسب Renewly الباقي.',
    category: 'الفئة', color: 'اللون', trialLabel: 'هذه تجربة مجانية',
    trialHint: 'ضع أعلاه تاريخ أول خصم مدفوع. سينبهك Renewly قبله.',
    remind: 'ذكّرني', remindNone: 'بلا تذكير',
    remindDays: { one: 'قبل يوم واحد', two: 'قبل يومين', few: 'قبل {n} أيام', many: 'قبل {n} يومًا', other: 'قبل {n} يوم' },
    endDate: 'ينتهي في', endDateHint: 'اختياري. اتركه فارغًا إن كان مستمرًا.',
    notes: 'ملاحظات', notesPh: 'الباقة، الحساب، طريقة الإلغاء…', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق',
    errName: 'أعطه اسمًا.', errAmount: 'أدخل سعرًا يساوي 0 أو أكثر.', errDate: 'اختر تاريخًا صحيحًا.',
    errEvery: 'عدد صحيح من 1 إلى 366.', errEnd: 'لا يمكن أن يسبق تاريخ الانتهاء أول خصم.',
    saved: 'تم الحفظ.', added: 'تمت إضافة {name}.',

    baseCurrency: 'العملة الرئيسية', baseHint: 'تظهر المجاميع بهذه العملة.',
    rates: 'أسعار الصرف', ratesHint: 'كم {base} تساوي وحدة واحدة من كل عملة؟ لا يتصل Renewly بالإنترنت أبدًا، لذا تحدد أنت الأسعار.',
    noRates: 'كل اشتراكاتك بعملتك الرئيسية.',
    notifications: 'الإشعارات', notifLabel: 'نبّهني عند فتح Renewly إذا اقترب تجديد',
    notifBlocked: 'الإشعارات محظورة لهذه الصفحة في إعدادات المتصفح.',
    data: 'بياناتك', exportJson: 'نسخة احتياطية (JSON)', importJson: 'استعادة نسخة احتياطية', exportCsv: 'تصدير جدول (CSV)',
    exportIcs: 'إضافة إلى تقويمي (.ics)',
    icsHint: 'افتح ملف ‎.ics‎ في تقويم Google أو Outlook أو تقويم Apple لتصلك التذكيرات هناك أيضًا.',
    loadSample: 'تحميل بيانات نموذجية', erase: 'مسح كل شيء',
    eraseConfirm: 'مسح كل الاشتراكات والإعدادات من هذا الجهاز؟ لا يمكن التراجع عن ذلك.',
    replaceConfirm: { zero: 'استبدال بياناتك بهذه النسخة الاحتياطية؟', one: 'استبدال اشتراكك الحالي بهذه النسخة الاحتياطية؟', two: 'استبدال اشتراكيك الحاليين بهذه النسخة الاحتياطية؟', few: 'استبدال اشتراكاتك الـ{n} الحالية بهذه النسخة الاحتياطية؟', many: 'استبدال اشتراكاتك الـ{n} الحالية بهذه النسخة الاحتياطية؟', other: 'استبدال اشتراكاتك الـ{n} الحالية بهذه النسخة الاحتياطية؟' },
    sampleConfirm: 'استبدال ما لديك ببيانات نموذجية؟',
    restored: { zero: 'لم تُستعد أي اشتراكات.', one: 'تمت استعادة اشتراك واحد.', two: 'تمت استعادة اشتراكين.', few: 'تمت استعادة {n} اشتراكات.', many: 'تمت استعادة {n} اشتراكًا.', other: 'تمت استعادة {n} اشتراك.' },
    skipped: { one: 'تعذّرت قراءة عنصر واحد فتم تجاهله.', two: 'تعذّرت قراءة عنصرين فتم تجاهلهما.', few: 'تعذّرت قراءة {n} عناصر فتم تجاهلها.', many: 'تعذّرت قراءة {n} عنصرًا فتم تجاهلها.', other: 'تعذّرت قراءة {n} عنصر فتم تجاهلها.' },
    importInvalid: 'هذا الملف ليس نسخة احتياطية من Renewly.', importNewer: 'هذه النسخة الاحتياطية من إصدار أحدث من Renewly.',
    erased: 'تم مسح كل شيء.', privacy: 'كل شيء يبقى في هذا المتصفح. بلا حساب ولا خادم ولا تتبّع.',
    shortcuts: 'الاختصارات', scAdd: 'إضافة اشتراك', scSearch: 'بحث', scViews: 'تبديل العرض', scClose: 'إغلاق نافذة',
    offlineReady: 'يعمل Renewly الآن دون اتصال.',

    icsTitle: 'تجديد {name} ({price})', icsDesc: 'تذكير من Renewly: {name}، {price} {cycle}.', icsCalendar: 'اشتراكات Renewly',

    cat: {
      streaming: 'البث', music: 'الموسيقى', software: 'البرامج', cloud: 'التخزين السحابي', gaming: 'الألعاب',
      news: 'الأخبار والقراءة', fitness: 'الرياضة', education: 'التعلّم', phone: 'الهاتف', internet: 'الإنترنت',
      utilities: 'الكهرباء والماء', housing: 'السكن', insurance: 'التأمين', transport: 'النقل', other: 'أخرى'
    },
    sample: {
      video: 'بث الفيديو', music: 'الموسيقى', cloud: 'التخزين السحابي', gym: 'النادي الرياضي', phone: 'باقة الهاتف',
      internet: 'إنترنت المنزل', design: 'تطبيق تصميم', news: 'جريدة', insurance: 'تأمين السيارة', course: 'دورة لغة'
    }
  };

  /* Billing cycle in words: "/ month", "every 3 months". */
  var UNIT = {
    en: { day: ['day', 'days'], week: ['week', 'weeks'], month: ['month', 'months'], year: ['year', 'years'] },
    fr: { day: ['jour', 'jours'], week: ['semaine', 'semaines'], month: ['mois', 'mois'], year: ['an', 'ans'] },
    ar: {
      day: { one: 'يوم', two: 'يومين', few: 'أيام', many: 'يومًا', other: 'يوم' },
      week: { one: 'أسبوع', two: 'أسبوعين', few: 'أسابيع', many: 'أسبوعًا', other: 'أسبوع' },
      month: { one: 'شهر', two: 'شهرين', few: 'أشهر', many: 'شهرًا', other: 'شهر' },
      year: { one: 'سنة', two: 'سنتين', few: 'سنوات', many: 'سنة', other: 'سنة' }
    }
  };

  var rulesCache = {};
  function pluralCat(lang, n) {
    var loc = LANGS[lang].locale;
    if (!rulesCache[loc]) rulesCache[loc] = new Intl.PluralRules(loc);
    return rulesCache[loc].select(n);
  }

  function make(lang) {
    if (!S[lang]) lang = 'en';
    var dict = S[lang];
    var locale = LANGS[lang].locale;

    function pick(val, n) {
      if (typeof val !== 'object') return val;
      var cat = pluralCat(lang, n);
      return val[cat] !== undefined ? val[cat] : val.other;
    }

    function t(key, vars) {
      var path = key.split('.');
      var val = dict;
      for (var i = 0; i < path.length && val !== undefined; i++) val = val[path[i]];
      if (val === undefined) { val = S.en; for (var j = 0; j < path.length && val !== undefined; j++) val = val[path[j]]; }
      if (val === undefined) return key;
      val = pick(val, vars && typeof vars.n === 'number' ? vars.n : 1);
      return String(val).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] !== undefined ? vars[k] : m; });
    }

    function unitWord(unit, n) {
      var u = UNIT[lang][unit];
      if (Array.isArray(u)) return n === 1 ? u[0] : u[1];
      return pick(u, n);
    }

    function cycle(c) {
      var n = c.every;
      if (lang === 'en') return n === 1 ? '/ ' + unitWord(c.unit, 1) : 'every ' + n + ' ' + unitWord(c.unit, n);
      if (lang === 'fr') {
        if (n === 1) return '/ ' + unitWord(c.unit, 1);
        return (c.unit === 'week' ? 'toutes les ' : 'tous les ') + n + ' ' + unitWord(c.unit, n);
      }
      if (n === 1) return '/ ' + unitWord(c.unit, 1);
      var cat = pluralCat('ar', n);
      return cat === 'two' ? 'كل ' + unitWord(c.unit, 2) : 'كل ' + n + ' ' + unitWord(c.unit, n);
    }

    /* The words after "Billed every [n]" in the form's unit menu. */
    function unitOption(unit, n) { return unitWord(unit, n); }

    function relDays(n) {
      if (n === 0) return dict.today;
      if (n === 1) return dict.tomorrow;
      return t('inDays', { n: n });
    }

    var nfCache = {};
    /* Whole amounts and big totals drop the cents: "DZD 1,200", "€9.99". */
    function money(amount, currency) {
      var whole = Math.abs(amount) >= 1000 || Math.round(amount * 100) % 100 === 0;
      var k = currency + (whole ? '0' : '2');
      if (!nfCache[k]) {
        var opts = { style: 'currency', currency: currency, currencyDisplay: 'narrowSymbol' };
        if (whole) { opts.minimumFractionDigits = 0; opts.maximumFractionDigits = 0; }
        try { nfCache[k] = new Intl.NumberFormat(locale, opts); }
        catch (e) {
          try { delete opts.currencyDisplay; nfCache[k] = new Intl.NumberFormat(locale, opts); }
          catch (e2) { nfCache[k] = { format: function (x) { return x.toFixed(whole ? 0 : 2) + ' ' + currency; } }; }
        }
      }
      return nfCache[k].format(amount);
    }

    function number(x, digits) {
      return new Intl.NumberFormat(locale, { maximumFractionDigits: digits === undefined ? 2 : digits }).format(x);
    }

    function date(iso, opts) {
      var p = iso.split('-').map(Number);
      var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
      return new Intl.DateTimeFormat(locale, Object.assign({ timeZone: 'UTC' }, opts || { day: 'numeric', month: 'short', year: 'numeric' })).format(d);
    }

    function list(items) {
      try { return new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(items); }
      catch (e) { return items.join(', '); }
    }

    function weekdays() { // short names, Monday first
      var out = [];
      for (var i = 0; i < 7; i++) out.push(date(new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(0, 10), { weekday: 'short' }));
      return out;
    }

    return {
      lang: lang, dir: LANGS[lang].dir, locale: locale, t: t, cycle: cycle, unitOption: unitOption,
      relDays: relDays, money: money, number: number, date: date, list: list, weekdays: weekdays
    };
  }

  function detect(navLangs) {
    var langs = navLangs || [];
    for (var i = 0; i < langs.length; i++) {
      var code = String(langs[i]).slice(0, 2).toLowerCase();
      if (S[code]) return code;
    }
    return 'en';
  }

  return { LANGS: LANGS, STRINGS: S, make: make, detect: detect };
});
