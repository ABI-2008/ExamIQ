// Subject-Specific Domain Data, Default Accounts, and Format Helpers for All 10 TN HSC Class 12 Subjects

export const SUBJECTS_CATALOG = [
  'Tamil',
  'English',
  'Physics',
  'Chemistry',
  'Mathematics',
  'Commerce',
  'Accountancy',
  'Computer Science',
  'Computer Applications',
  'Automobile Technology'
];

export const SUBJECT_META = {
  Tamil: {
    tamil: 'தமிழ்',
    codePrefix: 'TAM',
    defaultMarks: 90,
    defaultDuration: 180,
    defaultClass: '12-A',
    streamLabel: 'Language Part I - Tamil',
    partsSummary: 'Part I: 20×1M • Part II: 7/10×2M • Part III: 7/10×3M • Part IV: 7×5M (Either/Or)',
    searchPlaceholder: 'திருக்குறள், புணர்ச்சி, நெடுநல்வாடை, இலக்கணம்...',
    addPlaceholderEn: 'e.g. Explain the classical virtues of hospitality in Sangam literature.',
    addPlaceholderTa: 'எ.கா. சங்க இலக்கியம் காட்டும் விருந்தோம்பல் பண்பை விளக்குக.'
  },
  English: {
    tamil: 'ஆங்கிலம்',
    codePrefix: 'ENG',
    defaultMarks: 90,
    defaultDuration: 180,
    defaultClass: '12-A',
    streamLabel: 'Language Part II - English',
    partsSummary: 'Part I: 20×1M • Part II: 7/10×2M • Part III: 7/10×3M • Part IV: 7×5M (Either/Or)',
    searchPlaceholder: 'Verona, Casuarina, Ulysses, Voice, ERC...',
    addPlaceholderEn: 'e.g. Explain the theme of selfless devotion in Two Gentlemen of Verona.',
    addPlaceholderTa: 'எ.கா. தன்னலமற்ற அன்பை விளக்கும் நிகோலா ஜாக்கோபோ கதையை விவரி.'
  },
  Physics: {
    tamil: 'இயற்பியல்',
    codePrefix: 'PHY',
    defaultMarks: 70,
    defaultDuration: 180,
    defaultClass: '12-A',
    streamLabel: 'Academic - Science',
    partsSummary: 'Part I: 15×1M • Part II: 6/9×2M • Part III: 6/9×3M • Part IV: 5×5M (Either/Or)',
    searchPlaceholder: 'Gauss Law, Kirchhoff, Transformer, Optics...',
    addPlaceholderEn: 'e.g. State Gauss law and derive electric field due to an infinite charged wire.',
    addPlaceholderTa: 'எ.கா. காஸ் விதியைக் கூறி மின்புலச் சமன்பாட்டைத் தருவி.'
  },
  Chemistry: {
    tamil: 'வேதியியல்',
    codePrefix: 'CHE',
    defaultMarks: 70,
    defaultDuration: 180,
    defaultClass: '12-A',
    streamLabel: 'Academic - Science',
    partsSummary: 'Part I: 15×1M • Part II: 6/9×2M • Part III: 6/9×3M • Part IV: 5×5M (Either/Or)',
    searchPlaceholder: 'Metallurgy, IUPAC, Packing Efficiency, Kinetics...',
    addPlaceholderEn: 'e.g. Derive the integrated rate law for a first-order reaction.',
    addPlaceholderTa: 'எ.கா. முதல் வகை வினையின் வேக விதியைத் தருவி.'
  },
  Mathematics: {
    tamil: 'கணிதம்',
    codePrefix: 'MAT',
    defaultMarks: 90,
    defaultDuration: 180,
    defaultClass: '12-A',
    streamLabel: 'Academic - Science',
    partsSummary: 'Part I: 20×1M • Part II: 7/10×2M • Part III: 7/10×3M • Part IV: 7×5M (Either/Or)',
    searchPlaceholder: 'Rank, Matrix, De Moivre, Gauss...',
    addPlaceholderEn: 'e.g. Find the inverse of matrix A = [[cos theta, -sin theta], [sin theta, cos theta]]',
    addPlaceholderTa: 'எ.கா. A = [[cos theta, -sin theta], [sin theta, cos theta]] என்ற அணியின் நேர்மாறு காண்க.'
  },
  Commerce: {
    tamil: 'வணிகவியல்',
    codePrefix: 'COM',
    defaultMarks: 90,
    defaultDuration: 180,
    defaultClass: '12-C',
    streamLabel: 'Academic - Commerce',
    partsSummary: 'Part I: 20×1M • Part II: 7/10×2M • Part III: 7/10×3M • Part IV: 7×5M (Either/Or)',
    searchPlaceholder: 'Fayol, Capital Market, SEBI, Stock Exchange...',
    addPlaceholderEn: 'e.g. Distinguish between Money Market and Capital Market.',
    addPlaceholderTa: 'எ.கா. பணச் சந்தை மற்றும் மூலதனச் சந்தையை வேறுபடுத்துக.'
  },
  Accountancy: {
    tamil: 'கணக்குப்பதிவியல்',
    codePrefix: 'ACC',
    defaultMarks: 90,
    defaultDuration: 180,
    defaultClass: '12-C',
    streamLabel: 'Academic - Commerce',
    partsSummary: 'Part I: 20×1M • Part II: 7/10×2M • Part III: 7/10×3M • Part IV: 7×5M (Either/Or)',
    searchPlaceholder: 'Super Profit, Goodwill, Revaluation, Subscription...',
    addPlaceholderEn: 'e.g. Calculate Goodwill under Super Profit method.',
    addPlaceholderTa: 'எ.கா. உயர் இலாப முறையில் நற்பெயரைக் கணக்கிடுக.'
  },
  'Computer Science': {
    tamil: 'கணினி அறிவியல்',
    codePrefix: 'CSC',
    defaultMarks: 70,
    defaultDuration: 180,
    defaultClass: '12-B',
    streamLabel: 'Academic - Computer Science',
    partsSummary: 'Part I: 15×1M • Part II: 6/9×2M • Part III: 6/9×3M • Part IV: 5×5M (Either/Or)',
    searchPlaceholder: 'LEGB, Python, Binary Search, SQLite...',
    addPlaceholderEn: 'e.g. Explain LEGB scope resolution rule in Python with an example.',
    addPlaceholderTa: 'எ.கா. பைத்தானில் LEGB வரையெல்லை விதியை எடுத்துக்காட்டுடன் விளக்குக.'
  },
  'Computer Applications': {
    tamil: 'கணினி பயன்பாடுகள்',
    codePrefix: 'CAP',
    defaultMarks: 70,
    defaultDuration: 180,
    defaultClass: '12-C',
    streamLabel: 'Academic - Commerce & CA',
    partsSummary: 'Part I: 15×1M • Part II: 6/9×2M • Part III: 6/9×3M • Part IV: 5×5M (Either/Or)',
    searchPlaceholder: 'PageMaker, PHP, MySQL, E-Commerce...',
    addPlaceholderEn: 'e.g. Write the syntax and usage of foreach loop in PHP.',
    addPlaceholderTa: 'எ.கா. PHP-இல் foreach மடக்கின் கட்டளை அமைப்பை எழுதுக.'
  },
  'Automobile Technology': {
    tamil: 'தானியங்கி ஊர்தி தொழில்நுட்பம்',
    codePrefix: 'AUT',
    defaultMarks: 70,
    defaultDuration: 180,
    defaultClass: '12-V2',
    streamLabel: 'Vocational Stream',
    partsSummary: 'Part I: 15×1M • Part II: 6/9×2M • Part III: 6/9×3M • Part IV: 5×5M (Either/Or)',
    searchPlaceholder: 'Crankshaft, Clutch, Differential, Hydraulic Brake...',
    addPlaceholderEn: 'e.g. Explain the working of a single-plate clutch with a neat diagram.',
    addPlaceholderTa: 'எ.கா. ஒற்றைத் தட்டு கிளட்ச்சின் செயல்பாட்டை விளக்குக.'
  }
};

export const DEFAULT_USERS_SEED = [
  {
    id: 'A-TN-ADMIN-01',
    email: 'admin@gmail.com',
    password: 'admin@123',
    name: 'Dr. K. Arulmozhi',
    nameTamil: 'முனைவர் கே. அருள்மொழி',
    role: 'admin',
    isAdmin: true,
    department: 'Principal & Examination Controller',
    allowedSubjects: [...SUBJECTS_CATALOG],
    classesAssigned: ['12-A', '12-B', '12-C', '12-V1', '12-V2'],
    initials: 'KA',
    isSystemProtected: true
  },
  {
    id: 'T-TN-TAM-01',
    email: 'tamil@gmail.com',
    password: 'tamil@123',
    name: 'Pulavar M. Ilanchezhian',
    nameTamil: 'புலவர் ம. இளஞ்செழியன்',
    role: 'staff',
    isAdmin: false,
    department: 'Department of Tamil',
    allowedSubjects: ['Tamil'],
    classesAssigned: ['12-A', '12-B', '12-C'],
    initials: 'MI'
  },
  {
    id: 'T-TN-ENG-01',
    email: 'english@gmail.com',
    password: 'english@123',
    name: 'Prof. A. Catherine Mary',
    nameTamil: 'பேரா. அ. கேத்தரின் மேரி',
    role: 'staff',
    isAdmin: false,
    department: 'Department of English',
    allowedSubjects: ['English'],
    classesAssigned: ['12-A', '12-B', '12-C'],
    initials: 'CM'
  },
  {
    id: 'T-TN-PHY-01',
    email: 'physics@gmail.com',
    password: 'physics@123',
    name: 'Prof. R. Sundararajan',
    nameTamil: 'பேரா. இரா. சுந்தரராஜன்',
    role: 'staff',
    isAdmin: false,
    department: 'Department of Physics',
    allowedSubjects: ['Physics'],
    classesAssigned: ['12-A', '12-B'],
    initials: 'RS'
  },
  {
    id: 'T-TN-CHE-01',
    email: 'chemistry@gmail.com',
    password: 'chemistry@123',
    name: 'Dr. S. Kavitha',
    nameTamil: 'முனைவர் ச. கவிதா',
    role: 'staff',
    isAdmin: false,
    department: 'Department of Chemistry',
    allowedSubjects: ['Chemistry'],
    classesAssigned: ['12-A', '12-B'],
    initials: 'SK'
  },
  {
    id: 'T-TN-MAT-01',
    email: 'mathematics@gmail.com',
    password: 'mathematics@123',
    name: 'K. Meenakshi Sundaram',
    nameTamil: 'கே. மீனாட்சி சுந்தரம்',
    role: 'staff',
    isAdmin: false,
    department: 'Department of Mathematics',
    allowedSubjects: ['Mathematics'],
    classesAssigned: ['12-A', '12-B'],
    initials: 'KM'
  },
  {
    id: 'T-TN-COM-01',
    email: 'commerce@gmail.com',
    password: 'commerce@123',
    name: 'M. Selvamani',
    nameTamil: 'ம. செல்வமணி',
    role: 'staff',
    isAdmin: false,
    department: 'Department of Commerce',
    allowedSubjects: ['Commerce'],
    classesAssigned: ['12-C'],
    initials: 'MS'
  },
  {
    id: 'T-TN-ACC-01',
    email: 'accountancy@gmail.com',
    password: 'accountancy@123',
    name: 'P. Deepa',
    nameTamil: 'ப. தீபா',
    role: 'staff',
    isAdmin: false,
    department: 'Department of Accountancy',
    allowedSubjects: ['Accountancy'],
    classesAssigned: ['12-C'],
    initials: 'PD'
  },
  {
    id: 'T-TN-CSC-01',
    email: 'computerscience@gmail.com',
    password: 'computerscience@123',
    name: 'V. Karthikeyan',
    nameTamil: 'வ. கார்த்திகேயன்',
    role: 'staff',
    isAdmin: false,
    department: 'Department of Computer Science',
    allowedSubjects: ['Computer Science'],
    classesAssigned: ['12-B'],
    initials: 'VK'
  },
  {
    id: 'T-TN-CAP-01',
    email: 'computerapplications@gmail.com',
    password: 'computerapplications@123',
    name: 'N. Priyadharshini',
    nameTamil: 'ந. பிரியதர்ஷினி',
    role: 'staff',
    isAdmin: false,
    department: 'Department of Computer Applications',
    allowedSubjects: ['Computer Applications'],
    classesAssigned: ['12-C'],
    initials: 'NP'
  },
  {
    id: 'T-TN-AUT-01',
    email: 'automobiletechnology@gmail.com',
    password: 'automobiletechnology@123',
    name: 'S. Muruganandam',
    nameTamil: 'ச. முருகானந்தம்',
    role: 'staff',
    isAdmin: false,
    department: 'Department of Automobile Technology',
    allowedSubjects: ['Automobile Technology'],
    classesAssigned: ['12-V2'],
    initials: 'SM'
  }
];

const SUBJECT_CONTENT = {
  Tamil: {
    chapters: [
      ['இயல் 1: மொழி — தமிழ் மொழியின் இனிமை & இலக்கியம்', 'இயல் 1: மொழி — இளந்தமிழே & தமிழ்நடை அழகியல்', 'completed', 'இளந்தமிழே, தமிழ்நடை அழகியல், தமிழர் எழுத்துமுறை'],
      ['இயல் 2: இயற்கை — மழை, நிலம் மற்றும் சூழலியல்', 'இயல் 2: இயற்கை — பெருமழைக் காலமும் நெடுநல்வாடையும்', 'completed', 'பெருமழைக் காலம், நெடுநல்வாடை, நால்வகைப் பொருத்தங்கள்'],
      ['இயல் 3: பண்பாடு — தமிழர் குடும்ப முறை & விருந்தோம்பல்', 'இயல் 3: பண்பாடு — தமிழர் குடும்ப முறை & கம்பராமாயணம்', 'completed', 'தமிழர் குடும்ப முறை, விருந்தினர் இல்லம், கம்பராமாயணம்'],
      ['இயல் 4: கல்வி — கற்றல் திறன் & அறிவியல் தமிழ்', 'இயல் 4: கல்வி — பண்டைய கல்வி முறை & அறிவியல் தமிழ்', 'completed', 'பண்டைய கல்வி முறை, இதில் வெற்றி பெற, பா இயற்றப் பழகுவோம்'],
      ['இயல் 5: நாகரிகம் — சங்க கால வணிகம் & நகரமைப்பு', 'இயல் 5: நாகரிகம் — மதராசபட்டினம் & தெய்வமணிமாலை', 'partially_completed', 'மதராசபட்டினம், தெய்வமணிமாலை, தேவராட்டம்'],
      ['இயல் 6: கலை — காப்பியங்கள் & நாடகக் கலை', 'இயல் 6: கலை — சிலப்பதிகாரம் & திரைக்கதை இலக்கியம்', 'not_started', 'சிலப்பதிகாரம், காட்சி மொழி, மெய்ப்பாட்டியல்'],
      ['இயல் 7: நாடு — அற இலக்கியம் & திருக்குறள்', 'இயல் 7: நாடு — திருக்குறள் & புறநானூறு', 'not_started', 'திருக்குறள் அதிகாரங்கள், புறநானூறு, அறவியல்'],
      ['இயல் 8: சமூகம் — மொழிபெயர்ப்பு & இலக்கணப் பயிற்சி', 'இயல் 8: சமூகம் — மொழிபெயர்ப்பு & புணர்ச்சி விதிகள்', 'not_started', 'மொழிபெயர்ப்பு, புணர்ச்சி, வல்லினம் மிகும் இடங்கள்']
    ],
    sampleQuestions: [
      {
        id: 'Q-TAM-01', code: 'TN-TAM-12-01', chapterId: 1, marks: 1, type: 'MCQ', difficulty: 'Easy',
        questionEn: "Who is the author of the poem 'Ilanthamizhe'?",
        questionTa: "'இளந்தமிழே!' என்ற கவிதைப் பேழையின் ஆசிரியர் யார்?",
        options: ['சிற்பி பாலசுப்பிரமணியம்', 'பாரதியார்', 'பாரதிதாசன்', 'சுரதா'],
        answerKey: 'சிற்பி பாலசுப்பிரமணியம்'
      },
      {
        id: 'Q-TAM-02', code: 'TN-TAM-12-02', chapterId: 1, marks: 2, type: 'Short Answer', difficulty: 'Easy',
        questionEn: "Give an example for the Sandhi rule 'Udalmel Uyirvandhu Ondruvadhu Iyalbe'.",
        questionTa: "புணர்ச்சி விதிகளுள் 'உடல்மேல் உயிர்வந்து ஒன்றுவது இயல்பே' சான்று தந்து விளக்குக.",
        answerKey: 'தமிழ் + அமுது = தமிழமுது (ழ் + அ = ழ)'
      },
      {
        id: 'Q-TAM-03', code: 'TN-TAM-12-03', chapterId: 2, marks: 3, type: 'Brief Answer', difficulty: 'Medium',
        questionEn: 'Describe the palace architecture depicted by Nakkirar in Nedunalvadai.',
        questionTa: 'நெடுநல்வாடையில் நக்கீரர் படைத்துள்ள அரண்மனைத் தோற்றத்தை வருணிக்க.',
        answerKey: 'கோட்டையின் வாயில், நிலாமுற்றம், பாவை விளக்கு ஆகியன.'
      },
      {
        id: 'Q-TAM-04', code: 'TN-TAM-12-04', chapterId: 3, marks: 5, type: 'Long Answer', difficulty: 'Medium',
        questionEn: '(a) Discuss the relevance of Tamil family values and hospitality.\nOR\n(b) Explain the theme of brotherhood in Kambaramayanam.',
        questionTa: '(அ) தமிழர் குடும்ப முறையும் விருந்தோம்பல் பண்பும் இன்றைய சமூகத்திற்குத் தரும் செய்தியை விவரிக்க.\nஅல்லது\n(ஆ) கம்பராமாயணத்தில் குகன், சபரி, விபீடணன் ஆகியோரின் சகோதரத்துவப் பண்பை விளக்குக.',
        answerKey: 'முன்னுரை, குடும்ப உறவு, விருந்தோம்பல் அறம், கம்பன் காட்டும் சகோதரத்துவம், முடிவுரை.'
      },
      {
        id: 'Q-TAM-05', code: 'TN-TAM-12-05', chapterId: 4, marks: 5, type: 'Long Answer', difficulty: 'Hard',
        questionEn: '(a) Compare ancient and modern education systems in Tamil Nadu.\nOR\n(b) Write an essay on Scientific Tamil and digital tools.',
        questionTa: '(அ) பண்டைய தமிழ்நாட்டுக் கல்வி முறையையும் இன்றைய நவீனக் கல்வி முறையையும் ஒப்பிட்டு எழுதுக.\nஅல்லது\n(ஆ) அறிவியல் தமிழின் வளர்ச்சியும் இன்றைய இணையவழித் தமிழ் பயன்பாடும் குறித்துக் கட்டுரை வரைக.',
        answerKey: 'திண்ணைப் பள்ளி, கணக்காயர் மரபு, கலைச்சொல்லாக்கம், கணினித் தமிழ்.'
      }
    ],
    bottlenecks: '7 புணர்ச்சி விதிப் பிழைகள் • 5 இலக்கணக் குறிப்பு',
    remedialConcepts: [
      'புணர்ச்சி விதிகள் — உயிரீறு & மெய்யீறு (14 students)',
      'இலக்கணக் குறிப்பு & பகுபத உறுப்பிலக்கணம் (11 students)',
      'திருக்குறள் அணி & பொருள் விளக்கம் (8 students)'
    ]
  },
  English: {
    chapters: [
      ['Unit 1: Two Gentlemen of Verona & The Castle', 'அலகு 1: டூ ஜென்டில்மென் ஆஃப் வெரோனா & தி காஸில்', 'completed', 'A.J. Cronin Prose, Edwin Muir Poetry & Modals'],
      ['Unit 2: A Nice Cup of Tea & Our Casuarina Tree', 'அலகு 2: எ நைஸ் கப் ஆஃப் டீ & அவர் கேசுரினா ட்ரீ', 'completed', 'George Orwell Essay, Toru Dutt Poem & Prepositions'],
      ["Unit 3: In Celebration of Being Alive & All the World's a Stage", 'அலகு 3: செலபிரேஷன் ஆஃப் பீயிங் அலைவ் & செவன் ஏஜஸ்', 'completed', 'Dr. Barnard Prose, Shakespeare Poem & Active/Passive Voice'],
      ['Unit 4: The Summit & Ulysses', 'அலகு 4: தி சம்மிட் & யுலிசஸ்', 'completed', 'Edmund Hillary Prose, Tennyson Poem & Clauses'],
      ['Unit 5: The Chair & A Father to his Son', 'அலகு 5: தி சேர் & எ ஃபாதர் டு ஹிஸ் சன்', 'partially_completed', 'Ki. Rajanarayanan Story, Carl Sandburg Poem & Non-Finite Verbs'],
      ['Unit 6: On the Rule of the Road & Incident of the French Camp', 'அலகு 6: ஆன் தி ரூல் ஆஃப் தி ரோடு', 'not_started', 'A.G. Gardiner Essay, Robert Browning Poem'],
      ['Unit 7: Grammar — Tenses, Voice, Clauses & Reported Speech', 'அலகு 7: ஆங்கில இலக்கணப் பயிற்சி', 'not_started', 'Direct/Indirect Speech, Inversion & Conditionals'],
      ['Unit 8: Composition — Letter Writing, Summary & Essay Skills', 'அலகு 8: கடிதம், சுருக்கி எழுதுதல் & கட்டுரை', 'not_started', 'Formal Letters, Note Making & Paragraph Writing']
    ],
    sampleQuestions: [
      {
        id: 'Q-ENG-01', code: 'TN-ENG-12-01', chapterId: 1, marks: 1, type: 'MCQ', difficulty: 'Easy',
        questionEn: "Choose the closest synonym for 'cautious' in 'Two Gentlemen of Verona':",
        questionTa: "'Two Gentlemen of Verona' பாடத்தில் 'cautious' என்பதன் இணையான பொருள்:",
        options: ['careful', 'careless', 'hostile', 'excited'],
        answerKey: 'careful'
      },
      {
        id: 'Q-ENG-02', code: 'TN-ENG-12-02', chapterId: 3, marks: 2, type: 'Short Answer', difficulty: 'Easy',
        questionEn: "Change the voice: 'The committee approved the revised blueprint yesterday.'",
        questionTa: "செயப்பாட்டு வினையாக மாற்றுக: 'The committee approved the revised blueprint yesterday.'",
        answerKey: 'The revised blueprint was approved by the committee yesterday.'
      },
      {
        id: 'Q-ENG-03', code: 'TN-ENG-12-03', chapterId: 2, marks: 3, type: 'Brief Answer', difficulty: 'Medium',
        questionEn: "Explain with reference to the context (ERC): 'Beneath it we have played; though years may roll, / O sweet companions, loved with love intense.'",
        questionTa: "இடம் சுட்டிப் பொருள் விளக்குக (ERC): 'Beneath it we have played...'",
        answerKey: 'Poem: Our Casuarina Tree by Toru Dutt. Context: Nostalgic childhood memories with siblings.'
      },
      {
        id: 'Q-ENG-04', code: 'TN-ENG-12-04', chapterId: 1, marks: 5, type: 'Long Answer', difficulty: 'Medium',
        questionEn: "(a) Justify the title of the story 'Two Gentlemen of Verona' by A.J. Cronin.\nOR\n(b) How does Edwin Muir depict the fall of an impregnable fortress in 'The Castle'?",
        questionTa: "(அ) 'Two Gentlemen of Verona' தலைப்பின் பொருத்தப்பாட்டை விளக்குக.\nஅல்லது\n(ஆ) 'The Castle' கவிதையில் கோட்டை வீழ்ந்த விதத்தை விவரி.",
        answerKey: 'Selfless devotion of Nicola and Jacopo; inner betrayal by greed in The Castle.'
      },
      {
        id: 'Q-ENG-05', code: 'TN-ENG-12-05', chapterId: 4, marks: 5, type: 'Long Answer', difficulty: 'Hard',
        questionEn: "(a) Describe the final ascent of Edmund Hillary and Tenzing Norgay to the summit of Mount Everest.\nOR\n(b) Analyze the heroic spirit and thirst for adventure in Tennyson's 'Ulysses'.",
        questionTa: "(அ) ஹிலாரி மற்றும் டென்சிங்கின் எவரெஸ்ட் பயணத்தை விவரிக்க.\nஅல்லது\n(ஆ) 'Ulysses' கவிதையில் வெளிப்படும் சாகச உணர்வை ஆய்வு செய்க.",
        answerKey: 'Hillary Step ascent, teamwork & gratitude; Ulysses unyielding spirit.'
      }
    ],
    bottlenecks: '6 Reported Speech Tense Shifts • 5 ERC Reference Tagging',
    remedialConcepts: [
      'Active/Passive Voice & Reported Speech Conversions (15 students)',
      'ERC (Explain with Reference to Context) Format & Poetic Devices (11 students)',
      'Conditional Clauses & Inversion (Begin with Were/Had) (9 students)'
    ]
  },
  Physics: {
    chapters: [
      ['Electrostatics', 'நிலைமின்னியல்', 'completed', 'Gauss Law, Electric Dipole & Capacitors'],
      ['Current Electricity', 'மின்னோட்டவியல்', 'completed', 'Kirchhoff Rules, Wheatstone Bridge & Potentiometer'],
      ['Magnetism & Magnetic Effects of Electric Current', 'காந்தவியல் மற்றும் மின்னோட்டத்தின் காந்த விளைவுகள்', 'completed', 'Biot-Savart Law & Moving Coil Galvanometer'],
      ['Electromagnetic Induction & AC', 'மின்காந்தத் தூண்டல் மற்றும் மாறுதிசை மின்னோட்டம்', 'completed', 'Faraday Laws, Transformers & RLC Resonance'],
      ['Electromagnetic Waves', 'மின்காந்த அலைகள்', 'completed', 'Maxwell Equations & EM Spectrum'],
      ['Optics (Ray & Wave Optics)', 'ஒளியியல்', 'partially_completed', 'Lens Maker Formula, Young Double Slit & Diffraction'],
      ['Dual Nature of Radiation & Matter', 'கதிர்வீச்சு மற்றும் பருப்பொருளின் இருமைப் பண்பு', 'not_started', 'Photoelectric Effect & de Broglie Wavelength'],
      ['Atomic & Nuclear Physics', 'அணு மற்றும் அணுக்கரு இயற்பியல்', 'not_started', 'Bohr Model, Radioactivity & Nuclear Binding Energy'],
      ['Semiconductor Electronics', 'குறைக்கடத்தி எலக்ட்ரானியல்', 'not_started', 'PN Junction, Zener Diode, Transistors & Logic Gates']
    ],
    sampleQuestions: [
      {
        id: 'Q-PHY-01', code: 'TN-PHY-12-01', chapterId: 1, marks: 1, type: 'MCQ', difficulty: 'Easy',
        questionEn: 'Two point charges +q and -q are separated by distance 2d. The electric dipole moment is:',
        questionTa: '+q மற்றும் -q ஆகிய இரு புள்ளி மின்னூட்டங்கள் 2d தொலைவில் உள்ளபோது மின் இருமுனைத் திருப்புத்திறன்:',
        options: ['2qd', 'qd', 'q/2d', '0'],
        answerKey: '2qd'
      },
      {
        id: 'Q-PHY-02', code: 'TN-PHY-12-02', chapterId: 1, marks: 2, type: 'Short Answer', difficulty: 'Easy',
        questionEn: 'State Gauss’s law in electrostatics and write its mathematical expression.',
        questionTa: 'நிலைமின்னியலில் காஸ் விதியைக் கூறி அதன் கணிதச் சமன்பாட்டை எழுதுக.',
        answerKey: 'Phi_E = Q_enclosed / epsilon_0'
      },
      {
        id: 'Q-PHY-03', code: 'TN-PHY-12-03', chapterId: 2, marks: 3, type: 'Brief Answer', difficulty: 'Medium',
        questionEn: 'Obtain the condition for bridge balance in Wheatstone’s bridge using Kirchhoff’s rules.',
        questionTa: 'கிர்க்காஃப் விதிகளைப் பயன்படுத்தி வீட்ஸ்டோன் சமனச் சுற்றின் சமநிலை நிபந்தனையைப் பெறுக.',
        answerKey: 'P / Q = R / S'
      },
      {
        id: 'Q-PHY-04', code: 'TN-PHY-12-04', chapterId: 3, marks: 5, type: 'Long Answer', difficulty: 'Medium',
        questionEn: '(a) Deduce the relation for magnetic field at a point along the axial line of a circular coil carrying current.\nOR\n(b) Derive the expression for force between two long parallel current-carrying conductors.',
        questionTa: '(அ) மின்னோட்டம் பாயும் வட்ட வடிவச் சுருளின் அச்சின் வழி காந்தப்புலத்திற்கான சமன்பாட்டைத் தருவி.\nஅல்லது\n(ஆ) இரு நீண்ட இணையான மின்னோட்டம் பாயும் கடத்திகளுக்கு இடையேயான விசைக்கான சமன்பாட்டைத் தருவி.',
        answerKey: 'B = (mu_0 I R^2) / (2 (R^2 + x^2)^(3/2)); F/L = mu_0 I1 I2 / (2 pi d)'
      },
      {
        id: 'Q-PHY-05', code: 'TN-PHY-12-05', chapterId: 4, marks: 5, type: 'Long Answer', difficulty: 'Hard',
        questionEn: '(a) Explain the principle, construction and working of a single-phase transformer.\nOR\n(b) Derive an expression for phase angle between voltage and current in a series RLC circuit.',
        questionTa: '(அ) ஒரு முனை மின்மாற்றியின் தத்துவம், அமைப்பு மற்றும் செயல்படும் விதத்தை விவரி.\nஅல்லது\n(ஆ) தொடர் RLC சுற்றில் மின்னழுத்தம் மற்றும் மின்னோட்டத்திற்கு இடையேயான கட்டக் கோணத்தைத் தருவி.',
        answerKey: 'Vs/Vp = Ns/Np; tan(phi) = (XL - XC) / R'
      }
    ],
    bottlenecks: '6 RLC Phasor Errors • 4 Gauss Surface Integrals',
    remedialConcepts: [
      'Gauss Law Gaussian Surface Symmetry (14 students)',
      'Kirchhoff Loop Sign Convention in Multi-Loop Circuits (11 students)',
      'Series RLC Impedance & Resonance Frequency (9 students)'
    ]
  },
  Chemistry: {
    chapters: [
      ['Metallurgy', 'உலோகவியல்', 'completed', 'Froth Flotation, Ellingham Diagram & Refining'],
      ['p-Block Elements - I & II', 'p-தொகுதி தனிமங்கள்', 'completed', 'Borax, Silicates, Ammonia & Sulphuric Acid'],
      ['Transition & Inner Transition Elements', 'இடைநிலை மற்றும் உள் இடைநிலை தனிமங்கள்', 'completed', 'd-Block Oxidation States & Lanthanoid Contraction'],
      ['Coordination Chemistry', 'அணைவு வேதியியல்', 'completed', 'IUPAC Naming, Werner Theory & Crystal Field Splitting'],
      ['Solid State', 'திட நிலைமை', 'completed', 'Bragg Equation, Packing Efficiency & Crystal Defects'],
      ['Chemical Kinetics', 'வேதி வினைவேகவியல்', 'partially_completed', 'First Order Rate Constant & Arrhenius Equation'],
      ['Electrochemistry', 'மின்வேதியியல்', 'not_started', 'Kohlrausch Law & Nernst Equation'],
      ['Carbonyl Compounds & Carboxylic Acids', 'கார்பனைல் சேர்மங்கள் மற்றும் கார்பாக்சிலিক அமிலங்கள்', 'not_started', 'Aldol Condensation & Cannizzaro Reaction']
    ],
    sampleQuestions: [
      {
        id: 'Q-CHE-01', code: 'TN-CHE-12-01', chapterId: 1, marks: 1, type: 'MCQ', difficulty: 'Easy',
        questionEn: 'Bauxite ore is concentrated by:',
        questionTa: 'பாக்சைட் தாது அடர்ப்பிக்கப்படும் முறை:',
        options: ['Leaching', 'Froth flotation', 'Magnetic separation', 'Gravity separation'],
        answerKey: 'Leaching'
      },
      {
        id: 'Q-CHE-02', code: 'TN-CHE-12-02', chapterId: 4, marks: 2, type: 'Short Answer', difficulty: 'Easy',
        questionEn: 'Write the IUPAC name of [Co(NH3)5Cl]Cl2.',
        questionTa: '[Co(NH3)5Cl]Cl2-ன் IUPAC பெயரை எழுதுக.',
        answerKey: 'Pentaamminechloridocobalt(III) chloride'
      },
      {
        id: 'Q-CHE-03', code: 'TN-CHE-12-03', chapterId: 5, marks: 3, type: 'Brief Answer', difficulty: 'Medium',
        questionEn: 'Calculate the packing efficiency in a body-centered cubic (BCC) unit cell.',
        questionTa: 'பொருள் மைய கனசதுர (BCC) அலகுக் கூட்டின் பொதிவுத் திறனைக் கணக்கிடுக.',
        answerKey: '68%'
      },
      {
        id: 'Q-CHE-04', code: 'TN-CHE-12-04', chapterId: 6, marks: 5, type: 'Long Answer', difficulty: 'Medium',
        questionEn: '(a) Derive the integrated rate law for a first-order reaction.\nOR\n(b) Explain Schottky and Frenkel defects with suitable examples.',
        questionTa: '(அ) முதல் வகை வினையின் தொகைப்படுத்தப்பட்ட வேக விதியைத் தருவி.\nஅல்லது\n(ஆ) ஷாட்கி மற்றும் ஃபிரெங்கல் குறைபாடுகளை எடுத்துக்காட்டுடன் விளக்குக.',
        answerKey: 'k = (2.303 / t) * log([A]0 / [A])'
      }
    ],
    bottlenecks: '7 IUPAC Coordination Naming • 5 Rate Constant Units',
    remedialConcepts: [
      'IUPAC Nomenclature of Coordination Complexes (15 students)',
      'First-Order Half-Life & Arrhenius Plot (10 students)',
      'Crystal Field Stabilization Energy (CFSE) (8 students)'
    ]
  },
  Commerce: {
    chapters: [
      ['Principles of Management', 'மேலாண்மைத் தத்துவங்கள்', 'completed', 'Fayol 14 Principles & Taylor Scientific Management'],
      ['Financial Markets - An Overview', 'நிதிச் சந்தைகள் ஓர் அறிமுகம்', 'completed', 'Primary & Secondary Market Instruments'],
      ['Money Market and Capital Market', 'பணச் சந்தை மற்றும் மூலதனச் சந்தை', 'completed', 'Treasury Bills, Commercial Paper & SEBI Role'],
      ['Stock Exchange (BSE & NSE)', 'பங்குச் சந்தை', 'completed', 'Bulls, Bears, Demat & Trading Procedures'],
      ['Consumer Protection & Consumer Rights', 'நுகர்வோர் பாதுகாப்பு', 'partially_completed', 'Consumer Protection Act & District Commission'],
      ['Entrepreneurship Development', 'தொழில்முனைவோர் மேம்பாடு', 'not_started', 'Functions & Startup Schemes'],
      ['Company Law & Secretarial Practice', 'நிறுமச் சட்டம் மற்றும் செயலர் நடைமுறை', 'not_started', 'Memorandum, Articles & Company Meetings']
    ],
    sampleQuestions: [
      {
        id: 'Q-COM-01', code: 'TN-COM-12-01', chapterId: 1, marks: 1, type: 'MCQ', difficulty: 'Easy',
        questionEn: 'Who is known as the Father of Scientific Management?',
        questionTa: 'அறிவியல் மேலாண்மையின் தந்தை என அழைக்கப்படுபவர் யார்?',
        options: ['F.W. Taylor', 'Henry Fayol', 'Peter Drucker', 'Koontz'],
        answerKey: 'F.W. Taylor'
      },
      {
        id: 'Q-COM-02', code: 'TN-COM-12-02', chapterId: 3, marks: 2, type: 'Short Answer', difficulty: 'Easy',
        questionEn: 'What is meant by Capital Market?',
        questionTa: 'மூலதனச் சந்தை என்றால் என்ன?',
        answerKey: 'Market for long-term debt and equity funds.'
      },
      {
        id: 'Q-COM-03', code: 'TN-COM-12-03', chapterId: 4, marks: 3, type: 'Brief Answer', difficulty: 'Medium',
        questionEn: 'Write any three limitations of a Stock Exchange.',
        questionTa: 'பங்குச் சந்தையின் ஏதேனும் மூன்று குறைபாடுகளை எழுதுக.',
        answerKey: 'Excessive speculation, lack of uniform regulation, price manipulation risk.'
      },
      {
        id: 'Q-COM-04', code: 'TN-COM-12-04', chapterId: 1, marks: 5, type: 'Long Answer', difficulty: 'Medium',
        questionEn: '(a) Explain any five principles of management advocated by Henry Fayol.\nOR\n(b) Distinguish between Money Market and Capital Market.',
        questionTa: '(அ) ஹென்றி ஃபாயோலின் மேலாண்மைத் தத்துவங்களில் ஏதேனும் ஐந்தினை விளக்குக.\nஅல்லது\n(ஆ) பணச் சந்தை மற்றும் மூலதனச் சந்தையை வேறுபடுத்துக.',
        answerKey: 'Division of work, Authority & Responsibility, Discipline, Unity of Command, Unity of Direction.'
      }
    ],
    bottlenecks: '6 SEBI Regulatory Powers • 4 Contract Act Clauses',
    remedialConcepts: [
      'Money Market vs Capital Market Instruments (12 students)',
      'Fayol 14 Principles Case Application (9 students)',
      'Consumer Dispute Redressal Tiers (7 students)'
    ]
  },
  Accountancy: {
    chapters: [
      ['Accounts from Incomplete Records', 'முழுமை பெறாப் பதிவேடுகளிலிருந்து கணக்குகள்', 'completed', 'Statement of Affairs & Total Debtors/Creditors'],
      ['Accounts of Not-for-Profit Organisation', 'இலாப நோக்கற்ற அமைப்புகளின் கணக்குகள்', 'completed', 'Receipts & Payments, Income & Expenditure'],
      ['Partnership Firms - Fundamentals', 'கூட்டாண்மை நிறுவனக் கணக்குகள் - அடிப்படைகள்', 'completed', 'Fixed & Fluctuating Capital, Interest on Drawings'],
      ['Goodwill in Partnership Firms', 'கூட்டாண்மையில் நற்பெயர்', 'completed', 'Average Profit & Super Profit Methods'],
      ['Admission of a Partner', 'கூட்டாளி சேர்ப்பு', 'partially_completed', 'Sacrificing Ratio & Revaluation Account'],
      ['Company Accounts (Issue of Shares)', 'நிறுமக் கணக்குகள்', 'not_started', 'Forfeiture & Re-issue of Equity Shares'],
      ['Ratio Analysis', 'விகிதப் பகுப்பாய்வு', 'not_started', 'Current Ratio, Debt-Equity & Gross Profit Ratio']
    ],
    sampleQuestions: [
      {
        id: 'Q-ACC-01', code: 'TN-ACC-12-01', chapterId: 1, marks: 1, type: 'MCQ', difficulty: 'Easy',
        questionEn: 'Closing capital minus opening capital adjusted for drawings and additional capital gives:',
        questionTa: 'இறுதி முதல், தொடக்க முதல், எடுப்பு மற்றும் கூடுதல் முதல் சரிக்கட்டுதல் மூலம் கிடைப்பது:',
        options: ['Profit or Loss', 'Total Sales', 'Gross Profit', 'Cash Balance'],
        answerKey: 'Profit or Loss'
      },
      {
        id: 'Q-ACC-02', code: 'TN-ACC-12-02', chapterId: 4, marks: 2, type: 'Short Answer', difficulty: 'Easy',
        questionEn: 'What is Super Profit?',
        questionTa: 'உயர் இலாபம் என்றால் என்ன?',
        answerKey: 'Super Profit = Average Profit - Normal Profit'
      },
      {
        id: 'Q-ACC-03', code: 'TN-ACC-12-03', chapterId: 2, marks: 3, type: 'Brief Answer', difficulty: 'Medium',
        questionEn: 'Distinguish between Receipts and Payments Account and Income and Expenditure Account.',
        questionTa: 'பெறுதல்கள் மற்றும் செலுத்துதல்கள் கணக்கிற்கும் வருவாய் மற்றும் செலவினக் கணக்கிற்கும் இடையேயான வேறுபாடுகள்.',
        answerKey: 'Real vs Nominal account; cash basis vs accrual basis.'
      },
      {
        id: 'Q-ACC-04', code: 'TN-ACC-12-04', chapterId: 5, marks: 5, type: 'Long Answer', difficulty: 'Hard',
        questionEn: '(a) Prepare Revaluation Account and Partners’ Capital Accounts on admission of a new partner.\nOR\n(b) Calculate Goodwill under Super Profit and Capitalisation methods.',
        questionTa: '(அ) புதிய கூட்டாளி சேர்க்கையின்போது மறுமதிப்பீட்டுக் கணக்கு மற்றும் முதல் கணக்குகள் தயாரிக்கவும்.\nஅல்லது\n(ஆ) உயர் இலாபம் மற்றும் மூலதனமாக்கல் முறையில் நற்பெயர் கணக்கிடுக.',
        answerKey: 'Balanced Revaluation Profit transferred in old ratio.'
      }
    ],
    bottlenecks: '8 Subscription Accruals • 5 Sacrificing Ratio',
    remedialConcepts: [
      'Subscription Adjustment in Income & Expenditure (16 students)',
      'Sacrificing Ratio vs New Profit Sharing Ratio (11 students)',
      'Statement of Affairs Missing Figures (8 students)'
    ]
  },
  'Computer Science': {
    chapters: [
      ['Functions & Data Abstraction', 'செயற்கூறுகள் மற்றும் தரவு அருவமாக்கம்', 'completed', 'Parameters, Return Types & Abstract Data Types'],
      ['Scoping & Algorithmic Efficiency', 'வரையெல்லை மற்றும் நெறிமுறைத் திறன்', 'completed', 'LEGB Rule & Asymptotic Big-O Notation'],
      ['Python Control Structures & Strings', 'பைத்தான் கட்டுப்பாட்டுக் கட்டமைப்புகள்', 'completed', 'Loops, List Comprehensions & String Slicing'],
      ['Lists, Tuples, Sets & Dictionaries', 'பட்டியல், ட்யூபிள், தொகுப்பு மற்றும் அகராதி', 'completed', 'Set Operations & Dictionary Methods'],
      ['OOP (Classes & Objects)', 'பொருள் நோக்கு நிரலாக்கம்', 'partially_completed', 'Constructors, Destructors & Inheritance'],
      ['Database Concepts & SQL', 'தரவுத்தளக் கருத்துகள் மற்றும் SQL', 'not_started', 'Relational Algebra, DDL, DML & Constraints'],
      ['SQLite & Data Visualization (Pyplot)', 'SQLite மற்றும் தரவு காட்சிப்படுத்தல்', 'not_started', 'Python sqlite3 Cursor & Matplotlib Charts']
    ],
    sampleQuestions: [
      {
        id: 'Q-CSC-01', code: 'TN-CSC-12-01', chapterId: 2, marks: 1, type: 'MCQ', difficulty: 'Easy',
        questionEn: 'Which scope rule does Python follow to resolve variable names?',
        questionTa: 'மாறிகளின் பெயர்களைத் தீர்மானிக்க பைத்தான் பின்பற்றும் வரையெல்லை விதி:',
        options: ['LEGB', 'FIFO', 'LIFO', 'GBEL'],
        answerKey: 'LEGB'
      },
      {
        id: 'Q-CSC-02', code: 'TN-CSC-12-02', chapterId: 4, marks: 2, type: 'Short Answer', difficulty: 'Easy',
        questionEn: 'What will be the output of print(set([1, 3, 6, 9]) | set([3, 9, 10]))?',
        questionTa: 'print(set([1, 3, 6, 9]) | set([3, 9, 10])) என்பதன் வெளியீடு யாது?',
        answerKey: '{1, 3, 6, 9, 10}'
      },
      {
        id: 'Q-CSC-03', code: 'TN-CSC-12-03', chapterId: 3, marks: 3, type: 'Brief Answer', difficulty: 'Medium',
        questionEn: 'Write a Python program to generate squares of numbers from 1 to 5 using list comprehension.',
        questionTa: '1 முதல் 5 வரையிலான எண்களின் வர்க்கங்களை list comprehension மூலம் உருவாக்கும் பைத்தான் நிரலை எழுதுக.',
        answerKey: 'squares = [x**2 for x in range(1, 6)]; print(squares)'
      },
      {
        id: 'Q-CSC-04', code: 'TN-CSC-12-04', chapterId: 5, marks: 5, type: 'Long Answer', difficulty: 'Medium',
        questionEn: '(a) Explain constructors and destructors in Python with a complete class example.\nOR\n(b) Explain Binary Search algorithm with an example trace.',
        questionTa: '(அ) பைத்தானில் ஆக்கி (__init__) மற்றும் அழிப்பி (__del__) ஆகியவற்றை எடுத்துக்காட்டுடன் விளக்குக.\nஅல்லது\n(ஆ) இருமத் தேடல் (Binary Search) நெறிமுறையை எடுத்துக்காட்டுடன் விளக்குக.',
        answerKey: '__init__ initializes attributes; Binary search halves search interval in O(log n).'
      }
    ],
    bottlenecks: '6 LEGB Scoping • 5 Python Recursion Tracing',
    remedialConcepts: [
      'Python LEGB Scope Resolution & Global Keyword (13 students)',
      'Binary Search Mid-Index & Boundary Updates (9 students)',
      'SQLite Parameterized Queries in Python (7 students)'
    ]
  },
  'Computer Applications': {
    chapters: [
      ['Multimedia & Desktop Publishing', 'பல்லூடகம் மற்றும் கணிப்பொறி பதிப்பகம்', 'completed', 'Multimedia Components & File Formats'],
      ['Adobe PageMaker Basics', 'அடோப் பேஜ்மேக்கர்', 'completed', 'Master Pages, Tools Palette & Text Threading'],
      ['Introduction to DBMS & MySQL', 'தரவுத்தள மேலாண்மை அமைப்பு', 'completed', 'ER Model, Primary Key & SQL Queries'],
      ['PHP Fundamentals & Functions', 'PHP அடிப்படைகள் மற்றும் செயற்கூறுகள்', 'completed', 'Variables, Arrays & User-Defined Functions'],
      ['PHP Control Statements & Loops', 'PHP நிபந்தனைக் கூற்றுகள்', 'partially_completed', 'if-else, switch, foreach & Form Handling'],
      ['Computer Networks & Internet', 'கணிப்பொறி வலையமைப்பு', 'not_started', 'OSI Model, TCP/IP & Network Topologies'],
      ['E-Commerce & Payment Security', 'மின்னணு வணிகம் மற்றும் பாதுகாப்பு', 'not_started', 'SSL/TLS, Digital Signatures & E-Wallets']
    ],
    sampleQuestions: [
      {
        id: 'Q-CAP-01', code: 'TN-CAP-12-01', chapterId: 2, marks: 1, type: 'MCQ', difficulty: 'Easy',
        questionEn: 'Which PageMaker tool is used to magnify a portion of a document?',
        questionTa: 'ஆவணத்தின் ஒரு பகுதியைப் பெரிதாக்கிப் பார்க்கப் பயன்படும் PageMaker கருவி:',
        options: ['Zoom tool', 'Hand tool', 'Text tool', 'Line tool'],
        answerKey: 'Zoom tool'
      },
      {
        id: 'Q-CAP-02', code: 'TN-CAP-12-02', chapterId: 4, marks: 2, type: 'Short Answer', difficulty: 'Easy',
        questionEn: 'Define an associative array in PHP with an example.',
        questionTa: 'PHP-இல் தொடர்புறு அணி (Associative Array) என்பதை எடுத்துக்காட்டுடன் வரையறு.',
        answerKey: '$marks = array("Tamil"=>95, "English"=>92);'
      },
      {
        id: 'Q-CAP-03', code: 'TN-CAP-12-03', chapterId: 3, marks: 3, type: 'Brief Answer', difficulty: 'Medium',
        questionEn: 'Write the syntax and usage of mysqli_query() in PHP.',
        questionTa: 'PHP-இல் mysqli_query() செயற்கூறின் கட்டளை அமைப்பையும் பயன்பாட்டையும் எழுதுக.',
        answerKey: 'mysqli_query($conn, "SELECT * FROM students");'
      },
      {
        id: 'Q-CAP-04', code: 'TN-CAP-12-04', chapterId: 5, marks: 5, type: 'Long Answer', difficulty: 'Medium',
        questionEn: '(a) Explain for, while, and foreach loops in PHP with examples.\nOR\n(b) Explain the different types of E-Commerce business models.',
        questionTa: '(அ) PHP-இல் உள்ள for, while மற்றும் foreach மடக்குகளை எடுத்துக்காட்டுடன் விளக்குக.\nஅல்லது\n(ஆ) மின்னணு வணிக மாதிரிகளின் வகைகளை விவரி.',
        answerKey: 'foreach iterates over key-value arrays; B2B, B2C, C2C, C2B.'
      }
    ],
    bottlenecks: '5 PHP Form $_POST Handling • 4 ER Cardinality',
    remedialConcepts: [
      'PHP Associative Arrays & foreach Iteration (12 students)',
      'MySQL JOINs & Primary/Foreign Keys (10 students)',
      'PageMaker Master Pages & Text Linking (6 students)'
    ]
  },
  'Automobile Technology': {
    chapters: [
      ['Automobile Engine Systems & Components', 'தானியங்கி இயந்திர அமைப்புகள்', 'completed', '4-Stroke SI/CI Engines, Piston & Valve Timing'],
      ['Cooling and Lubrication Systems', 'குளிர்விக்கும் மற்றும் உயவு அமைப்புகள்', 'completed', 'Thermostat Valve, Water Pump & Pressure Lubrication'],
      ['Transmission System (Clutch & Gearbox)', 'ஆற்றல் கடத்தும் அமைப்பு', 'completed', 'Single Plate Clutch, Synchromesh Gearbox & Differential'],
      ['Steering and Suspension Systems', 'திசைதிருப்பி மற்றும் தொங்கல் அமைப்பு', 'partially_completed', 'Rack & Pinion, Leaf Spring & Shock Absorber'],
      ['Braking Systems (Hydraulic & ABS)', 'தடை அமைப்புகள்', 'not_started', 'Master Cylinder, Disc Brakes & ABS'],
      ['Automotive Electrical & Electronics', 'தானியங்கி மின் மற்றும் மின்னணு அமைப்புகள்', 'not_started', 'Lead-Acid Battery, Starter Motor & Alternator']
    ],
    sampleQuestions: [
      {
        id: 'Q-AUT-01', code: 'TN-AUT-12-01', chapterId: 1, marks: 1, type: 'MCQ', difficulty: 'Easy',
        questionEn: 'Which component converts reciprocating motion of the piston into rotary motion?',
        questionTa: 'பிஸ்டனின் நேர்கோட்டு இயக்கத்தை சுழல் இயக்கமாக மாற்றும் பாகம்:',
        options: ['Crankshaft', 'Camshaft', 'Flywheel', 'Connecting rod cap'],
        answerKey: 'Crankshaft'
      },
      {
        id: 'Q-AUT-02', code: 'TN-AUT-12-02', chapterId: 2, marks: 2, type: 'Short Answer', difficulty: 'Easy',
        questionEn: 'State two functions of lubricating oil in an IC engine.',
        questionTa: 'உள் எரி இயந்திரத்தில் உயவு எண்ணெயின் இரு பணிகளைக் கூறுக.',
        answerKey: 'Reduces friction between moving parts and carries away engine heat.'
      },
      {
        id: 'Q-AUT-03', code: 'TN-AUT-12-03', chapterId: 3, marks: 3, type: 'Brief Answer', difficulty: 'Medium',
        questionEn: 'Explain the purpose of a differential in the rear axle of an automobile.',
        questionTa: 'தானியங்கி ஊர்தியின் பின் அச்சில் டிஃபரன்ஷியலின் நோக்கத்தை விளக்குக.',
        answerKey: 'Allows outer and inner wheels to rotate at different speeds while cornering.'
      },
      {
        id: 'Q-AUT-04', code: 'TN-AUT-12-04', chapterId: 4, marks: 5, type: 'Long Answer', difficulty: 'Medium',
        questionEn: '(a) Explain the construction and working of a single-plate clutch with a neat sketch.\nOR\n(b) Explain the hydraulic braking system with master cylinder and wheel cylinders.',
        questionTa: '(அ) ஒற்றைத் தட்டு கிளட்ச்சின் அமைப்பு மற்றும் செயல்பாட்டை படத்துடன் விளக்குக.\nஅல்லது\n(ஆ) ஹைட்ராலிக் பிரேக் அமைப்பை மாஸ்டர் சிலிண்டர் மற்றும் வீல் சிலிண்டருடன் விளக்குக.',
        answerKey: 'Friction plate engages flywheel under pressure-plate spring force; Pascal law transmits fluid pressure.'
      }
    ],
    bottlenecks: '5 Synchromesh Gearbox • 4 Hydraulic Brake Bleeding',
    remedialConcepts: [
      '4-Stroke Valve Timing & Firing Order (10 students)',
      'Single-Plate Clutch & Gearbox Torque Ratios (8 students)',
      'Hydraulic Braking Pascal Law Diagnostics (7 students)'
    ]
  }
};

export function buildChaptersForSubject(subject, fallbackMathsChapters = []) {
  if (subject === 'Mathematics' && Array.isArray(fallbackMathsChapters) && fallbackMathsChapters.length) {
    return fallbackMathsChapters;
  }
  const meta = SUBJECT_META[subject] || SUBJECT_META.Physics;
  const spec = SUBJECT_CONTENT[subject] || SUBJECT_CONTENT.Physics;
  return spec.chapters.map(([title, titleTamil, status, topicDesc], idx) => {
    const chId = idx + 1;
    const isComp = status === 'completed';
    const isPartial = status === 'partially_completed';
    return {
      chapterId: chId,
      volume: chId <= Math.ceil(spec.chapters.length / 2) ? 'Vol 1' : 'Vol 2',
      code: `TN-${meta.codePrefix}-C12-${String(chId).padStart(2, '0')}`,
      title,
      titleTamil,
      totalTopics: 2,
      completedTopics: isComp ? 2 : isPartial ? 1 : 0,
      status,
      teachingHours: 12 + (idx % 4) * 2,
      subtopics: [
        {
          id: `${chId}.1`,
          title: `${title} — Core Concepts (${topicDesc})`,
          titleTamil: `${titleTamil} — அடிப்படைக் கோட்பாடுகள்`,
          status: isComp || isPartial ? 'completed' : 'not_started',
          taughtDate: isComp || isPartial ? '2024-08-18' : null,
          weightage: '2 & 3 Marks',
          bookBackCount: 14,
          inExamBank: isComp || isPartial
        },
        {
          id: `${chId}.2`,
          title: `${title} — Board Problems & Derivations`,
          titleTamil: `${titleTamil} — பொதுத்தேர்வு கணக்குகள்`,
          status: isComp ? 'revised' : isPartial ? 'in_progress' : 'not_started',
          taughtDate: isComp ? '2024-09-05' : null,
          weightage: '5 Marks',
          bookBackCount: 18,
          inExamBank: isComp
        }
      ]
    };
  });
}

export function getSubjectQuestions(subject, fallbackMathsQuestions = []) {
  if (subject === 'Mathematics' && Array.isArray(fallbackMathsQuestions) && fallbackMathsQuestions.length) {
    return fallbackMathsQuestions;
  }
  const spec = SUBJECT_CONTENT[subject] || SUBJECT_CONTENT.Physics;
  const chapters = buildChaptersForSubject(subject);
  return spec.sampleQuestions.map((q) => {
    const chap = chapters.find((c) => c.chapterId === q.chapterId) || chapters[0];
    return {
      ...q,
      subject,
      chapterTitle: chap ? chap.title : subject,
      topic: chap ? chap.title : subject,
      source: 'TN Public Exam Archive (2021–2025)',
      historicalExam: 'TN HSC March 2024',
      learningOutcome: `Master ${chap ? chap.title : subject} board-standard concepts`,
      rubric: q.marks === 1
        ? [{ step: `Correct answer: ${q.answerKey}`, marks: 1.0 }]
        : q.marks === 2
          ? [{ step: 'Core definition / formula', marks: 1.0 }, { step: 'Final substitution / statement', marks: 1.0 }]
          : q.marks === 3
            ? [{ step: 'Principle / diagram', marks: 1.0 }, { step: 'Derivation / steps', marks: 1.0 }, { step: 'Result & units', marks: 1.0 }]
            : [{ step: 'Governing law / circuit / diagram', marks: 1.5 }, { step: 'Detailed derivation / analysis', marks: 2.0 }, { step: 'Conclusion / final formula', marks: 1.5 }],
      ocrConfidence: 99.1,
      status: 'Approved',
      tags: ['Board Standard', subject]
    };
  });
}

export function getSubjectDashboardData(subject) {
  const meta = SUBJECT_META[subject] || SUBJECT_META.Physics;
  const spec = SUBJECT_CONTENT[subject] || SUBJECT_CONTENT.Physics;
  const chapters = buildChaptersForSubject(subject);
  const firstChap = chapters[0]?.title || subject;
  const secondChap = chapters[1]?.title || subject;
  const attentionChap = chapters.find((c) => c.status === 'partially_completed')?.title || chapters[2]?.title || subject;

  if (subject === 'Mathematics') {
    return {
      bottlenecks: '5 Matrix Inverses • 4 Vector Triple Prod',
      recs: [
        {
          id: 1,
          type: 'critical',
          badge: 'Critical Diagnostic Alert • Unit Test 2',
          chapter: 'Ch 1: Matrices',
          title: '38% students struggled with Question 17 (Inverse by Adjoint Method)',
          evidence: '18 of 46 students dropped marks specifically on the cofactor matrix transposition calculation (A_ij sign convention in Step 2).',
          plan: 'Generate a targeted 5-question micro-remedial drill (15 min) and schedule a 20-min concept revision in Period 3 tomorrow.'
        },
        {
          id: 2,
          type: 'pacing',
          badge: 'Pacing Risk • Half-Yearly Cutoff',
          chapter: 'Ch 7: Diff Calc',
          title: 'Differential Calculus (Chapter 7) is 2 lectures behind board schedule',
          evidence: 'State Board milestone requires completion of Tangents, Normals & Mean Value Theorems by Friday to maintain alignment with district common tests.',
          plan: 'Auto-adjust weekly homework plan to integrate 6 Tangents & Normals practice problems directly from the March 2023 TN Public Exam bank.'
        }
      ],
      topics: [
        { code: '1.1', title: 'Rank of a Matrix (Row Echelon Form)', ref: 'Vol 1 • Book-back Ex 1.2', mastery: 88, status: 'Mastered', spread: 'Easy 60% • Med 40%', items: '24 Questions', badgeClass: 'badge-secondary', barColor: 'var(--secondary)' },
        { code: '1.2', title: 'Inverse by Adjoint Method & Matrix Inversion', ref: 'Vol 1 • Book-back Ex 1.1 & 1.3', mastery: 54, status: 'Needs Attention', spread: 'Med 40% • Hard 60%', items: '18 Questions', badgeClass: 'badge-error', barColor: 'var(--error)' },
        { code: '1.4', title: "Cramer's Rule for Linear Systems", ref: 'Vol 1 • Book-back Ex 1.4', mastery: 82, status: 'Mastered', spread: 'Easy 30% • Med 70%', items: '16 Questions', badgeClass: 'badge-secondary', barColor: 'var(--secondary)' },
        { code: '2.4', title: "De Moivre's Theorem & Roots of Unity", ref: 'Vol 1 • Book-back Ex 2.8', mastery: 69, status: 'Moderate', spread: 'Med 50% • Hard 50%', items: '20 Questions', badgeClass: 'badge-tertiary', barColor: 'var(--tertiary-container)' },
        { code: '3.3', title: 'Descartes Rule of Signs', ref: 'Vol 1 • Book-back Ex 3.6', mastery: 92, status: 'Mastered', spread: 'Easy 70% • Med 30%', items: '14 Questions', badgeClass: 'badge-secondary', barColor: 'var(--secondary)' }
      ],
      remedialConcepts: [
        'Cofactor Matrix Sign Transposition (18 students)',
        'Rank by Row Echelon Reduction (4 students)',
        'Euler Form to Cartesian Coordinates (7 students)',
        "Vieta's Polynomial Degree n Formulas (3 students)"
      ]
    };
  }

  return {
    bottlenecks: spec.bottlenecks,
    recs: [
      {
        id: 1,
        type: 'critical',
        badge: `Diagnostic Alert • ${subject} Unit Test 2`,
        chapter: `Ch 1: ${firstChap.slice(0, 22)}`,
        title: `32% students need reinforcement on ${firstChap} core derivations & problem steps`,
        evidence: `Recent evaluation scripts in ${subject} show students losing partial step marks on formula substitution and standard units.`,
        plan: `Generate a targeted 5-question ${subject} micro-remedial drill (15 min) with stepwise marking rubrics.`
      },
      {
        id: 2,
        type: 'pacing',
        badge: `Pacing Check • ${meta.defaultMarks}-Mark Board Cycle`,
        chapter: `Ch ${chapters.findIndex((c) => c.title === attentionChap) + 1}: ${attentionChap.slice(0, 20)}`,
        title: `${attentionChap} is scheduled for completion before the Mid-Term cutoff`,
        evidence: `TN SCERT syllabus pacing recommends locking ${secondChap} and completing ${attentionChap} exercises this week.`,
        plan: `Assign 5 past-paper questions (2021–2025) from the ${subject} Question Bank for weekend revision.`
      }
    ],
    topics: chapters.slice(0, 5).map((ch, idx) => {
      const mastery = idx === 2 ? 58 : idx === 3 ? 71 : 86 - idx * 2;
      const status = mastery < 60 ? 'Needs Attention' : mastery < 75 ? 'Moderate' : 'Mastered';
      return {
        code: `${ch.chapterId}.1`,
        title: ch.title,
        ref: `${ch.volume} • ${ch.code}`,
        mastery,
        status,
        spread: idx % 2 === 0 ? 'Easy 50% • Med 50%' : 'Med 40% • Hard 60%',
        items: `${16 + idx * 2} Questions`,
        badgeClass: status === 'Needs Attention' ? 'badge-error' : status === 'Moderate' ? 'badge-tertiary' : 'badge-secondary',
        barColor: status === 'Needs Attention' ? 'var(--error)' : status === 'Moderate' ? 'var(--tertiary-container)' : 'var(--secondary)'
      };
    }),
    remedialConcepts: spec.remedialConcepts
  };
}

export function getSubjectAssessments(subject) {
  const meta = SUBJECT_META[subject] || SUBJECT_META.Physics;
  const chapters = buildChaptersForSubject(subject);
  return [
    { id: `${meta.codePrefix}-UT1`, name: `Unit Test 1 (${chapters[0]?.title || subject})`, marks: 25, duration: '45 mins', date: '2024-08-20', status: 'Completed', avgScore: '79.2%' },
    { id: `${meta.codePrefix}-UT2`, name: `Unit Test 2 (${chapters[1]?.title || subject})`, marks: 25, duration: '45 mins', date: '2024-10-15', status: 'Completed', avgScore: '74.6%' },
    { id: `${meta.codePrefix}-UT3`, name: `Unit Test 3 (${chapters[2]?.title || subject})`, marks: 25, duration: '45 mins', date: '2024-11-20', status: 'Scheduled', avgScore: '-' },
    { id: `${meta.codePrefix}-MID`, name: `Mid-Term ${subject} Exam`, marks: meta.defaultMarks, duration: `${meta.defaultDuration} mins`, date: '2024-12-05', status: 'Draft', avgScore: '-' }
  ];
}

export function getSubjectResources(subject) {
  const meta = SUBJECT_META[subject] || SUBJECT_META.Physics;
  const isVoc = subject === 'Automobile Technology';
  const chLen = (SUBJECT_CONTENT[subject]?.chapters.length) || 8;
  return [
    {
      code: `SCERT-${meta.codePrefix}-12-V1`,
      type: isVoc ? 'Vocational Trade Manual' : 'Official SCERT Textbook',
      title: `TN Class 12 ${subject} — Official Textbook (${subject === 'Tamil' ? 'தமிழ்' : 'English & தமிழ்'})`,
      titleTamil: `வகுப்பு 12 ${meta.tamil} — அரசு பாடநூல் தொகுதி`,
      publisher: 'Tamil Nadu Textbook Corporation (TNSCERT)',
      chaptersCount: chLen,
      totalPages: 248,
      fileSize: '14.2 MB',
      ocrStatus: '100% Indexed & Verified',
      confidence: 99.6,
      badgeColor: '#1e3a8a',
      subject
    },
    {
      code: `DGE-${meta.codePrefix}-2021-2025`,
      type: 'Model Question Paper',
      title: `DGE TN HSC ${subject} 5-Year Public Exam Archive (2021–2025)`,
      titleTamil: `அரசுத் தேர்வுகள் இயக்ககம் — 5 ஆண்டு ${meta.tamil} வினாத்தாள்கள்`,
      publisher: 'Directorate of Government Examinations, Chennai',
      chaptersCount: chLen,
      totalPages: 84,
      fileSize: '6.8 MB',
      ocrStatus: 'Verified Answer Keys Attached',
      confidence: 98.9,
      badgeColor: '#0f766e',
      subject
    },
    {
      code: `DGE-${meta.codePrefix}-KEY-2024`,
      type: 'Official Answer Key',
      title: `March 2024 Public Exam ${subject} Stepwise Marking Scheme`,
      titleTamil: `மார்ச் 2024 பொதுத்தேர்வு ${meta.tamil} மதிப்பீட்டு வழிகாட்டி`,
      publisher: 'TN-DGE Evaluation Board',
      chaptersCount: Math.min(5, chLen),
      totalPages: 32,
      fileSize: '2.9 MB',
      ocrStatus: 'Rubrics Mapped',
      confidence: 99.4,
      badgeColor: '#b45309',
      subject
    }
  ];
}

export function getSubjectVersionDiff(subject) {
  const meta = SUBJECT_META[subject] || SUBJECT_META.Physics;
  const chapters = buildChaptersForSubject(subject);
  const c1 = chapters[0]?.title || `${subject} Unit 1`;
  const c2 = chapters[1]?.title || `${subject} Unit 2`;
  const c4 = chapters[3]?.title || `${subject} Unit 4`;
  return {
    baseEdition: `2023–24 SCERT ${subject}`,
    currentEdition: `2026 SCERT Revised ${subject}`,
    lastAuditedDate: '24 Oct 2025',
    auditedBy: `Curriculum Committee (HOD ${subject})`,
    changes: [
      {
        type: 'added',
        chapter: c1,
        topic: `Updated 2026 competency-based HOTS & book-back illustrations for ${subject}`,
        rationale: `Aligned ${meta.tamil} (${subject}) conceptual questions with DGE 2026 Public Examination blueprint.`
      },
      {
        type: 'modified',
        chapter: c2,
        topic: `Standardized stepwise rubric allocation & key terminology`,
        rationale: 'Ensures uniform evaluation across both English and Tamil medium answer scripts.'
      },
      {
        type: 'removed',
        chapter: c4,
        topic: 'Redundant legacy drill exercises merged into consolidated review set',
        rationale: 'Streamlined instructional hours for smoother mid-term and pre-board pacing.'
      }
    ]
  };
}

export function getSubjectDashboardMetrics(subject) {
  const presets = {
    Tamil: { classAvg: '78.6%', delta: '+6.2%', baseline: '72.4%', topStudent: 'Ananya S.', topScore: '96/100', priorityCount: 7, priorityPct: '15.2% cohort', pendingEval: 9, readiness: '86.4%', remedialCleared: '91.2%' },
    English: { classAvg: '81.2%', delta: '+5.4%', baseline: '75.8%', topStudent: 'Ananya S.', topScore: '97/100', priorityCount: 6, priorityPct: '13.0% cohort', pendingEval: 8, readiness: '88.0%', remedialCleared: '90.5%' },
    Physics: { classAvg: '73.8%', delta: '+4.9%', baseline: '68.9%', topStudent: 'Ananya S.', topScore: '95/100', priorityCount: 10, priorityPct: '21.7% cohort', pendingEval: 11, readiness: '80.4%', remedialCleared: '87.0%' },
    Chemistry: { classAvg: '75.1%', delta: '+5.1%', baseline: '70.0%', topStudent: 'M. Kavitha', topScore: '94/100', priorityCount: 8, priorityPct: '17.4% cohort', pendingEval: 10, readiness: '83.2%', remedialCleared: '88.1%' },
    Mathematics: { classAvg: '74.2%', delta: '+5.8%', baseline: '68.4%', topStudent: 'Ananya S.', topScore: '98/100', priorityCount: 9, priorityPct: '19.5% cohort', pendingEval: 12, readiness: '82.6%', remedialCleared: '88.9%' },
    Commerce: { classAvg: '80.4%', delta: '+4.6%', baseline: '75.8%', topStudent: 'M. Kavitha', topScore: '95/100', priorityCount: 5, priorityPct: '11.9% cohort', pendingEval: 7, readiness: '87.5%', remedialCleared: '92.0%' },
    Accountancy: { classAvg: '76.5%', delta: '+6.0%', baseline: '70.5%', topStudent: 'Ananya S.', topScore: '97/100', priorityCount: 8, priorityPct: '19.0% cohort', pendingEval: 9, readiness: '84.0%', remedialCleared: '89.5%' },
    'Computer Science': { classAvg: '82.7%', delta: '+5.3%', baseline: '77.4%', topStudent: 'Ananya S.', topScore: '99/100', priorityCount: 5, priorityPct: '11.4% cohort', pendingEval: 6, readiness: '90.2%', remedialCleared: '93.8%' },
    'Computer Applications': { classAvg: '79.8%', delta: '+4.8%', baseline: '75.0%', topStudent: 'M. Kavitha', topScore: '96/100', priorityCount: 6, priorityPct: '14.3% cohort', pendingEval: 7, readiness: '86.8%', remedialCleared: '91.0%' },
    'Automobile Technology': { classAvg: '77.9%', delta: '+5.5%', baseline: '72.4%', topStudent: 'K. Vignesh', topScore: '93/100', priorityCount: 6, priorityPct: '15.8% cohort', pendingEval: 5, readiness: '85.1%', remedialCleared: '90.0%' }
  };
  return presets[subject] || presets.Physics;
}

const EVAL_WORKINGS = {
  Tamil: {
    questionTitle: 'வினா 35 (5 மதிப்பெண் நெடுவினா — தமிழர் விருந்தோம்பல் & குடும்ப முறை):',
    workingLines: [
      'முன்னுரை: விருந்தே புதுமை எனத் தொல்காப்பியர் கூறுவது போலத் தமிழர் வாழ்வில் விருந்தோம்பல் முதன்மையான அறமாகும்.',
      'படி 1: அகநானூறு & புறநானூறு காட்டும் இல்லறப் பண்புகளும் தாய்வழிச் சமூகச் சான்றுகளும் எழுதப்பட்டுள்ளன.',
      'படி 2: திருவள்ளுவரின் "மோப்பக் குழையும் அனிச்சம்" குறள் சான்றாகப் பொருத்தமாகக் குறிப்பிடப்பட்டுள்ளது.',
      'படி 3: இன்றைய சமூகத்தில் குடும்ப உறவுகளின் முக்கியத்துவம் சுருக்கமாக முடிக்கப்பட்டுள்ளது (கம்பராமாயணச் சான்று விடுபட்டுள்ளது).'
    ],
    teacherNote: 'திருக்குறள் சான்று சரியாக உள்ளது; கம்பராமாயண உவமை விடுபட்டதால் 4.0/5 வழங்கப்பட்டது.'
  },
  English: {
    questionTitle: 'Q. 42 (5-Mark Paragraph — Two Gentlemen of Verona):',
    workingLines: [
      'Introduction: A.J. Cronin portrays Nicola and Jacopo as true gentlemen through their quiet dignity and devotion.',
      'Point 1: The boys sold strawberries, polished shoes, and guided tourists across Verona tirelessly.',
      'Point 2: They spent nothing on themselves and saved every penny for their sister Lucia’s hospital treatment at Poleta.',
      'Conclusion: Textual quote from Nurse Lucia segment omitted; grammatical accuracy and coherence strong.'
    ],
    teacherNote: 'Clear narrative structure and accurate vocabulary; minor textual detail missing.'
  },
  Physics: {
    questionTitle: 'Q. 35 (5-Mark Derivation — Axial Magnetic Field of Circular Coil):',
    workingLines: [
      'Diagram: Circular loop of radius R carrying current I, point P at distance x along axis.',
      'Step 1: dB = (mu_0 / 4pi) * (I dl sin 90) / r^2 where r^2 = R^2 + x^2.',
      'Step 2: Vertical dB cos(phi) components cancel; horizontal dB sin(phi) components integrate around 2pi R.',
      'Step 3: B = (mu_0 I R^2) / [2 (R^2 + x^2)^(3/2)]. Vector direction arrow missing on diagram.'
    ],
    teacherNote: 'Integration and final expression accurate; awarded partial credit deduction for missing vector arrow.'
  },
  Chemistry: {
    questionTitle: 'Q. 36 (5-Mark — Integrated Rate Law for First-Order Reaction):',
    workingLines: [
      'Step 1: Rate = -d[A]/dt = k[A] => d[A]/[A] = -k dt.',
      'Step 2: Integrating between t=0 ([A]_0) and t ([A]), ln([A]_0/[A]) = kt.',
      'Step 3: Converting to base-10 log: k = (2.303 / t) * log10([A]_0 / [A]).',
      'Step 4: Half-life t_1/2 = 0.693 / k derived; units of k (s^-1) omitted in final box.'
    ],
    teacherNote: 'Clean logarithmic conversion; reminded student to specify first-order rate constant units.'
  },
  Commerce: {
    questionTitle: 'Q. 41 (5-Mark — Henry Fayol’s Principles of Management):',
    workingLines: [
      'Point 1: Division of Work — specialization increases output quality.',
      'Point 2: Authority and Responsibility — parity prevents misuse.',
      'Point 3: Unity of Command & Unity of Direction clearly differentiated.',
      'Point 4: Scalar Chain explained; Gang Plank diagram omitted.'
    ],
    teacherNote: 'All 5 principles explained accurately; half mark deducted for missing Gang Plank sketch.'
  },
  Accountancy: {
    questionTitle: 'Q. 43 (5-Mark — Revaluation Account on Partner Admission):',
    workingLines: [
      'Credit: Land & Building appreciated by Rs. 25,000.',
      'Debit: Provision for doubtful debts created Rs. 3,000; Plant depreciated Rs. 7,000.',
      'Net Revaluation Profit = Rs. 15,000 transferred to Old Partners A & B in 3:2 ratio (9,000 & 6,000).',
      'Closing Balance Sheet goodwill adjustment entry partially incomplete.'
    ],
    teacherNote: 'Revaluation profit split 3:2 verified accurately.'
  },
  'Computer Science': {
    questionTitle: 'Q. 34 (5-Mark — Python Class Constructor & Binary Search):',
    workingLines: [
      'def __init__(self, name, marks): self.name = name; self.marks = marks',
      'def __del__(self): print("Object cleaned") — destructor syntax correct.',
      'Binary search mid = (low + high) // 2 and target comparison steps traced cleanly.',
      'Time complexity O(log n) stated; worst-case trace example left brief.'
    ],
    teacherNote: 'Syntax and indentation valid; concise trace verified.'
  },
  'Computer Applications': {
    questionTitle: 'Q. 35 (5-Mark — PHP Loops & Associative Array Iteration):',
    workingLines: [
      'for ($i=1; $i<=5; $i++) and while loop syntax correctly written.',
      'foreach ($marks as $key => $val) correctly iterates over associative array.',
      'Semicolon missed after echo statement on line 6; HTML form $_POST note included.'
    ],
    teacherNote: 'Logic is solid; minor PHP semicolon syntax note flagged.'
  },
  'Automobile Technology': {
    questionTitle: 'Q. 34 (5-Mark — Single-Plate Clutch Construction & Working):',
    workingLines: [
      'Components listed: Flywheel, Clutch Plate with friction lining, Pressure Plate, Coil Springs, Release Bearing.',
      'Engaged state: Springs press friction plate against flywheel transmitting torque to clutch shaft.',
      'Disengaged state: Pedal depresses release fork pulling pressure plate back.',
      'Clutch lining material note brief; labelled sketch clear.'
    ],
    teacherNote: 'Clear mechanical explanation and labelled diagram.'
  }
};

export function getSubjectEvaluationSample(subject, baseSample) {
  const meta = SUBJECT_META[subject] || SUBJECT_META.Physics;
  if (subject === 'Mathematics' && baseSample) {
    return {
      ...baseSample,
      subject: 'Mathematics',
      questionTitle: 'Q. 17 (Compulsory 5-Mark):',
      workingLines: [
        'Given matrix A = [[-8, 1, 4], [4, 4, 7], [1, -8, 4]].',
        'Step 1: |A| = -8(16 - (-56)) - 1(16 - 7) + 4(-32 - 4) = -729 != 0.',
        'Step 2: A^T = [[-8, 4, 1], [1, 4, -8], [4, 7, 4]].',
        'Step 3: A * A^T = [[81, 0, 0], [0, 81, 0], [0, 0, 81]] = 81 I_3.',
        'Step 4: A * (1/81 A^T) = I. So A^-1 = 1/81 A^T. (Concluded here).'
      ],
      teacherNote: 'Given partial credit for intermediate transpose matrix.'
    };
  }
  const spec = EVAL_WORKINGS[subject] || EVAL_WORKINGS.Physics;
  const chapters = buildChaptersForSubject(subject);
  const qSample = getSubjectQuestions(subject).find((q) => q.marks === 5) || getSubjectQuestions(subject)[0];
  return {
    evaluationId: `EVAL-2026-${meta.codePrefix}-014`,
    subject,
    studentId: 'STD-12A-14',
    studentName: 'K. Vignesh',
    rollNo: '12114',
    testName: `Unit Test 2 — ${subject} (${chapters[0]?.title || subject})`,
    questionCode: `TN-${meta.codePrefix}-12-04`,
    questionTitle: spec.questionTitle,
    questionTextEn: qSample?.questionEn || `${subject} 5-mark board evaluation`,
    workingLines: spec.workingLines,
    teacherNote: spec.teacherNote,
    maxMarks: 5.0,
    aiSuggestedMarks: 4.0,
    teacherApprovedMarks: 4.0,
    status: 'Pending Review',
    confidenceScore: 95.4,
    confidenceTier: 'High',
    stepwiseBreakdown: [
      { stepNo: 1, description: `Core concept & introduction (${chapters[0]?.title || subject})`, maxMarks: 1.5, aiMarks: 1.5, verified: true },
      { stepNo: 2, description: 'Primary analysis / literary or technical citation', maxMarks: 1.5, aiMarks: 1.5, verified: true },
      { stepNo: 3, description: 'Structured presentation & intermediate steps', maxMarks: 1.0, aiMarks: 1.0, verified: true },
      { stepNo: 4, description: 'Final concluding detail / units / annotation', maxMarks: 1.0, aiMarks: 0.0, verified: false, note: 'Minor concluding detail omitted in student script.' }
    ]
  };
}

export function getSubjectStudentDna(subject, student) {
  if (subject === 'Mathematics') {
    return student;
  }
  const chapters = buildChaptersForSubject(subject);
  const concepts = getSubjectDashboardData(subject).remedialConcepts || [];
  const baseDna = student.learningDna || {};
  const isTop = student.overallPercentage >= 90;
  const isMid = student.overallPercentage >= 75 && student.overallPercentage < 90;

  const chTitles = chapters.slice(0, 4).map((c) => c.title);
  const strengths = isTop
    ? chTitles.slice(0, 3)
    : isMid
      ? [chTitles[0] || `${subject} Core`, chTitles[2] || `${subject} Applications`]
      : [chTitles[0] || `${subject} Fundamentals`];

  const learningGaps = isTop
    ? []
    : isMid
      ? [
          {
            concept: concepts[1] || `${chTitles[1] || subject} Precision`,
            severity: 'Minor',
            frequency: '1 test',
            evidence: `Occasional step omission observed in ${subject} Unit Test 2.`
          }
        ]
      : [
          {
            concept: concepts[0] || `${chTitles[1] || subject} Core Concept`,
            severity: 'Critical',
            frequency: '3 out of 4 tests',
            evidence: `Loses marks on structured ${subject} steps and board-key phrasing in Unit Test scripts.`
          },
          {
            concept: concepts[1] || `${chTitles[2] || subject} Application`,
            severity: 'Moderate',
            frequency: '2 tests',
            evidence: `Needs guided drill practice for ${subject} 3-mark and 5-mark items.`
          }
        ];

  return {
    ...student,
    learningDna: {
      ...baseDna,
      strengths,
      learningGaps,
      recommendedAction: isTop
        ? `Assign ${subject} HOTS & Public Exam distinction enrichment problems.`
        : `Generate targeted 15-min ${subject} remedial drill on ${concepts[0] || chTitles[1] || subject}.`
    }
  };
}

export function getSubjectRemedialDrill(subject, conceptTarget, studentName = 'K. Vignesh') {
  const meta = SUBJECT_META[subject] || SUBJECT_META.Physics;
  const templates = {
    Tamil: {
      formula: 'புணர்ச்சி & இலக்கண விதி: நிலைமொழி ஈறு + வருமொழி முதல்',
      explanationEn: 'Split compound Tamil words into Nilaimozhi and Varumozhi before applying Uyireeru / Meyyeeru Sandhi rules, and quote the exact Nannool rule.',
      explanationTa: 'சொற்களை நிலைமொழி + வருமொழி எனப் பிரித்து, உயிரீறு / மெய்யீறு புணர்ச்சி விதியையும் நன்னூல் சான்றையும் தெளிவாகக் குறிப்பிடுக.',
      questions: [
        { id: 'Q-REM-TAM-1', textEn: "Split and explain the Sandhi rule for 'தமிழமுது'.", textTa: "'தமிழமுது' என்ற சொல்லைப் பிரித்துப் புணர்ச்சி விதி தருக.", marks: 2, answer: "தமிழ் + அமுது ('உடல்மேல் உயிர்வந்து ஒன்றுவது இயல்பே' — ழ் + அ = ழ)" },
        { id: 'Q-REM-TAM-2', textEn: "Identify grammatical category and split morphemes for 'செம்பரிதி' and 'நடந்த'.", textTa: "'செம்பரிதி', 'நடந்த' ஆகிய சொற்களுக்கு இலக்கணக் குறிப்பு தருக.", marks: 3, answer: 'செம்பரிதி — பண்புத்தொகை; நடந்த — பெயரெச்சம்.' }
      ]
    },
    English: {
      formula: 'Voice & Conditionals: Object -> Subject + Aux + V3 + by Agent',
      explanationEn: 'Identify the main verb tense first, align the auxiliary verb with the new subject number, and preserve time markers during transformation.',
      explanationTa: 'முதலில் வினைச்சொல்லின் காலத்தைக் கண்டறிந்து, புதிய எழுவாய்க்கு ஏற்ப துணை வினைச்சொல்லைப் பொருத்தி மாற்றுக.',
      questions: [
        { id: 'Q-REM-ENG-1', textEn: "Change into Passive Voice: 'The teacher praised the diligent student.'", textTa: "செயப்பாட்டு வினையாக மாற்றுக: 'The teacher praised the diligent student.'", marks: 2, answer: 'The diligent student was praised by the teacher.' },
        { id: 'Q-REM-ENG-2', textEn: "Begin with 'Had': 'If he had studied regularly, he would have scored a centum.'", textTa: "'Had' எனத் தொடங்கி வாக்கியத்தை மாற்றுக.", marks: 3, answer: 'Had he studied regularly, he would have scored a centum.' }
      ]
    },
    Physics: {
      formula: 'Gauss Law: Phi_E = Integral(E . dA) = Q_enclosed / epsilon_0',
      explanationEn: 'Choose a symmetric closed Gaussian surface (spherical, cylindrical, or planar) and express Q_enclosed using linear/surface/volume charge density.',
      explanationTa: 'மின்னூட்ட சமச்சீருக்கு ஏற்ப காசியன் பரப்பை வரைந்து, உள்ளடக்கிய மின்னூட்டத்தை அடர்த்தியின் அடிப்படையில் எழுதித் தொகையிடவும்.',
      questions: [
        { id: 'Q-REM-PHY-1', textEn: 'Calculate electric flux through a closed cube enclosing a dipole of +-2 uC.', textTa: '+-2 uC மின் இருமுனையை உள்ளடக்கிய கனசதுரத்தின் வழியே செல்லும் மின்பாயம் காண்க.', marks: 2, answer: 'Net enclosed charge Q_enc = 0, hence Flux = 0.' },
        { id: 'Q-REM-PHY-2', textEn: 'Apply Kirchhoff loop rule to a Wheatstone bridge and obtain balance condition.', textTa: 'வீட்ஸ்டோன் சமனச் சுற்றில் கிர்க்காஃப் விதியைப் பயன்படுத்தி சமநிலை நிபந்தனையைப் பெறுக.', marks: 3, answer: 'P / Q = R / S' }
      ]
    },
    Chemistry: {
      formula: 'First-Order Rate Constant: k = (2.303 / t) * log([A]_0 / [A])',
      explanationEn: 'Arrange ligands alphabetically before the metal name with Roman oxidation state, and verify time units (s^-1 / min^-1) in rate law problems.',
      explanationTa: 'IUPAC பெயரிடலில் ஈனிகளை அகரவரிசைப்படுத்தி உலோக ஆக்சிஜனேற்ற நிலையை ரோமன் எண்களில் எழுதுக.',
      questions: [
        { id: 'Q-REM-CHE-1', textEn: 'Write the IUPAC name of [Co(NH3)5Cl]Cl2.', textTa: '[Co(NH3)5Cl]Cl2 சேர்மத்தின் IUPAC பெயர் எழுதுக.', marks: 2, answer: 'Pentaamminechloridocobalt(III) chloride' },
        { id: 'Q-REM-CHE-2', textEn: 'A first-order reaction is 75% complete in 60 min. Find half-life t_1/2.', textTa: 'முதல் வகை வினை 60 நிமிடத்தில் 75% நிறைவடைந்தால் அரைவாழ்வுக் காலம் காண்க.', marks: 3, answer: 'Two half-lives = 60 min => t_1/2 = 30 min.' }
      ]
    },
    Mathematics: {
      formula: 'A_ij = (-1)^(i+j) * M_ij',
      explanationEn: 'Apply the sign checkerboard matrix [[+, -, +], [-, +, -], [+, -, +]] before transposing the cofactor matrix to obtain adj(A).',
      explanationTa: '3x3 அணியின் இணைக்காரணி அணியைக் காணும்போது குறி அணி [[+, -, +], [-, +, -], [+, -, +]]-ஐ கவனத்தில் கொள்ள வேண்டும்.',
      questions: [
        { id: 'Q-REM-MAT-1', textEn: 'For matrix A = [[1, 2], [3, 4]], find the cofactor of element a_12.', textTa: 'A = [[1, 2], [3, 4]] என்ற அணியில் a_12 உறுப்பின் இணைக்காரணியைக் காண்க.', marks: 1, answer: 'A_12 = (-1)^(1+2) * (3) = -3' },
        { id: 'Q-REM-MAT-2', textEn: 'Evaluate the cofactor matrix and adj(A) for A = [[2, 1, 3], [0, 4, -1], [1, 2, 0]].', textTa: 'A = [[2, 1, 3], [0, 4, -1], [1, 2, 0]] அணியின் சேர்ப்பு அணி காண்க.', marks: 3, answer: 'adj(A) = [[2, 6, -13], [-1, -3, 2], [-4, -3, 8]]' }
      ]
    }
  };
  const fallbackQs = getSubjectQuestions(subject).slice(0, 2).map((q, i) => ({
    id: `Q-REM-${meta.codePrefix}-${i + 1}`,
    textEn: q.questionEn,
    textTa: q.questionTa,
    marks: q.marks,
    answer: q.answerKey
  }));
  const chosen = templates[subject] || {
    formula: `${subject} Core Concept Rule & Stepwise Rubric`,
    explanationEn: `Review the governing ${subject} principles, definitions, and standard board presentation steps before attempting the practice items below.`,
    explanationTa: `${meta.tamil} பாடத்தின் அடிப்படைக் கோட்பாடுகள் மற்றும் மதிப்பீட்டுப் படிகளைச் சரிபார்த்துப் பயிற்சி வினாக்களுக்கு விடையளிக்கவும்.`,
    questions: fallbackQs
  };
  return {
    drillId: `DRILL-2026-${meta.codePrefix}-04`,
    subject,
    concept: conceptTarget,
    studentTarget: `${studentName} & 4 others`,
    targetTime: '15 Minutes',
    workedExample: {
      title: `Concept Clarification (${subject}): ${conceptTarget}`,
      formula: chosen.formula,
      explanationEn: chosen.explanationEn,
      explanationTa: chosen.explanationTa
    },
    practiceQuestions: chosen.questions
  };
}

export function buildSubjectMockPaper(subject, payload, customFormat = null) {
  const meta = SUBJECT_META[subject] || SUBJECT_META.Physics;
  const questions = getSubjectQuestions(subject);
  const pinnedList = Array.isArray(payload.pinnedQuestions) ? payload.pinnedQuestions : [];
  const mcqs = [...pinnedList.filter((q) => q.marks === 1), ...questions.filter((q) => q.marks === 1)];
  const shorts = [...pinnedList.filter((q) => q.marks === 2), ...questions.filter((q) => q.marks === 2)];
  const briefs = [...pinnedList.filter((q) => q.marks === 3), ...questions.filter((q) => q.marks === 3)];
  const longs = [...pinnedList.filter((q) => q.marks === 5), ...questions.filter((q) => q.marks === 5)];

  const pick = (pool, fallbackPool, idx, marks, qNo, extra = {}) => {
    const src = pool.length ? pool[idx % pool.length] : (fallbackPool[idx % fallbackPool.length] || questions[0]);
    return {
      id: `${src.id}-${qNo}`,
      no: qNo,
      number: qNo,
      marks,
      textEn: src.questionEn,
      textTa: src.questionTa,
      type: src.type || (marks === 1 ? 'MCQ' : marks === 2 ? 'Short' : marks === 3 ? 'Brief' : 'Either-or'),
      question_type: marks === 1 ? 'MCQ' : marks === 2 ? 'Short' : marks === 3 ? 'Brief' : 'Either-or',
      options: src.options || [],
      chapter: src.chapterTitle || subject,
      difficulty: src.difficulty || 'Medium',
      source: 'past-paper:2024',
      answer: src.answerKey || 'Verified stepwise answer',
      markingScheme: src.rubric || [{ step: 'Standard DGE rubric step', marks }],
      ...extra
    };
  };

  let partsSpec;
  let totalMarks = Number(payload.totalMarks) || meta.defaultMarks;
  let durationMinutes = Number(payload.durationMinutes) || meta.defaultDuration;
  let formatUsed = { source: 'board_default', filename: null, formatId: null };
  let customHeader = null;

  if (customFormat && Array.isArray(customFormat.parts) && customFormat.parts.length) {
    partsSpec = customFormat.parts;
    totalMarks = Number(customFormat.totalMarks) || partsSpec.reduce((a, p) => a + p.answer_count * p.marks_per_question, 0);
    durationMinutes = Number(customFormat.durationMinutes) || durationMinutes;
    customHeader = customFormat.customHeader || null;
    formatUsed = {
      source: 'uploaded',
      formatId: customFormat.formatId,
      filename: customFormat.filename,
      targetRole: customFormat.targetRole
    };
  } else {
    // Build proportional mock sections summing to exact totalMarks
    const m1 = Math.max(2, Math.round(totalMarks * 0.2));
    const m2Ans = Math.max(1, Math.round((totalMarks * 0.16) / 2));
    const m3Ans = Math.max(1, Math.round((totalMarks * 0.24) / 3));
    const rem = totalMarks - (m1 + m2Ans * 2 + m3Ans * 3);
    const m5Ans = Math.max(1, Math.round(rem / 5));
    const adjM1 = m1 + (totalMarks - (m1 + m2Ans * 2 + m3Ans * 3 + m5Ans * 5));

    partsSpec = [
      { name: 'Part I', nameTamil: 'பகுதி I', marks_per_question: 1, total_questions: adjM1, answer_count: adjM1, section_marks: adjM1, instructions_en: 'Answer ALL questions. Choose the most appropriate answer.', question_type: 'MCQ' },
      { name: 'Part II', nameTamil: 'பகுதி II', marks_per_question: 2, total_questions: m2Ans + 1, answer_count: m2Ans, section_marks: m2Ans * 2, instructions_en: `Answer any ${m2Ans} questions.`, question_type: 'Short', has_compulsory: true, compulsory_question_index: m2Ans },
      { name: 'Part III', nameTamil: 'பகுதி III', marks_per_question: 3, total_questions: m3Ans + 1, answer_count: m3Ans, section_marks: m3Ans * 3, instructions_en: `Answer any ${m3Ans} questions.`, question_type: 'Brief', has_compulsory: true, compulsory_question_index: m3Ans },
      { name: 'Part IV', nameTamil: 'பகுதி IV', marks_per_question: 5, total_questions: m5Ans, answer_count: m5Ans, section_marks: m5Ans * 5, instructions_en: 'Answer ALL questions, choosing either (a) or (b).', question_type: 'Either-or', is_either_or: true }
    ];
  }

  let qNo = 1;
  const sections = partsSpec.map((part) => {
    const m = part.marks_per_question;
    const count = part.total_questions;
    const pool = m === 1 ? mcqs : m === 2 ? shorts : m === 3 ? briefs : longs;
    const qs = [];
    for (let i = 0; i < count; i += 1) {
      const isComp = Boolean(part.has_compulsory && i === (part.compulsory_question_index ?? count - 1));
      const isEither = Boolean(part.is_either_or);
      qs.push(pick(pool, questions, i, m, qNo, { isCompulsory: isComp, isEitherOr: isEither }));
      qNo += 1;
    }
    return {
      name: part.name,
      nameTamil: part.nameTamil || '',
      instructions: part.instructions_en || part.instructions || '',
      totalMarks: part.section_marks ?? part.answer_count * m,
      questionType: `${part.question_type || 'Short'} (${m} Mark${m > 1 ? 's' : ''})`,
      questions: qs
    };
  });

  return {
    paperId: `TN-HSC-${meta.codePrefix}-${Date.now().toString().slice(-4)}`,
    title: payload.title || `Class 12 Examination — ${subject}`,
    customHeader,
    formatUsed,
    academicYear: '2026',
    subject: `${subject} (வகுப்பு 12 ${meta.tamil})`,
    subjectRaw: subject,
    totalMarks,
    durationMinutes,
    language: payload.language || 'bilingual',
    lockEnforced: payload.taughtTopicsOnly !== false,
    sections,
    coverage_report: {
      percentage_per_year: { '2021': 20, '2022': 20, '2023': 20, '2024': 20, '2025': 20 },
      book_back_percentage: payload.bookBackRatio || 60,
      marks_per_difficulty: { Easy: Math.round(totalMarks * 0.3), Medium: Math.round(totalMarks * 0.5), Hard: Math.round(totalMarks * 0.2) },
      rule1_compliant: true,
      year_cap_compliant: true
    },
    ai_status: 'fallback'
  };
}
