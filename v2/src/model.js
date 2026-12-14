import { donationDefaults, giftCardDefaults, formDefaults, globals, groups } from "./fields.js";

export const id = () => crypto.randomUUID();
export const media = (i, ext = "jpeg") => "/media/" + i + "." + ext;
export const labels = {
  hero: "מסך פתיחה",
  donation: "תרומה",
  fundraiser: "אזור תרומות",
  giftCard: "כרטיס תרומה",
  donationCard: "כרטיס תרומה",
  card: "כרטיס",
  places: "מצגת יעדים",
  features: "מצגת תוכן",
  carousel: "קרוסלת תמונות",
  panels: "אקורדיון תמונות",
  profiles: "פרופילים",
  posts: "רשימת כתבות",
  points: "נקודות ותמונה",
  chapters: "פרקים בגלילה",
  milestones: "ציר זמן",
  statement: "טקסט ותמונות",
  wide: "מדיה רחבה",
  article: "גוף כתבה",
  signup: "טופס ותמונה",
  spotlight: "תוכן על תמונה",
  mission: "חזון ומטרות",
  commitment: "תוכן משולב",
  ecosystem: "סיפור וגלריה",
  intro: "מבוא",
  split: "תמונה וטקסט",
  slides: "שקפים בגלילה",
  gallery: "גלריה",
  links: "רשימה אינטראקטיבית",
  grid: "עמודות",
  heading: "כותרת",
  text: "טקסט",
  image: "תמונה",
  video: "וידאו",
  button: "כפתור",
  marquee: "טקסט נע",
  divider: "קו מפריד",
  space: "מרווח",
  form: "טופס יצירת קשר",
  accordion: "אקורדיון",
  quote: "ציטוט",
  label: "תווית",
  item: "פריט",
  slide: "שקף",
  icon: "אייקון",
  iconBox: "קופסת אייקון",
  imageBox: "קופסת תמונה",
  iconList: "רשימת אייקונים",
  counter: "מונה מספרים",
  progress: "פס התקדמות",
  testimonial: "המלצה",
  tabs: "לשוניות",
  social: "רשתות חברתיות",
  alert: "הודעה מודגשת",
  rating: "דירוג כוכבים",
};
export const fonts = [
  "Plinko Fs",
  "Heebo Variable",
  "Assistant Variable",
  "Rubik Variable",
  "Frank Ruhl Libre",
  "Arial",
  "Georgia",
];
const homeText = "סיוע נפשי ראשוני לישראלים בחו״ל";
// The star rating used to keep its star count in "scale", which is also the
// general size key (Advanced > Transform), so a rating of 5 stars rendered at 5%.
// Saved content is moved to "outOf" when the editor loads it (15.12.2026).
export function migrate(site) {
  for (const p of site?.pages || [])
    for (const s of p.sections || [])
      for (const w of s.widgets || [])
        if (w.type === "rating" && w.outOf === undefined && w.scale !== undefined) {
          w.outOf = w.scale;
          delete w.scale;
        }
  return site;
}
export const widget = (type, opts = {}) => ({
  id: id(),
  type,
  ...({
    heading: { text: "כותרת חדשה" },
    label: { text: "כותרת משנה" },
    text: { text: "כאן אפשר לכתוב טקסט חדש ולערוך אותו בכל עת." },
    image: { src: media(14), alt: "" },
    video: { src: media(11, "mp4"), autoplay: false },
    button: { text: "למידע נוסף", href: "#join" },
    marquee: {
      text: "מקום להיות בו • להיפגש • לדבר • להמשיך מכאן",
      duration: 26,
    },
    space: { height: 70 },
    donation: donationDefaults,
    donationCard: { ...giftCardDefaults, badges: [] },
    card: {
      title: "כותרת חדשה",
      text: "תיאור הפריט",
      src: media(14),
      alt: "",
      sub: "",
      href: "",
      mobileSrc: "",
      detail: "",
      cta: "",
      points: "",
    },
    form: {
      ...formDefaults,
      text: "הצטרפו אלינו",
      topics: "פעילות במרחבים,הרצאות וסדנאות,התנדבות,תמיכה בעמותה",
      button: "שליחת פרטים",
    },
    quote: {
      text: "״ברגע שנחתתי בהודו, כל מה שהדחקתי מהמילואים התפוצץ לי בפנים. מזל שהייתם שם.״",
    },
    accordion: { title: "שאלה נפוצה", text: "כאן תופיע התשובה" },
    item: { title: "פריט חדש", href: "#join", src: media(23) },
    slide: {
      title: "שקף חדש",
      text: "תיאור השקף",
      src: media(16),
      href: "/what-we-do",
    },
    icon: { icon: "Heart", view: "default", href: "" },
    iconBox: {
      icon: "HandHeart",
      title: "כותרת חדשה",
      text: "תיאור קצר",
      href: "",
      iconPos: "top",
    },
    imageBox: {
      src: media(14),
      alt: "",
      title: "כותרת חדשה",
      text: "תיאור קצר",
      href: "",
      iconPos: "top",
    },
    iconList: {
      icon: "Check",
      items: [
        { text: "פריט ראשון", href: "", icon: "" },
        { text: "פריט שני", href: "", icon: "" },
        { text: "פריט שלישי", href: "", icon: "" },
      ],
    },
    counter: {
      start: 0,
      end: 100,
      prefix: "",
      suffix: "+",
      title: "כותרת המונה",
      duration: 2000,
    },
    progress: { title: "כותרת", percent: 70, showPercent: true, inner: "" },
    testimonial: {
      text: "כאן יופיע נוסח ההמלצה",
      name: "שם מלא",
      role: "תפקיד",
      src: "",
      layout: "center",
    },
    tabs: {
      items: [
        { title: "לשונית ראשונה", text: "תוכן הלשונית הראשונה" },
        { title: "לשונית שנייה", text: "תוכן הלשונית השנייה" },
      ],
    },
    social: { shape: "circle", items: [] },
    alert: {
      tone: "info",
      title: "כותרת ההודעה",
      text: "תוכן ההודעה",
      dismiss: false,
    },
    rating: { value: 5, outOf: 5, title: "" },
  }[type] || {}),
  ...opts,
});
const w = (type, text, extra) => widget(type, { text, ...extra });
const photo = (i, alt = "") =>
  widget("image", { src: typeof i === "number" ? media(i) : i, alt });
const btn = (text, href) => w("button", text, { href });
export const section = (type, widgets, opts = {}) => ({
  id: id(),
  name: labels[type],
  type,
  widgets:
    widgets ||
    {
      hero: [widget("marquee"), w("text", homeText)],
      intro: [photo(14), widget("label"), widget("heading"), widget("text")],
      split: [
        photo(15),
        widget("label"),
        widget("heading"),
        widget("text"),
        widget("button"),
      ],
      slides: [widget("slide"), widget("slide", { src: media(18) })],
      links: [widget("item"), widget("item", { src: media(24) })],
      gallery: [photo(21), photo(22)],
      grid: [],
      fundraiser: [widget("donation")],
      giftCard: [widget("donationCard")],
      wide: [photo(14)],
      signup: [photo("/media/makom-4.jpg"), widget("form")],
      spotlight: [
        photo(16),
        widget("heading"),
        widget("text"),
        widget("button"),
      ],
      statement: [
        widget("label"),
        widget("heading"),
        widget("text"),
        photo(21),
        photo(22),
      ],
      article: [widget("label"), widget("heading"), photo(14), widget("text")],
      ecosystem: [
        widget("label"),
        widget("heading"),
        widget("button"),
        photo(21),
        photo(22),
      ],
      commitment: [
        widget("label"),
        widget("heading"),
        photo(14),
        widget("text"),
      ],
      mission: [
        widget("heading"),
        widget("label"),
        widget("heading"),
        widget("text"),
      ],
    }[type] ||
    (groups.includes(type)
      ? [widget("card"), widget("card", { src: media(16) })]
      : []),
  ...{
    hero: {
      poster: media(10),
      video: media(11, "mp4"),
      shade: 15,
      scroll: "גלו עוד בגלילה",
    },
    places: { interval: 7, autoplay: true, color: "#ffffff" },
    slider: { interval: 6 },
    profiles: { columns: 3 },
    carousel: { columns: 3 },
    signup: { bg: "#d6c9ac", color: "#1c332b" },
    features: { bg: "#1c332b", color: "#f8f5ee" },
    split: { bg: "#1c332b", color: "#f8f5ee" },
    slides: { name: "מה אנחנו עושים", hint: "המשיכו לגלול" },
    grid: { columns: 1, padding: 70, gap: 24 },
    giftCard: { padding: 110, padding_tablet: 80, padding_mobile: 48 },
  }[type],
  ...opts,
});
const img = (n) => "/media/makom-" + n + ".jpg";
const heading = (t) => w("heading", t),
  txt = (t) => w("text", t),
  label = (t) => w("label", t);
const dark = { bg: "#1c332b", color: "#f8f5ee" };
const intro = (n, title, main, body) =>
  section(
    "intro",
    [photo(img(n), title), label(title), heading(main), txt(body)],
    { name: title },
  );
const split = (n, title, main, body, cta, path) =>
  section(
    "split",
    [
      photo(img(n), title),
      label(title),
      heading(main),
      txt(body),
      btn(cta, path),
    ],
    { name: title },
  );
const banner = (name, pic, copy, strap, main = false) =>
  section(
    "hero",
    [
      heading(copy),
      ...(main
        ? [
            w(
              "quote",
              "אלפי ישראלים מתמודדים עם השלכות המלחמה, אירועי הטרור וה־7 באוקטובר, גם כשהם רחוקים אלפי קילומטרים מהבית. עמותת ״המקום״ מעניקה סיוע נפשי ראשוני, תמיכה מקצועית ומרחב בטוח לישראלים המתמודדים עם מצוקה נפשית בחו״ל" +
                ".",
            ),
          ]
        : []),
      txt(strap),
    ],
    {
      name,
      poster: img(pic),
      video: "",
      shade: main ? 16 : 22,
      scroll: "גלו עוד בגלילה",
      layout: main ? "welcome" : "cover",
    },
  );
const page = (slug, name, n, sections, nav = true, menu = true) => ({
  id: id(),
  name,
  slug,
  image: img(n),
  nav,
  menu,
  sections,
});
const programs = [
  [
    "space",
    "המקום להיות בו",
    "הזדמנות להוריד מגננות",
    "מקום נגיש, בלי תיאום מראש, להכיר אנשים שעברו חוויות דומות, לשתות קפה, לדבר ולהרגיש שייכים. המקום מאפשר לעצור לרגע, להוריד מגננות ולדעת שיש סביבכם אנשים שמבינים.",
    19,
  ],
  [
    "groups",
    "המקום להיפגש ולעבד",
    "לתת מקום למה שעברתם, יחד עם אנשים שמבינים.",
    "סדנאות חוסן, מפגשים קבוצתיים, עיבוד חוויות, יוגה רגישה לטראומה וכלים להתמודדות. הזדמנות לדבר, לשתף ולפגוש אנשים שלא צריך להסביר להם הכול.",
    4,
  ],
  [
    "talk",
    "המקום לדבר",
    "לפעמים צריך פשוט מישהו שיקשיב.",
    "שיחות אישיות אחד על אחד עם עובדות ועובדים סוציאליים העוסקים בטראומה. מרחב אישי לשתף במה שעובר עליכם, לקבל תמיכה, הכוונה וסיוע בהתמודדות עם הקשיים שעולים בדרך.",
    9,
  ],
  [
    "continuity",
    "המקום להמשיך מכאן",
    "כי התמיכה לא חייבת להסתיים כשעוזבים את המרכז.",
    "כשנדרש מענה נוסף, אנחנו מסייעים בחיבור לגורמי טיפול מתאימים, לאפשרויות טיפול מרחוק ולהמשך טיפול בישראל, באמצעות רשת השותפים המקצועיים שלנו.",
    14,
  ],
];
const actions = () =>
  programs.map(([slug, title, sub, text, n]) =>
    widget("card", {
      title,
      sub,
      text,
      src: img(n),
      alt: title,
      href: "/what-we-do/" + slug,
      cta: "למידע נוסף",
    }),
  );
const numbers = () =>
  section(
    "grid",
    [
      ...[
        [
          "9,500+",
          "ישראלים שקיבלו מענה וכלים להתמודדות",
          "סדנאות, קבוצות ומפגשים שמאפשרים לעבד חוויות, לקבל כלים להתמודדות ולפגוש אנשים שמבינים.",
        ],
        [
          "כ־950",
          "שיחות אישיות עם אנשי מקצוע",
          "הזדמנויות לקבל הקשבה, תמיכה והכוונה מעובדים ועובדות סוציאליים העוסקים בטראומה.",
        ],
        [
          "200+",
          "חיבורים להמשך טיפול",
          'אנשים שקיבלו סיוע בחיבור לגורמי טיפול בישראל ובחו"ל, כדי שהמענה לא יסתיים במרכז.',
        ],
        [
          "1 מתוך 3",
          "הראה סימנים של פוסט־טראומה",
          "תזכורת לכך שמאחורי הטיול יכולים להסתתר קשיים נפשיים משמעותיים. ממצא ממחקר בקרב 109 משתתפים במרכזים בהודו.",
        ],
      ].map(([num, title, description]) =>
        w("text", "*" + num + "*\n" + title + "\n" + description),
      ),
    ],
    { layout: "numbers", columns: 4, name: "ההשפעה שלנו", anchor: "numbers" },
  );
const quote = () =>
  section(
    "grid",
    [
      heading(
        "״ברגע שנחתתי בהודו, כל מה שהדחקתי מהמילואים התפוצץ לי בפנים. מזל שהייתם שם.״",
      ),
      txt("התמיכה שלכם מאפשרת לנו להיות שם בשבילם."),
      btn("לתרומה לעמותה", "#donate"),
    ],
    { layout: "supportQuote", name: "התמיכה שלכם" },
  );
const slogan = () =>
  section("grid", [heading("מרחב לסיוע\nגם בקצה העולם")], {
    layout: "makomQuote",
    anchor: "makom",
    align: "center",
    ...dark,
    color: "#ffffff",
    name: "מרחב לסיוע",
  });
const support = () => [
  section("fundraiser", [widget("donation")], {
    anchor: "donate",
    sync: "giving",
  }),
  section("signup", [photo(img(4), "פעילות קבוצתית במרחב"), widget("form")], {
    name: "הצטרפו אלינו",
    anchor: "join",
    sync: "join",
  }),
];
const topics = [
  ["what-we-do", "מה אנחנו עושים", 19],
  ["the-story", "הסיפור שלנו", 9],
  ["impact", "ההשפעה שלנו", 2],
  ["activities", "הרצאות ופעילויות", 17],
  ["contact", "יצירת קשר", 8],
];
const ron = "לזכר סרן (מיל׳) רון אפרימי ז״ל";
const pages = [
  page(
    "",
    "ראשי",
    14,
    [
      banner(
        "ראשי",
        14,
        "הטראומה לא נשארת בישראל.\nגם העזרה לא צריכה להישאר שם.",
        "המקום · סיוע נפשי לישראלים בחו״ל",
        true,
      ),
      intro(
        2,
        "למה אנחנו כאן",
        "גם אלפי קילומטרים מהבית, מגיע להם לדעת שיש למי לפנות.",
        [
          "חלק מהישראלים יוצאים מישראל כדי להתרחק מהמציאות ומהחוויות הקשות.",
          "דווקא בסביבה החדשה, כשהם רחוקים מהציפיות ומהתפקידים שהכירו בארץ, חלקם מצליחים להוריד מגננות ולבקש עזרה.",
          "אבל הריחוק מהמשפחה, מהקהילה וממערכות התמיכה עלול להשאיר אותם בלי כתובת.",
          "כאן בדיוק אנחנו נכנסים לתמונה.",
        ].join("\n\n"),
      ),
      quote(),
      section(
        "grid",
        [
          w("marquee", "המקום שלהם להיות.", { duration: 28 }),
          txt(
            "מאז שהתחלנו לפעול, פגשנו אלפי ישראלים שנמצאו רחוק מהבית והתמודדו עם מה שקיוו להשאיר מאחור. כל מפגש, שיחה והפניה הם הזדמנות לתת למישהו כתובת, תמיכה ודרך להמשיך מכאן.",
          ),
          txt(
            "כי לא כל קושי מסתיים בחילוץ, ולא צריך להגיע לקצה כדי לקבל עזרה. לפעמים להיות שם בזמן הנכון, עם האדם הנכון, עושה את כל ההבדל.",
          ),
        ],
        { layout: "nature", columns: 2, name: "המקום שלהם", ...dark },
      ),
      section(
        "slides",
        programs.map(([slug, title, sub, text, n]) =>
          widget("slide", {
            title,
            text: sub,
            src: img(n),
            href: "/what-we-do/" + slug,
          }),
        ),
        { name: "מה אנחנו עושים", hint: "המשיכו בגלילה" },
      ),
      numbers(),
      section(
        "links",
        topics.map(([slug, title, n]) =>
          widget("item", { title, src: img(n), href: "/" + slug }),
        ),
        { name: "גלו את המקום", ...dark },
      ),
      slogan(),
      ...support(),
    ],
    false,
  ),
  page(...topics[0], [
    banner(
      "מה אנחנו עושים",
      19,
      "המקום להיות בו, כשכל מה שהם עברו עדיין איתם.",
      "מה אנחנו עושים",
    ),
    section(
      "chapters",
      actions().map((v) => ({
        ...v,
        anchor: v.href.split("/").at(-1),
        text: v.sub + "\n\n" + v.text,
      })),
      { name: "ארבעה מענים" },
    ),
    quote(),
    ...support(),
  ]),
  page(...topics[1], [
    banner("הסיפור שלנו", 9, "הסיפור שלנו", "איך נולד המקום"),
    intro(
      3,
      "הדרך שלנו",
      "המרחק מהבית יכול לאפשר שיחה ראשונה.",
      "חלק מהישראלים יוצאים מישראל כדי להתרחק מהמציאות ומהחוויות הקשות." +
        " " +
        "דווקא בסביבה החדשה, כשהם רחוקים מהציפיות ומהתפקידים שהכירו בארץ, חלקם מצליחים להוריד מגננות ולבקש עזרה." +
        "\n\n" +
        "אבל הריחוק מהמשפחה, מהקהילה וממערכות התמיכה עלול להשאיר אותם בלי כתובת." +
        " " +
        "כאן בדיוק אנחנו נכנסים לתמונה.",
    ),
    split(
      10,
      "מייסדים וצוות",
      "אנשי מקצוע שפוגשים את המטיילים בדרך",
      "העובדים הסוציאליים חזי שוחט ותמר פרידמן הם ממייסדי העמותה. חזי מוביל את תחומי השותפויות והמחקר ותמר אחראית על הניהול המקצועי. אורי רון־עמית, יזם חברתי ואיש חינוך, הוא מנכ״ל העמותה.\n\nהעמותה פועלת לזכרו של רון אפרימי וברוח הדרך שבה דאג לאנשים סביבו.",
      ron,
      "/ron",
    ),
    ...support(),
  ]),
  page(...topics[2], [
    banner("ההשפעה שלנו", 2, "ההשפעה שלנו", "אנשים, שיחות וקשרים להמשך הדרך"),
    numbers(),
    intro(
      8,
      "מאחורי המספרים",
      "המקום שלהם להיות.",
      "מאז שהתחלנו לפעול, פגשנו אלפי ישראלים שנמצאו רחוק מהבית והתמודדו עם מה שקיוו להשאיר מאחור. כל מפגש, שיחה והפניה הם הזדמנות לתת למישהו כתובת, תמיכה ודרך להמשיך מכאן.",
    ),
    quote(),
    ...support(),
  ]),
  page(...topics[3], [
    banner("הרצאות ופעילויות", 17, "הרצאות ופעילויות", "לארגונים ולקהילות"),
    section(
      "panels",
      [
        label("נפגשים ולומדים"),
        heading("שיחה על מה שקורה כשחוזרים לשגרה או יוצאים לדרך."),
        ...[
          [
            "הרצאות לקהילות ולארגונים",
            "איך נראית התמודדות עם מצוקה נפשית רחוק מהבית? בהרצאה נכיר את העבודה במרכזים בהודו ונדבר על הדרכים להקשיב ולחבר אדם לעזרה מתאימה.",
            18,
          ],
          [
            "מעגלי שיח וסדנאות חוסן",
            "סדנאות חוסן, מפגשים קבוצתיים, עיבוד חוויות, יוגה רגישה לטראומה וכלים להתמודדות. הזדמנות לדבר, לשתף ולפגוש אנשים שלא צריך להסביר להם הכול.",
            20,
          ],
          [
            "פעילויות גוף ונפש",
            "תרגול יוגה רגישה לטראומה ומפגשי גוף ונפש מציעים עוד דרך לעצור לרגע ולהתמודד עם מה שעולה בדרך.",
            21,
          ],
        ].map(([title, text, n]) =>
          widget("card", {
            title,
            text,
            src: img(n),
            alt: title,
            cta: "ליצירת קשר",
            href: "/contact#join",
          }),
        ),
      ],
      { name: "פעילויות לקבוצות" },
    ),
    ...support(),
  ]),
  page(...topics[4], [
    banner("יצירת קשר", 8, "יצירת קשר", "פעילות, התנדבות ושיתופי פעולה"),
    section(
      "grid",
      [
        heading("איך אפשר להגיע אלינו?"),
        txt(
          "לפניות כלליות, לשאלות על המרכזים בהודו ולתיאום פעילות אפשר לכתוב לצוות העמותה. אין לשלוח מידע רפואי או פרטים רגישים.",
        ),
        btn("india@hamakom.ngo", "mailto:india@hamakom.ngo"),
        btn("להצטרפות ולמידע על הפעילות", "#join"),
      ],
      { name: "פרטי קשר", layout: "supportQuote" },
    ),
    ...support(),
  ]),
  page(
    "ron",
    ron,
    16,
    [
      banner(ron, 16, "לזכר סרן (מיל׳)\nרון אפרימי ז״ל", "ממשיכים את דרכו"),
      intro(
        0,
        "רון אפרימי",
        "אדם, חבר ומפקד שאהב מוזיקה, טיולים ואנשים.",
        "רון, בנם של ג׳ודי ושמוליק, אח של עומרי וגל ובן זוגה של גפן, היה בן 26 בנופלו במלחמת חרבות ברזל.\n\nלאורך הלחימה דאג רון לחייליו והיה כתובת למי שהתמודד עם לחץ וחרדה. ברוחו הוקמה עמותת המקום, שמציעה לישראלים רחוק מהבית מרחב בטוח ומישהו לדבר איתו.",
      ),
      slogan(),
      ...support(),
    ],
    false,
  ),
  ...programs.map(([slug, title, sub, text, n], i) =>
    page(
      "what-we-do/" + slug,
      title,
      n,
      [
        banner(title, n, title, "מה אנחנו עושים"),
        intro([23, 5, 8, 9][i], "המענה שלנו", sub, text),
        section(
          "carousel",
          [
            label("מה עוד אפשר למצוא במרחב"),
            ...actions().filter((_, j) => j !== i),
          ],
          { ...dark, name: "מענים נוספים", columns: 3 },
        ),
        ...support(),
      ],
      false,
      false,
    ),
  ),
  page(
    "privacy-terms",
    "פרטיות ותנאים",
    19,
    [
      section("article", [
        label("המקום"),
        heading("פרטיות בתצוגה המקדימה"),
        txt(
          "זוהי תצוגה מקדימה של אתר העמותה. טופס ההצטרפות אינו שולח את הפרטים שהוזנו, ובחירת סכום לתרומה אינה מבצעת תשלום. אין להזין בטפסים מידע אישי רגיש או רפואי. קישורים לאתרים חיצוניים כפופים לתנאי אותם אתרים.",
        ),
        btn("חזרה לעמוד הראשי", "/"),
      ]),
    ],
    false,
    false,
  ),
];
export const social = {
  Instagram: "https://www.instagram.com/hamakom_hodu/",
  Facebook: "https://www.facebook.com/profile.php?id=61571509557363",
  WhatsApp: "",
  TikTok: "",
  YouTube: "",
};
export const seed = {
  ...globals,
  ...social,
  brandStyle: true,
  lightLogo: "/media/makom-line.svg",
  logo: "/media/makom.svg",
  logoWidth: 4.2,
  name: "המקום",
  bg: "#f8f5ee",
  color: "#1c332b",
  accent: "#da532c",
  pageMask: "#d6c9ac",
  menuBg: "#f8f5ee",
  menuColor: "#1c332b",
  footerBg: "#1c332b",
  footerColor: "#f8f5ee",
  font: fonts[0],
  headingFont: fonts[0],
  email: "india@hamakom.ngo",
  phone: "",
  contact: "כתבו לנו",
  join: "לתרומה",
  joinTarget: "#donate",
  explore: "גלו את המקום",
  customFont: "",
  previewNote: "תצוגה מקדימה בלבד",
  pages,
};
