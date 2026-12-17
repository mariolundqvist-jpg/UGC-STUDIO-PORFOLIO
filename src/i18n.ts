export type Lang = "sv" | "en" | "no" | "da";

export const LANGS: { code: Lang; label: string }[] = [
  { code: "sv", label: "SV" },
  { code: "en", label: "EN" },
  { code: "no", label: "NO" },
  { code: "da", label: "DA" },
];

export type PlanId = "base" | "growth" | "scale";

type Dict = {
  navAria: string;
  navHow: string;
  navCoach: string;
  navAudience: string;
  navPricing: string;
  navFaq: string;
  navCta: string;
  navPortfolio: string;
  heroEyebrow: string;
  heroTitleBefore: string;
  heroTitleEm: string;
  heroTitleAfter: string;
  heroLead: string;
  ctaBrand: string;
  ctaCreator: string;
  metaMatchTitle: string;
  metaMatchText: string;
  metaContractTitle: string;
  metaContractText: string;
  metaReachTitle: string;
  metaReachText: string;
  stageLive: string;
  stageBriefTitle: string;
  stageBriefText: string;
  stageCreator1Role: string;
  stageCreator2Role: string;
  stageCreator3Role: string;
  stageContractPill: string;
  stageContractTitle: string;
  stageDeliverables: string;
  stageUsage: string;
  stageMarket: string;
  stageCoach: string;
  stageIncluded: string;
  stripText: string;
  problemEyebrow: string;
  problemTitle: string;
  problemLead: string;
  problem1Title: string;
  problem1Text: string;
  problem2Title: string;
  problem2Text: string;
  problem3Title: string;
  problem3Text: string;
  howEyebrow: string;
  howTitle: string;
  howLead: string;
  step1Title: string;
  step1Text: string;
  step2Title: string;
  step2Text: string;
  step3Title: string;
  step3Text: string;
  coachEyebrow: string;
  coachTitle: string;
  coachLead: string;
  coachStat1Title: string;
  coachStat1Text: string;
  coachStat2Title: string;
  coachStat2Text: string;
  coachStat3Title: string;
  coachStat3Text: string;
  audienceEyebrow: string;
  audienceTitle: string;
  brandTitle: string;
  brandLead: string;
  brandBullets: string[];
  creatorTitle: string;
  creatorLead: string;
  creatorBullets: string[];
  pricingEyebrow: string;
  pricingTitle: string;
  pricingLead: string;
  billingMonthly: string;
  billingYearly: string;
  perMonth: string;
  perYear: string;
  saveLabel: string;
  popular: string;
  planCta: string;
  enterpriseTitle: string;
  enterpriseText: string;
  enterpriseCta: string;
  eduTitle: string;
  eduText: string;
  plans: {
    id: PlanId;
    name: string;
    blurb: string;
    features: string[];
  }[];
  joinEyebrow: string;
  joinTitle: string;
  joinLead: string;
  roleAria: string;
  roleBrand: string;
  roleCreator: string;
  successTitle: string;
  successTextBrand: string;
  successTextCreator: string;
  labelName: string;
  labelEmail: string;
  labelCompanyBrand: string;
  labelCompanyCreator: string;
  labelMarket: string;
  labelMessageBrand: string;
  labelMessageCreator: string;
  phName: string;
  phEmail: string;
  phCompanyBrand: string;
  phCompanyCreator: string;
  phMessageBrand: string;
  phMessageCreator: string;
  submit: string;
  submitting: string;
  formError: string;
  formNote: string;
  faqEyebrow: string;
  faqTitle: string;
  faqs: { q: string; a: string }[];
  footerTag: string;
  footerCopy: string;
  markets: string[];
};

const sv: Dict = {
  navAria: "Huvudnavigation",
  navHow: "Hur det funkar",
  navCoach: "Coachen",
  navAudience: "För dig",
  navPricing: "Priser",
  navFaq: "FAQ",
  navCta: "Anslut dig",
  navPortfolio: "Creator-studio",
  heroEyebrow: "Nordens UGC-kontraktstudio",
  heroTitleBefore: "Brands som vill synas. ",
  heroTitleEm: "Creators",
  heroTitleAfter: " som levererar.",
  heroLead:
    "UGC Studio matchar nordiska företagare med rätt creators — och coachar dig till kontrakt, content och världsomspännande synlighet. Mindre DM-kaos. Mer resultat.",
  ctaBrand: "Jag är ett brand",
  ctaCreator: "Jag är creator",
  metaMatchTitle: "Coach-match",
  metaMatchText: "Rätt fit, inte flest följare",
  metaContractTitle: "UGC-kontrakt",
  metaContractText: "Scope, rights & payout klart",
  metaReachTitle: "Norden → world",
  metaReachText: "Lokal trust, global räckvidd",
  stageLive: "Live matchning",
  stageBriefTitle: "Skincare launch · SE/NO",
  stageBriefText: "Brief: 8 UGC-reels · paid usage 90 dagar · coachad shortlist",
  stageCreator1Role: "Stockholm · Beauty UGC",
  stageCreator2Role: "Oslo · Product demos",
  stageCreator3Role: "Köpenhamn · Hook-first",
  stageContractPill: "Kontrakt draft",
  stageContractTitle: "Klart innan inspelning",
  stageDeliverables: "Leverabler",
  stageUsage: "Usage",
  stageMarket: "Marknad",
  stageCoach: "Coach review",
  stageIncluded: "Included",
  stripText: "Byggt för nordiska D2C, SaaS och tjänsteföretag",
  problemEyebrow: "Problemet",
  problemTitle: "Creator-marknadsföring ska inte kännas som ett biarbete.",
  problemLead:
    "Brands jagar replies i DMs. Creators drunknar i otydliga briefs. Resultatet: långsam start, svaga kontrakt och content som aldrig skalar.",
  problem1Title: "Kalla DMs",
  problem1Text:
    "Timmar på outreach, få svar, och ingen garanti att stilen passar produkten.",
  problem2Title: "Otydliga avtal",
  problem2Text:
    "Usage rights, revisioner och payouts hamnar i mailtrådar — tills något går snett.",
  problem3Title: "Ingen coaching",
  problem3Text:
    "Plattformar ger volym. Du ger riktning: hooks, brief och creator-fit som faktiskt konverterar.",
  howEyebrow: "Hur det funkar",
  howTitle: "Från brief till UGC-kontrakt — i tre steg.",
  howLead:
    "Samma tydliga flöde som SideShift/Viral, med en coach i mitten som kvalificerar matchningen.",
  step1Title: "Publicera brief",
  step1Text:
    "Brand beskriver produkt, mål, budget och leverabler. Vi hjälper dig skärpa briefen innan den går live.",
  step2Title: "Coachad matchning",
  step2Text:
    "Creators ansöker med portfolio. Du shortlistar — eller låter coachen rekommendera top fit för kampanjen.",
  step3Title: "Kontrakt & leverans",
  step3Text:
    "Scope, rights och payout i ett avtal. Content review, feedback och godkännande innan utbetalning.",
  coachEyebrow: "Content coach i centrum",
  coachTitle: "Inte bara marketplace — en studio med mänsklig edge.",
  coachLead:
    "Du är content coach och creator-strateg. Brands får rätt creators till sitt brand. Creators får briefs och feedback som höjer nivån.",
  coachStat1Title: "Brief → fit",
  coachStat1Text: "Coaching på stil, hook och målgrupp",
  coachStat2Title: "Vetted talent",
  coachStat2Text: "Nordiska creators redo för UGC-kontrakt",
  coachStat3Title: "World-wide ready",
  coachStat3Text: "Ads-rights & format för global synlighet",
  audienceEyebrow: "Två sidor, ett ekosystem",
  audienceTitle: "För brands som vill växa. För creators som vill tjäna.",
  brandTitle: "För brands & företagare",
  brandLead:
    "Skala med UGC utan att bygga ett helt influencer-team in-house — välj paket efter hur många creators och projekt ni behöver.",
  brandBullets: [
    "Posta brief och få ansökningar",
    "Coachad shortlist mot ditt brand",
    "Kontrakt med usage rights för ads",
    "Hjälp att synas i Norden och globalt",
  ],
  creatorTitle: "För creators",
  creatorLead:
    "Bygg portfolio, länka dina sociala kanaler där materialet redan finns och ansök till kampanjer — utan cold pitching.",
  creatorBullets: [
    "Portfolio med bio och sociala länkar",
    "Länka TikTok, Instagram, YouTube m.fl.",
    "Tydliga briefs och fair kontrakt",
    "Feedback som höjer din hit-rate",
  ],
  pricingEyebrow: "Priser för brands",
  pricingTitle: "Välj hur många creators och projekt ni vill köra.",
  pricingLead:
    "Månads- eller årspris. Behöver ni mer än Scale? Hör av er så tar vi fram en offert.",
  billingMonthly: "Månad",
  billingYearly: "År",
  perMonth: "/ mån",
  perYear: "/ år",
  saveLabel: "Spara ~2 mån",
  popular: "Mest vald",
  planCta: "Välj paket",
  enterpriseTitle: "Behöver ni mer?",
  enterpriseText:
    "Fler creators eller projekt än Scale? Connecta med oss — vi ger en offert utifrån era mål och setup.",
  enterpriseCta: "Be om offert",
  eduTitle: "UGC Studio Education",
  eduText:
    "Utbildning via Telegram för 9,98 kr/mån. Vid köp får du en personlig inbjudningslänk kopplad till dig.",
  plans: [
    {
      id: "base",
      name: "Base",
      blurb: "Kom igång med ett fokuserat UGC-projekt.",
      features: [
        "Max 5 creators",
        "1 projekt",
        "Brief + kontraktflöde",
        "Coachad onboarding",
      ],
    },
    {
      id: "growth",
      name: "Growth",
      blurb: "Skala till fler creators och parallella projekt.",
      features: [
        "Max 15 creators",
        "Max 2 projekt",
        "Prioriterad matchning",
        "Usage rights för ads",
      ],
    },
    {
      id: "scale",
      name: "Scale",
      blurb: "Högre volym varje månad — för team som kör hårt.",
      features: [
        "Max 50 creators / månad",
        "Max 3 projekt",
        "Prioriterad coach-support",
        "Global synlighet-setup",
      ],
    },
  ],
  joinEyebrow: "Founding cohort",
  joinTitle: "Anslut ditt brand — eller din creator-profil.",
  joinLead:
    "Tidiga brands får prioriterad matchning. Creators i first wave syns för nordiska företagare som aktivt söker UGC.",
  roleAria: "Välj roll",
  roleBrand: "Brand",
  roleCreator: "Creator",
  successTitle: "Tack — du är med i kön.",
  successTextBrand:
    "Vi hör av oss med next step för brands. Spara gärna sidan och bjud in en kollega i Norden.",
  successTextCreator:
    "Vi hör av oss med next step för creators. Spara gärna sidan och bjud in en kollega i Norden.",
  labelName: "Namn",
  labelEmail: "E-post",
  labelCompanyBrand: "Företag",
  labelCompanyCreator: "Creator-handle / bolag",
  labelMarket: "Marknad",
  labelMessageBrand: "Vad vill ni skapa / vilken synlighet söker ni?",
  labelMessageCreator: "Vilken typ av UGC gör du bäst?",
  phName: "Ditt namn",
  phEmail: "namn@foretag.se",
  phCompanyBrand: "Mitt bolag AB",
  phCompanyCreator: "@dithandle",
  phMessageBrand: "T.ex. 10 UGC-ads för produktlansering i SE + UK",
  phMessageCreator: "T.ex. talking-head demos, unboxing, lifestyle hooks",
  submit: "Skicka intresseanmälan",
  submitting: "Skickar…",
  formError: "Kunde inte spara just nu. Försök igen om en stund.",
  formNote: "Early access · ingen kreditkort · vi svarar personligen. Sparat i vår databas.",
  faqEyebrow: "FAQ",
  faqTitle: "Vanliga frågor",
  faqs: [
    {
      q: "Vad skiljer Base, Growth och Scale?",
      a: "Base: max 5 creators och 1 projekt. Growth: max 15 creators och 2 projekt. Scale: max 3 projekt och upp till 50 creators per månad. Behöver ni mer — be om offert.",
    },
    {
      q: "Är detta en kopia av SideShift eller Viral.app?",
      a: "Nej. Inspirationen är deras tydliga flöde, men UGC Studio är coach-ledd och Norden-first.",
    },
    {
      q: "Kan creators bygga portfolio här?",
      a: "Ja. Creators skapar profil, skriver om sig själva och länkar TikTok, Instagram, YouTube och webb där deras material finns.",
    },
    {
      q: "Vad är Telegram-utbildningen?",
      a: "UGC Studio Education kostar 9,98 kr/mån. Efter köp skickas en unik inbjudningslänk kopplad till dig — inte en delad länk.",
    },
  ],
  footerTag: "Nordiska brands × vetted creators × coachade UGC-kontrakt.",
  footerCopy: "UGC Studio · founding waitlist",
  markets: [
    "Sverige",
    "Norge",
    "Danmark",
    "Finland",
    "Island",
    "Övriga Europa",
    "Globalt",
  ],
};

const en: Dict = {
  ...sv,
  navAria: "Main navigation",
  navHow: "How it works",
  navCoach: "The coach",
  navAudience: "For you",
  navPricing: "Pricing",
  navFaq: "FAQ",
  navCta: "Join",
  navPortfolio: "Creator studio",
  heroEyebrow: "The Nordic UGC contract studio",
  heroTitleBefore: "Brands that want reach. ",
  heroTitleEm: "Creators",
  heroTitleAfter: " who deliver.",
  heroLead:
    "UGC Studio matches Nordic businesses with the right creators — and coaches you to contracts, content and worldwide visibility. Less DM chaos. More results.",
  ctaBrand: "I'm a brand",
  ctaCreator: "I'm a creator",
  metaMatchTitle: "Coach match",
  metaMatchText: "Right fit, not most followers",
  metaContractTitle: "UGC contracts",
  metaContractText: "Scope, rights & payout cleared",
  metaReachTitle: "Nordics → world",
  metaReachText: "Local trust, global reach",
  stageLive: "Live matching",
  stageBriefTitle: "Skincare launch · SE/NO",
  stageBriefText: "Brief: 8 UGC reels · paid usage 90 days · coached shortlist",
  stageCreator1Role: "Stockholm · Beauty UGC",
  stageCreator2Role: "Oslo · Product demos",
  stageCreator3Role: "Copenhagen · Hook-first",
  stageContractPill: "Contract draft",
  stageContractTitle: "Locked before filming",
  stageDeliverables: "Deliverables",
  stageUsage: "Usage",
  stageMarket: "Market",
  stageCoach: "Coach review",
  stageIncluded: "Included",
  stripText: "Built for Nordic D2C, SaaS and service brands",
  problemEyebrow: "The problem",
  problemTitle: "Creator marketing shouldn't feel like a side job.",
  problemLead:
    "Brands chase replies in DMs. Creators drown in unclear briefs. Result: slow starts, weak contracts and content that never scales.",
  problem1Title: "Cold DMs",
  problem1Text:
    "Hours of outreach, few replies, and no guarantee the style fits the product.",
  problem2Title: "Fuzzy agreements",
  problem2Text:
    "Usage rights, revisions and payouts end up in email threads — until something breaks.",
  problem3Title: "No coaching",
  problem3Text:
    "Platforms give volume. You get direction: hooks, briefs and creator fit that converts.",
  howEyebrow: "How it works",
  howTitle: "From brief to UGC contract — in three steps.",
  howLead:
    "The same clear flow as SideShift/Viral, with a coach in the middle who qualifies the match.",
  step1Title: "Publish a brief",
  step1Text:
    "Describe product, goals, budget and deliverables. We help sharpen the brief before it goes live.",
  step2Title: "Coached matching",
  step2Text:
    "Creators apply with portfolios. You shortlist — or let the coach recommend the top fit.",
  step3Title: "Contract & delivery",
  step3Text:
    "Scope, rights and payout in one agreement. Content review and approval before payout.",
  coachEyebrow: "Content coach at the center",
  coachTitle: "Not just a marketplace — a studio with a human edge.",
  coachLead:
    "Brands get the right creators. Creators get briefs and feedback that raise the bar.",
  coachStat1Title: "Brief → fit",
  coachStat1Text: "Coaching on style, hooks and audience",
  coachStat2Title: "Vetted talent",
  coachStat2Text: "Nordic creators ready for UGC contracts",
  coachStat3Title: "World-wide ready",
  coachStat3Text: "Ad rights & formats for global visibility",
  audienceEyebrow: "Two sides, one ecosystem",
  audienceTitle: "For brands that want growth. For creators that want paid work.",
  brandTitle: "For brands & founders",
  brandLead:
    "Scale with UGC without building a full influencer team — pick a plan by creators and projects.",
  brandBullets: [
    "Post a brief and get applications",
    "Coached shortlist for your brand",
    "Contracts with ad usage rights",
    "Help getting seen in the Nordics and globally",
  ],
  creatorTitle: "For creators",
  creatorLead:
    "Build a portfolio, link the social channels where your work already lives, and apply to campaigns — no cold pitching.",
  creatorBullets: [
    "Portfolio with bio and social links",
    "Link TikTok, Instagram, YouTube and more",
    "Clear briefs and fair contracts",
    "Feedback that lifts your hit rate",
  ],
  pricingEyebrow: "Pricing for brands",
  pricingTitle: "Choose how many creators and projects you want to run.",
  pricingLead:
    "Monthly or yearly. Need more than Scale? Contact us for a custom quote.",
  billingMonthly: "Monthly",
  billingYearly: "Yearly",
  perMonth: "/ mo",
  perYear: "/ yr",
  saveLabel: "Save ~2 mo",
  popular: "Most popular",
  planCta: "Choose plan",
  enterpriseTitle: "Need more?",
  enterpriseText:
    "More creators or projects than Scale? Connect with us — we'll quote based on your goals and setup.",
  enterpriseCta: "Request a quote",
  eduTitle: "UGC Studio Education",
  eduText:
    "Telegram training for 9.98 SEK/month. After purchase you get a personal invite link tied to you.",
  plans: [
    {
      id: "base",
      name: "Base",
      blurb: "Start with one focused UGC project.",
      features: [
        "Up to 5 creators",
        "1 project",
        "Brief + contract flow",
        "Coached onboarding",
      ],
    },
    {
      id: "growth",
      name: "Growth",
      blurb: "Scale to more creators and parallel projects.",
      features: [
        "Up to 15 creators",
        "Up to 2 projects",
        "Priority matching",
        "Ad usage rights",
      ],
    },
    {
      id: "scale",
      name: "Scale",
      blurb: "Higher monthly volume for teams shipping hard.",
      features: [
        "Up to 50 creators / month",
        "Up to 3 projects",
        "Priority coach support",
        "Global visibility setup",
      ],
    },
  ],
  joinEyebrow: "Founding cohort",
  joinTitle: "Join as a brand — or as a creator.",
  joinLead:
    "Early brands get priority matching. First-wave creators get visibility with Nordic founders actively hiring UGC.",
  roleAria: "Choose role",
  roleBrand: "Brand",
  roleCreator: "Creator",
  successTitle: "Thanks — you're on the list.",
  successTextBrand:
    "We'll follow up with next steps for brands. Save the page and invite a Nordic colleague.",
  successTextCreator:
    "We'll follow up with next steps for creators. Save the page and invite a Nordic colleague.",
  labelName: "Name",
  labelEmail: "Email",
  labelCompanyBrand: "Company",
  labelCompanyCreator: "Creator handle / company",
  labelMarket: "Market",
  labelMessageBrand: "What do you want to create / which visibility do you need?",
  labelMessageCreator: "What UGC do you do best?",
  phName: "Your name",
  phEmail: "name@company.com",
  phCompanyBrand: "My company Ltd",
  phCompanyCreator: "@yourhandle",
  phMessageBrand: "e.g. 10 UGC ads for a product launch in SE + UK",
  phMessageCreator: "e.g. talking-head demos, unboxing, lifestyle hooks",
  submit: "Send interest",
  submitting: "Sending…",
  formError: "Could not save right now. Please try again shortly.",
  formNote: "Early access · no credit card · we reply personally. Saved to our database.",
  faqEyebrow: "FAQ",
  faqTitle: "Common questions",
  faqs: [
    {
      q: "What's the difference between Base, Growth and Scale?",
      a: "Base: up to 5 creators and 1 project. Growth: up to 15 creators and 2 projects. Scale: up to 3 projects and 50 creators per month. Need more — request a quote.",
    },
    {
      q: "Is this a copy of SideShift or Viral.app?",
      a: "No. We take inspiration from their clear flow, but UGC Studio is coach-led and Nordics-first.",
    },
    {
      q: "Can creators build a portfolio here?",
      a: "Yes. Creators create a profile, write about themselves, and link TikTok, Instagram, YouTube and their site where their work lives.",
    },
    {
      q: "What is the Telegram education?",
      a: "UGC Studio Education is 9.98 SEK/month. After purchase you get a unique invite link tied to you — not a shared link.",
    },
  ],
  footerTag: "Nordic brands × vetted creators × coached UGC contracts.",
  footerCopy: "UGC Studio · founding waitlist",
  markets: [
    "Sweden",
    "Norway",
    "Denmark",
    "Finland",
    "Iceland",
    "Rest of Europe",
    "Global",
  ],
};

const no: Dict = {
  ...en,
  navAria: "Hovednavigasjon",
  navHow: "Slik fungerer det",
  navCoach: "Coachen",
  navAudience: "For deg",
  navPricing: "Priser",
  navFaq: "FAQ",
  navCta: "Bli med",
  navPortfolio: "Creator-studio",
  heroEyebrow: "Nordens UGC-kontraktstudio",
  heroTitleBefore: "Merkevarer som vil synes. ",
  heroTitleEm: "Creators",
  heroTitleAfter: " som leverer.",
  heroLead:
    "UGC Studio matcher nordiske bedrifter med riktige creators — og coacher deg til kontrakter, innhold og synlighet verden over.",
  ctaBrand: "Jeg er et brand",
  ctaCreator: "Jeg er creator",
  metaMatchTitle: "Coach-match",
  metaMatchText: "Riktig fit, ikke flest følgere",
  metaContractTitle: "UGC-kontrakt",
  metaContractText: "Scope, rights & utbetaling klart",
  metaReachTitle: "Norden → world",
  metaReachText: "Lokal tillit, global rekkevidde",
  stageLive: "Live matching",
  stageBriefText: "Brief: 8 UGC-reels · betalt usage 90 dager · coachet shortlist",
  stageCreator3Role: "København · Hook-first",
  stageContractPill: "Kontraktsutkast",
  stageContractTitle: "Klart før filming",
  stageDeliverables: "Leveranser",
  stageMarket: "Marked",
  stripText: "Bygget for nordiske D2C, SaaS og tjenesteselskaper",
  problemEyebrow: "Problemet",
  problemTitle: "Creator-markedsføring skal ikke føles som en bi-jobb.",
  problemLead:
    "Brands jager svar i DMer. Creators drukner i uklare briefs. Resultatet: treg start, svake kontrakter og innhold som aldri skalerer.",
  problem1Title: "Kalde DMer",
  problem1Text:
    "Timer med outreach, få svar, og ingen garanti for at stilen passer produktet.",
  problem2Title: "Uklare avtaler",
  problem2Text:
    "Usage rights, revisjoner og utbetalinger havner i e-poster — til noe går galt.",
  problem3Title: "Ingen coaching",
  problem3Text:
    "Plattformer gir volum. Du gir retning: hooks, brief og creator-fit som konverterer.",
  howEyebrow: "Slik fungerer det",
  howTitle: "Fra brief til UGC-kontrakt — i tre steg.",
  howLead:
    "Samme tydelige flyt som SideShift/Viral, med en coach i midten som kvalifiserer matchen.",
  step1Title: "Publiser brief",
  step1Text:
    "Beskriv produkt, mål, budsjett og leveranser. Vi hjelper deg skjerpe briefen før den går live.",
  step2Title: "Coachet matching",
  step2Text:
    "Creators søker med portfolio. Du lager shortlist — eller lar coachen anbefale top fit.",
  step3Title: "Kontrakt & leveranse",
  step3Text:
    "Scope, rights og utbetaling i én avtale. Content review før utbetaling.",
  coachEyebrow: "Content coach i sentrum",
  coachTitle: "Ikke bare marketplace — et studio med menneskelig edge.",
  coachLead:
    "Brands får riktige creators. Creators får briefs og feedback som hever nivået.",
  coachStat1Text: "Coaching på stil, hook og målgruppe",
  coachStat2Text: "Nordiske creators klare for UGC-kontrakter",
  coachStat3Text: "Ads-rights & format for global synlighet",
  audienceEyebrow: "To sider, ett økosystem",
  audienceTitle: "For brands som vil vokse. For creators som vil tjene.",
  brandTitle: "For brands & gründere",
  brandLead:
    "Skaler med UGC uten et helt influencer-team — velg pakke etter creators og prosjekter.",
  brandBullets: [
    "Publiser brief og få søknader",
    "Coachet shortlist for merkevaren din",
    "Kontrakter med usage rights for ads",
    "Hjelp til å synes i Norden og globalt",
  ],
  creatorTitle: "For creators",
  creatorLead:
    "Bygg portfolio, lenk sosiale kanaler der materialet ditt allerede ligger, og søk på kampanjer.",
  creatorBullets: [
    "Portfolio med bio og sosiale lenker",
    "Lenk TikTok, Instagram, YouTube m.m.",
    "Tydelige briefs og fair kontrakter",
    "Feedback som hever hit-raten",
  ],
  pricingEyebrow: "Priser for brands",
  pricingTitle: "Velg hvor mange creators og prosjekter dere vil kjøre.",
  pricingLead:
    "Måneds- eller årspris. Trenger dere mer enn Scale? Ta kontakt for tilbud.",
  billingMonthly: "Måned",
  billingYearly: "År",
  perMonth: "/ mnd",
  perYear: "/ år",
  saveLabel: "Spar ~2 mnd",
  popular: "Mest valgt",
  planCta: "Velg pakke",
  enterpriseTitle: "Trenger dere mer?",
  enterpriseText:
    "Flere creators eller prosjekter enn Scale? Connect med oss — vi gir tilbud ut fra målene deres.",
  enterpriseCta: "Be om tilbud",
  eduTitle: "UGC Studio Education",
  eduText:
    "Opplæring via Telegram for 9,98 SEK/mnd. Ved kjøp får du en personlig invitasjonslenke knyttet til deg.",
  plans: [
    {
      id: "base",
      name: "Base",
      blurb: "Kom i gang med ett fokusert UGC-prosjekt.",
      features: [
        "Maks 5 creators",
        "1 prosjekt",
        "Brief + kontraktflyt",
        "Coachet onboarding",
      ],
    },
    {
      id: "growth",
      name: "Growth",
      blurb: "Skaler til flere creators og parallelle prosjekter.",
      features: [
        "Maks 15 creators",
        "Maks 2 prosjekter",
        "Prioritert matching",
        "Usage rights for ads",
      ],
    },
    {
      id: "scale",
      name: "Scale",
      blurb: "Høyere volum hver måned — for team som kjører hardt.",
      features: [
        "Maks 50 creators / måned",
        "Maks 3 prosjekter",
        "Prioritert coach-støtte",
        "Global synlighet-setup",
      ],
    },
  ],
  joinEyebrow: "Founding cohort",
  joinTitle: "Bli med som brand — eller som creator.",
  joinLead:
    "Tidlige brands får prioritert matching. Creators i first wave synes for nordiske bedrifter som aktivt søker UGC.",
  roleAria: "Velg rolle",
  successTitle: "Takk — du er på listen.",
  successTextBrand:
    "Vi tar kontakt med neste steg for brands. Lagre siden og inviter en kollega i Norden.",
  successTextCreator:
    "Vi tar kontakt med neste steg for creators. Lagre siden og inviter en kollega i Norden.",
  labelName: "Navn",
  labelEmail: "E-post",
  labelCompanyBrand: "Selskap",
  labelCompanyCreator: "Creator-handle / selskap",
  labelMarket: "Marked",
  labelMessageBrand: "Hva vil dere lage / hvilken synlighet trenger dere?",
  labelMessageCreator: "Hvilken type UGC gjør du best?",
  phName: "Ditt navn",
  phEmail: "navn@selskap.no",
  phCompanyBrand: "Mitt selskap AS",
  phCompanyCreator: "@dithandle",
  phMessageBrand: "F.eks. 10 UGC-ads for produktlansering i NO + UK",
  phMessageCreator: "F.eks. talking-head demos, unboxing, lifestyle hooks",
  submit: "Send interesse",
  submitting: "Sender…",
  formError: "Kunne ikke lagre akkurat nå. Prøv igjen snart.",
  formNote: "Early access · ingen kredittkort · vi svarer personlig. Lagret i databasen vår.",
  faqTitle: "Vanlige spørsmål",
  faqs: [
    {
      q: "Hva skiller Base, Growth og Scale?",
      a: "Base: maks 5 creators og 1 prosjekt. Growth: maks 15 creators og 2 prosjekter. Scale: maks 3 prosjekter og opptil 50 creators per måned. Trenger dere mer — be om tilbud.",
    },
    {
      q: "Er dette en kopi av SideShift eller Viral.app?",
      a: "Nei. Vi tar inspirasjon fra den tydelige flyten, men UGC Studio er coach-ledet og Norden-first.",
    },
    {
      q: "Kan creators bygge portfolio her?",
      a: "Ja. Creators lager profil, skriver om seg selv og lenker TikTok, Instagram, YouTube og nettsted der materialet ligger.",
    },
    {
      q: "Hva er Telegram-opplæringen?",
      a: "UGC Studio Education koster 9,98 SEK/mnd. Etter kjøp sendes en unik invitasjonslenke knyttet til deg.",
    },
  ],
  footerTag: "Nordiske brands × vetted creators × coachede UGC-kontrakter.",
  markets: [
    "Sverige",
    "Norge",
    "Danmark",
    "Finland",
    "Island",
    "Øvrige Europa",
    "Globalt",
  ],
};

const da: Dict = {
  ...en,
  navAria: "Hovednavigation",
  navHow: "Sådan virker det",
  navCoach: "Coachen",
  navAudience: "Til dig",
  navPricing: "Priser",
  navFaq: "FAQ",
  navCta: "Tilmeld dig",
  navPortfolio: "Creator-studio",
  heroEyebrow: "Nordens UGC-kontraktstudio",
  heroTitleBefore: "Brands der vil synes. ",
  heroTitleEm: "Creators",
  heroTitleAfter: " der leverer.",
  heroLead:
    "UGC Studio matcher nordiske virksomheder med de rigtige creators — og coacher dig til kontrakter, content og synlighed worldwide.",
  ctaBrand: "Jeg er et brand",
  ctaCreator: "Jeg er creator",
  metaMatchTitle: "Coach-match",
  metaMatchText: "Rigtig fit, ikke flest følgere",
  metaContractTitle: "UGC-kontrakt",
  metaContractText: "Scope, rights & udbetaling klart",
  metaReachTitle: "Norden → world",
  metaReachText: "Lokal tillid, global rækkevidde",
  stageLive: "Live matching",
  stageBriefText: "Brief: 8 UGC-reels · betalt usage 90 dage · coachet shortlist",
  stageCreator3Role: "København · Hook-first",
  stageContractPill: "Kontraktudkast",
  stageContractTitle: "Klar inden optagelse",
  stageDeliverables: "Leverancer",
  stageMarket: "Marked",
  stripText: "Bygget til nordiske D2C, SaaS og servicevirksomheder",
  problemEyebrow: "Problemet",
  problemTitle: "Creator-marketing skal ikke føles som et bijob.",
  problemLead:
    "Brands jagter svar i DMs. Creators drukner i uklare briefs. Resultatet: langsom start, svage kontrakter og content der aldrig skalerer.",
  problem1Title: "Kolde DMs",
  problem1Text:
    "Timer på outreach, få svar, og ingen garanti for at stilen passer produktet.",
  problem2Title: "Uklare aftaler",
  problem2Text:
    "Usage rights, revisioner og udbetalinger ender i mailtråde — indtil noget går galt.",
  problem3Title: "Ingen coaching",
  problem3Text:
    "Platforme giver volume. Du giver retning: hooks, brief og creator-fit der konverterer.",
  howEyebrow: "Sådan virker det",
  howTitle: "Fra brief til UGC-kontrakt — i tre trin.",
  howLead:
    "Samme klare flow som SideShift/Viral, med en coach i midten der kvalificerer matchen.",
  step1Title: "Publicér brief",
  step1Text:
    "Beskriv produkt, mål, budget og leverancer. Vi hjælper dig skærpe briefen inden den går live.",
  step2Title: "Coachet matching",
  step2Text:
    "Creators ansøger med portfolio. Du shortlister — eller lader coachen anbefale top fit.",
  step3Title: "Kontrakt & levering",
  step3Text:
    "Scope, rights og udbetaling i én aftale. Content review før udbetaling.",
  coachEyebrow: "Content coach i centrum",
  coachTitle: "Ikke bare marketplace — et studio med menneskelig edge.",
  coachLead:
    "Brands får de rigtige creators. Creators får briefs og feedback der løfter niveauet.",
  coachStat1Text: "Coaching på stil, hook og målgruppe",
  coachStat2Text: "Nordiske creators klar til UGC-kontrakter",
  coachStat3Text: "Ads-rights & format til global synlighed",
  audienceEyebrow: "To sider, ét økosystem",
  audienceTitle: "Til brands der vil vokse. Til creators der vil tjene.",
  brandTitle: "Til brands & virksomheder",
  brandLead:
    "Skaler med UGC uden et helt influencer-team — vælg pakke efter creators og projekter.",
  brandBullets: [
    "Publicér brief og få ansøgninger",
    "Coachet shortlist til dit brand",
    "Kontrakter med usage rights til ads",
    "Hjælp til at synes i Norden og globalt",
  ],
  creatorTitle: "Til creators",
  creatorLead:
    "Byg portfolio, link sociale kanaler hvor dit materiale allerede ligger, og ansøg til kampagner.",
  creatorBullets: [
    "Portfolio med bio og sociale links",
    "Link TikTok, Instagram, YouTube m.fl.",
    "Klare briefs og fair kontrakter",
    "Feedback der løfter din hit-rate",
  ],
  pricingEyebrow: "Priser til brands",
  pricingTitle: "Vælg hvor mange creators og projekter I vil køre.",
  pricingLead:
    "Måneds- eller årspris. Har I brug for mere end Scale? Kontakt os for tilbud.",
  billingMonthly: "Måned",
  billingYearly: "År",
  perMonth: "/ md",
  perYear: "/ år",
  saveLabel: "Spar ~2 md",
  popular: "Mest valgt",
  planCta: "Vælg pakke",
  enterpriseTitle: "Har I brug for mere?",
  enterpriseText:
    "Flere creators eller projekter end Scale? Connect med os — vi laver et tilbud ud fra jeres mål.",
  enterpriseCta: "Bed om tilbud",
  eduTitle: "UGC Studio Education",
  eduText:
    "Uddannelse via Telegram for 9,98 SEK/md. Ved køb får du et personligt invitationslink knyttet til dig.",
  plans: [
    {
      id: "base",
      name: "Base",
      blurb: "Kom i gang med ét fokuseret UGC-projekt.",
      features: [
        "Maks 5 creators",
        "1 projekt",
        "Brief + kontraktflow",
        "Coachet onboarding",
      ],
    },
    {
      id: "growth",
      name: "Growth",
      blurb: "Skalér til flere creators og parallelle projekter.",
      features: [
        "Maks 15 creators",
        "Maks 2 projekter",
        "Prioriteret matching",
        "Usage rights til ads",
      ],
    },
    {
      id: "scale",
      name: "Scale",
      blurb: "Højere volume hver måned — til teams der kører hårdt.",
      features: [
        "Maks 50 creators / måned",
        "Maks 3 projekter",
        "Prioriteret coach-support",
        "Global synlighed-setup",
      ],
    },
  ],
  joinEyebrow: "Founding cohort",
  joinTitle: "Tilmeld dit brand — eller din creator-profil.",
  joinLead:
    "Tidlige brands får prioriteret matching. Creators i first wave synes for nordiske virksomheder der aktivt søger UGC.",
  roleAria: "Vælg rolle",
  successTitle: "Tak — du er på listen.",
  successTextBrand:
    "Vi vender tilbage med næste skridt for brands. Gem siden og invitér en kollega i Norden.",
  successTextCreator:
    "Vi vender tilbage med næste skridt for creators. Gem siden og invitér en kollega i Norden.",
  labelName: "Navn",
  labelEmail: "E-mail",
  labelCompanyBrand: "Virksomhed",
  labelCompanyCreator: "Creator-handle / virksomhed",
  labelMarket: "Marked",
  labelMessageBrand: "Hvad vil I skabe / hvilken synlighed søger I?",
  labelMessageCreator: "Hvilken type UGC laver du bedst?",
  phName: "Dit navn",
  phEmail: "navn@virksomhed.dk",
  phCompanyBrand: "Mit selskab ApS",
  phCompanyCreator: "@dithandle",
  phMessageBrand: "Fx 10 UGC-ads til produktlancering i DK + UK",
  phMessageCreator: "Fx talking-head demos, unboxing, lifestyle hooks",
  submit: "Send interesse",
  submitting: "Sender…",
  formError: "Kunne ikke gemme lige nu. Prøv igen snart.",
  formNote: "Early access · intet kreditkort · vi svarer personligt. Gemt i vores database.",
  faqTitle: "Ofte stillede spørgsmål",
  faqs: [
    {
      q: "Hvad adskiller Base, Growth og Scale?",
      a: "Base: maks 5 creators og 1 projekt. Growth: maks 15 creators og 2 projekter. Scale: maks 3 projekter og op til 50 creators pr. måned. Brug for mere — bed om tilbud.",
    },
    {
      q: "Er dette en kopi af SideShift eller Viral.app?",
      a: "Nej. Vi tager inspiration fra det klare flow, men UGC Studio er coach-ledet og Norden-first.",
    },
    {
      q: "Kan creators bygge portfolio her?",
      a: "Ja. Creators opretter profil, skriver om sig selv og linker TikTok, Instagram, YouTube og website, hvor materialet ligger.",
    },
    {
      q: "Hvad er Telegram-uddannelsen?",
      a: "UGC Studio Education koster 9,98 SEK/md. Efter køb sendes et unikt invitationslink knyttet til dig.",
    },
  ],
  footerTag: "Nordiske brands × vetted creators × coachede UGC-kontrakter.",
  markets: [
    "Sverige",
    "Norge",
    "Danmark",
    "Finland",
    "Island",
    "Øvrige Europa",
    "Globalt",
  ],
};

export const dictionaries: Record<Lang, Dict> = { sv, en, no, da };

export const PLAN_PRICES = {
  base: { monthly: 99, yearly: 999 },
  growth: { monthly: 399, yearly: 3999 },
  scale: { monthly: 799, yearly: 7499 },
} as const;

export function detectLang(): Lang {
  const saved = localStorage.getItem("ugc-studio-lang");
  if (saved === "sv" || saved === "en" || saved === "no" || saved === "da") {
    return saved;
  }
  const nav = navigator.language.toLowerCase();
  if (nav.startsWith("sv")) return "sv";
  if (nav.startsWith("nb") || nav.startsWith("nn") || nav.startsWith("no")) return "no";
  if (nav.startsWith("da")) return "da";
  if (nav.startsWith("en")) return "en";
  return "sv";
}
