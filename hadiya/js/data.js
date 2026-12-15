/*
  STORE DATA — edit everything about the shop in this one file.
  ---------------------------------------------------------------
  • Text fields are objects keyed by language: { en: "…" }.
    To add Arabic later, add an `ar` key next to `en` (e.g. { en: "Birthday", ar: "عيد ميلاد" }).
  • Prices are in SAR and include VAT.
  • Each option choice can add to the price with `add`.
  • `art` picks the placeholder illustration (box, roses, perfume, dates, chocolate, flowers).
  • `video` is "screen" (plays in the lid) or "card" (QR video card included with the gift).
*/
window.STORE = {
  brand: {
    name: "Hadiya",            // placeholder brand name: change it here and it updates everywhere
    monogram: "H",
    supportEmail: "care@example.com"
  },

  pricing: {
    currency: "SAR",
    vatRate: 0.15,             // prices already include VAT; this is only used to show the VAT amount
    deliveryFee: 25,           // per gift (each gift is a separate delivery)
    freeDeliveryFrom: 350      // gifts at or above this price ship free
  },

  occasions: [
    { id: "birthday",    icon: "cake",   preset: "birthday",    name: { en: "Birthday" },    blurb: { en: "Let their day start with your voice." } },
    { id: "anniversary", icon: "heart",  preset: "anniversary", name: { en: "Anniversary" }, blurb: { en: "Another year together, said on screen." } },
    { id: "eid",         icon: "moon",   preset: "eid",         name: { en: "Eid" },         blurb: { en: "Eid greetings for family near and far." } },
    { id: "wedding",     icon: "rings",  preset: "wedding",     name: { en: "Wedding" },     blurb: { en: "Congratulate the couple in person, on video." } },
    { id: "thanks",      icon: "flower", preset: "thanks",      name: { en: "Thank you" },   blurb: { en: "Thanks that feels as big as you mean it." } }
  ],

  // Animated messages a sender can pick instead of uploading their own video
  presets: [
    { id: "birthday",    title: { en: "Happy Birthday" },    sub: { en: "Gold confetti, 20 s" } },
    { id: "anniversary", title: { en: "Happy Anniversary" }, sub: { en: "Falling petals, 20 s" } },
    { id: "eid",         title: { en: "Eid Mubarak" },       sub: { en: "Lanterns and crescent, 20 s" } },
    { id: "wedding",     title: { en: "Congratulations" },   sub: { en: "Soft sparkle, 20 s" } },
    { id: "thanks",      title: { en: "Thank You" },         sub: { en: "Golden bloom, 20 s" } },
    { id: "love",        title: { en: "Thinking of You" },   sub: { en: "Slow glow, 20 s" } }
  ],

  cities: [
    { id: "riyadh",  name: { en: "Riyadh" } },
    { id: "jeddah",  name: { en: "Jeddah" } },
    { id: "makkah",  name: { en: "Makkah" } },
    { id: "madinah", name: { en: "Madinah" } },
    { id: "dammam",  name: { en: "Dammam" } },
    { id: "khobar",  name: { en: "Al Khobar" } }
  ],

  timeSlots: [
    { id: "morning",   label: { en: "Morning, 9 am to 1 pm" } },
    { id: "afternoon", label: { en: "Afternoon, 1 pm to 5 pm" } },
    { id: "evening",   label: { en: "Evening, 5 pm to 9 pm" } }
  ],

  products: [
    {
      id: "velvet-video-box",
      name: { en: "The Velvet Video Box" },
      short: { en: "Green velvet gift box with a screen in the lid that plays your message." },
      description: { en: "Our signature gift. A soft-touch velvet box with a 5-inch screen set into the lid. The moment they lift it, your video plays: a birthday wish, a song, or a message only they will understand. Fill it with a handwritten note and keep it as a keepsake that replays any time." },
      price: 299,
      art: "box",
      video: "screen",
      featured: true,
      badge: { en: "Signature" },
      occasions: ["birthday", "anniversary", "eid", "wedding", "thanks"],
      includes: [
        { en: "Velvet gift box with a 5-inch screen in the lid" },
        { en: "Your video, loaded and tested before it ships" },
        { en: "Printed card with your written message" },
        { en: "Gold tissue, ribbon and a USB-C charging cable" }
      ],
      options: [
        { id: "size", type: "chips", label: { en: "Box size" }, choices: [
          { id: "classic", label: { en: "Classic, 20 × 20 cm" }, add: 0 },
          { id: "grand",   label: { en: "Grand, 28 × 28 cm" },   add: 100 }
        ]},
        { id: "length", type: "chips", label: { en: "Video message length" }, choices: [
          { id: "30",  label: { en: "Up to 30 s" },  add: 0,  seconds: 30 },
          { id: "60",  label: { en: "Up to 60 s" },  add: 30, seconds: 60 },
          { id: "120", label: { en: "Up to 2 min" }, add: 60, seconds: 120 }
        ]},
        { id: "color", type: "swatches", label: { en: "Velvet color" }, choices: [
          { id: "emerald",  label: { en: "Emerald" },  hex: "#1f5a3f", add: 0 },
          { id: "burgundy", label: { en: "Burgundy" }, hex: "#6b1f2e", add: 0 },
          { id: "midnight", label: { en: "Midnight" }, hex: "#1f2b4d", add: 0 },
          { id: "blush",    label: { en: "Blush" },    hex: "#b9787c", add: 20 }
        ]}
      ]
    },
    {
      id: "video-box-roses",
      name: { en: "Video Box with Preserved Roses" },
      short: { en: "The velvet video box, filled with roses that last a year." },
      description: { en: "The velvet video box, filled to the rim with preserved roses that keep their colour for up to a year. Your video plays in the lid as they open it." },
      price: 449,
      art: "roses",
      video: "screen",
      featured: true,
      occasions: ["anniversary", "wedding", "birthday"],
      includes: [
        { en: "Velvet gift box with a 5-inch screen in the lid" },
        { en: "16 preserved roses" },
        { en: "Printed card with your written message" }
      ],
      options: [
        { id: "length", type: "chips", label: { en: "Video message length" }, choices: [
          { id: "30",  label: { en: "Up to 30 s" },  add: 0,  seconds: 30 },
          { id: "60",  label: { en: "Up to 60 s" },  add: 30, seconds: 60 },
          { id: "120", label: { en: "Up to 2 min" }, add: 60, seconds: 120 }
        ]},
        { id: "rose", type: "swatches", label: { en: "Rose color" }, choices: [
          { id: "red",   label: { en: "Red" },   hex: "#a3172b", add: 0 },
          { id: "ivory", label: { en: "Ivory" }, hex: "#efe6d4", add: 0 },
          { id: "blush", label: { en: "Blush" }, hex: "#e3a5a8", add: 0 }
        ]},
        { id: "color", type: "swatches", label: { en: "Velvet color" }, choices: [
          { id: "emerald",  label: { en: "Emerald" },  hex: "#1f5a3f", add: 0 },
          { id: "burgundy", label: { en: "Burgundy" }, hex: "#6b1f2e", add: 0 },
          { id: "midnight", label: { en: "Midnight" }, hex: "#1f2b4d", add: 0 }
        ]}
      ]
    },
    {
      id: "oud-rose-set",
      name: { en: "Oud & Rose Fragrance Set" },
      short: { en: "Two fragrances in a gift case, with a QR video card." },
      description: { en: "A warm oud and a soft Taif-rose fragrance, packed in a gift case. Your video comes with it on a printed QR card: they scan it and watch your message on their phone." },
      price: 389,
      art: "perfume",
      video: "card",
      featured: true,
      occasions: ["eid", "wedding", "thanks"],
      includes: [
        { en: "Oud eau de parfum and rose eau de parfum" },
        { en: "QR video card with your message" },
        { en: "Gift case with ribbon" }
      ],
      options: [
        { id: "size", type: "chips", label: { en: "Bottle size" }, choices: [
          { id: "50",  label: { en: "2 × 50 ml" },  add: 0 },
          { id: "100", label: { en: "2 × 100 ml" }, add: 120 }
        ]}
      ]
    },
    {
      id: "dates-coffee",
      name: { en: "Artisan Dates & Saudi Coffee" },
      short: { en: "Filled dates on a gold tray, with cardamom coffee." },
      description: { en: "Hand-filled premium dates on a gold tray, with a pouch of cardamom Saudi coffee. Comes with a QR video card for your message." },
      price: 189,
      art: "dates",
      video: "card",
      featured: true,
      occasions: ["eid", "thanks"],
      includes: [
        { en: "Assorted filled dates on a gold tray" },
        { en: "Cardamom Saudi coffee, 250 g" },
        { en: "QR video card with your message" }
      ],
      options: [
        { id: "size", type: "chips", label: { en: "Tray size" }, choices: [
          { id: "20", label: { en: "20 pieces" }, add: 0 },
          { id: "40", label: { en: "40 pieces" }, add: 70 }
        ]}
      ]
    },
    {
      id: "chocolate-collection",
      name: { en: "Handmade Chocolate Collection" },
      short: { en: "Pralines in a velvet-lidded box, with a QR video card." },
      description: { en: "Handmade pralines with pistachio, saffron and salted caramel, in a box with a green velvet lid. Comes with a QR video card for your message." },
      price: 219,
      art: "chocolate",
      video: "card",
      occasions: ["birthday", "anniversary", "thanks"],
      includes: [
        { en: "Assorted handmade pralines" },
        { en: "Velvet-lidded keepsake box" },
        { en: "QR video card with your message" }
      ],
      options: [
        { id: "size", type: "chips", label: { en: "Box size" }, choices: [
          { id: "16", label: { en: "16 pieces" }, add: 0 },
          { id: "32", label: { en: "32 pieces" }, add: 90 }
        ]}
      ]
    },
    {
      id: "seasonal-bouquet",
      name: { en: "Seasonal Bouquet" },
      short: { en: "Fresh flowers, hand-tied on the day, with a QR video card." },
      description: { en: "Fresh seasonal flowers, hand-tied on the morning of delivery and wrapped in cream paper with a gold ribbon. Comes with a QR video card for your message." },
      price: 249,
      art: "flowers",
      video: "card",
      occasions: ["birthday", "anniversary", "wedding", "thanks"],
      includes: [
        { en: "Hand-tied bouquet of seasonal flowers" },
        { en: "Water pack for the journey" },
        { en: "QR video card with your message" }
      ],
      options: [
        { id: "size", type: "chips", label: { en: "Bouquet size" }, choices: [
          { id: "classic", label: { en: "Classic" }, add: 0 },
          { id: "lush",    label: { en: "Lush" },    add: 110 }
        ]},
        { id: "color", type: "swatches", label: { en: "Palette" }, choices: [
          { id: "white", label: { en: "White and green" }, hex: "#f3efe4", add: 0 },
          { id: "blush", label: { en: "Blush pink" },      hex: "#e7a9ad", add: 0 },
          { id: "red",   label: { en: "Deep red" },        hex: "#9e1b2c", add: 0 }
        ]}
      ]
    }
  ]
};
