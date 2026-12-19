// Blog/SEO articles (Sad approved 2026-12-17). Articles live in code for
// now — edit here, or ask for an admin editor later. Product prices are a
// snapshot of the live catalogue (2026-12-16 Signature+2 pricing); update
// BLOG_PRODUCTS if admin prices change. English only, no fake claims.

export const BLOG_PRODUCTS = {
  'rasasi-hawas-ice': {
    slug: 'rasasi-hawas-ice', name: 'Rasasi Hawas Ice', brand: 'Rasasi',
    image: '/products/rasasi-hawas-ice.png',
    note: 'Frosted apple, plum, star anise and clean musk — fresh, icy and easy to wear every day.',
    sizes: [{ ml: 3, price: 195 }, { ml: 5, price: 275 }, { ml: 10, price: 469 }, { ml: 15, price: 639 }, { ml: 30, price: 1329 }],
  },
  'rasasi-hawas-ice-freeze': {
    slug: 'rasasi-hawas-ice-freeze', name: 'Rasasi Hawas Ice Freeze', brand: 'Rasasi',
    image: '/products/rasasi-hawas-ice-freeze.jpg',
    note: 'Mandarin, bergamot, ginger and mint over lily of the valley and sandalwood — colder and more citrus-led.',
    sizes: [{ ml: 3, price: 205 }, { ml: 5, price: 310 }, { ml: 10, price: 509 }, { ml: 15, price: 689 }, { ml: 30, price: 1319 }],
  },
  'armaf-odyssey-mandarin-sky': {
    slug: 'armaf-odyssey-mandarin-sky', name: 'Armaf Odyssey Mandarin Sky', brand: 'Armaf',
    image: '/products/armaf-odyssey-mandarin-sky.png',
    note: 'Mandarin, sage, caramel, tonka and ambroxan — sweet citrus with a warm, smooth dry-down.',
    sizes: [{ ml: 3, price: 185 }, { ml: 5, price: 255 }, { ml: 10, price: 429 }, { ml: 15, price: 579 }, { ml: 30, price: 1209 }],
  },
  'khadlaj-island-dreams': {
    slug: 'khadlaj-island-dreams', name: 'Khadlaj Island Dreams', brand: 'Khadlaj',
    image: '/products/khadlaj-island-dreams.jpg',
    note: 'Bergamot, ginger and grapefruit over ambroxan and musk — bright, clean and unisex.',
    sizes: [{ ml: 3, price: 180 }, { ml: 5, price: 259 }, { ml: 10, price: 429 }, { ml: 15, price: 579 }, { ml: 30, price: 1199 }],
  },
  'lattafa-art-of-universe': {
    slug: 'lattafa-art-of-universe', name: 'Lattafa Art of Universe', brand: 'Lattafa',
    image: '/products/lattafa-art-of-universe.jpg',
    note: 'Mandarin, ginger, mint and pear over orange blossom and musk — fresh with a soft floral heart.',
    sizes: [{ ml: 3, price: 250 }, { ml: 5, price: 380 }, { ml: 10, price: 649 }, { ml: 15, price: 909 }, { ml: 30, price: 1819 }],
  },
  'french-avenue-vulcan-feu': {
    slug: 'french-avenue-vulcan-feu', name: 'French Avenue Vulcan Feu', brand: 'French Avenue',
    image: '/products/french-avenue-vulcan-feu.jpg',
    note: 'Mango, ginger and lemon over jasmine and violet, on cedar, amber and musk — fruity and bold.',
    sizes: [{ ml: 3, price: 210 }, { ml: 5, price: 309 }, { ml: 10, price: 509 }, { ml: 15, price: 709 }, { ml: 30, price: 1449 }],
  },
  'nautica-voyage-edt-mxpzkjrm': {
    slug: 'nautica-voyage-edt-mxpzkjrm', name: 'Nautica Voyage EDT', brand: 'Nautica',
    image: '/products/nautica-voyage-edt.jpg',
    note: 'Green leaves and apple over lotus, mimosa, musk and cedar — a fresh woody-aquatic classic for men.',
    sizes: [{ ml: 3, price: 160 }, { ml: 5, price: 250 }, { ml: 10, price: 440 }, { ml: 15, price: 667 }, { ml: 30, price: 1308 }],
  },
  'armaf-odyssey-go-mango': {
    slug: 'armaf-odyssey-go-mango', name: 'Armaf Odyssey Go Mango', brand: 'Armaf',
    image: '/products/armaf-odyssey-go-mango.jpg',
    note: 'Lemon, ginger and pink pepper over ripe mango and tonka bean, on vanilla, amber and musk — juicy, tropical and unisex.',
    sizes: [{ ml: 3, price: 185 }, { ml: 5, price: 255 }, { ml: 10, price: 429 }, { ml: 15, price: 579 }, { ml: 30, price: 1209 }],
  },
  'premium-atomizer-bottle': {
    slug: 'premium-atomizer-bottle', name: 'Premium Atomizer Bottle', brand: 'ScentHabit',
    image: '/products/atomizer-black.jpg',
    note: 'Empty refillable 10ml travel atomizer in 5 colours — carry your decant anywhere.',
    sizes: [{ ml: 10, price: 180 }],
  },
};

export const ARTICLES = [
  {
    slug: 'best-perfume-decants-in-bangladesh',
    title: 'Best Perfume Decants in Bangladesh — Try Before You Buy a Full Bottle',
    shortTitle: 'Best Perfume Decants in Bangladesh',
    description: 'Original perfume decants in Bangladesh from ৳160 — Rasasi, Armaf, Khadlaj, Lattafa, French Avenue and Nautica in 3/5/10/15/30ml, Cash on Delivery nationwide.',
    category: 'Buying Guide',
    date: '2026-12-17',
    readMins: 4,
    image: '/og-image-v5.jpg',
    intro: [
      'A full bottle of a good original perfume can cost several thousand taka — and you only find out if it suits your skin after you have already paid. A decant solves that: it is a small amount of the original perfume, hand-poured from the original bottle into a sealed atomizer, so you can wear it for days before deciding.',
      'At ScentHabit every decant starts from ৳160, in 3ml, 5ml, 10ml, 15ml and 30ml sizes, with Cash on Delivery anywhere in Bangladesh — ৳70 inside Dhaka and ৳130 outside Dhaka. Here are the eight perfumes in the shop right now, and who each one suits.',
    ],
    sections: [
      {
        h: 'The eight perfumes, honestly',
        p: ['No perfume is "the best" for everyone — skin, weather and taste change everything, especially in Bangladesh heat and humidity. Use this as a starting point, then test with a 3ml or 5ml decant.'],
        list: [
          'Rasasi Hawas Ice (from ৳195) — frosted apple, plum and clean musk. Fresh and icy, the safest daily pick for office, class and hot days.',
          'Rasasi Hawas Ice Freeze (from ৳205) — mandarin, bergamot, ginger and mint. Colder and more citrus-led than Hawas Ice; pick it if you want maximum freshness.',
          'Armaf Odyssey Mandarin Sky (from ৳185) — mandarin and sage over caramel, tonka and ambroxan. Sweet citrus that turns warm and smooth; great for evenings.',
          'Khadlaj Island Dreams (from ৳180) — bergamot, ginger and grapefruit over ambroxan and musk. Bright, clean and unisex; an easy everyday fresh scent.',
          'Lattafa Art of Universe (from ৳250) — mandarin, ginger, mint and pear over orange blossom and musk. Fresh with a soft floral heart; the most premium-feeling of the eight.',
          'French Avenue Vulcan Feu (from ৳210) — mango, ginger and lemon over jasmine, violet, cedar and amber. Fruity and bold; choose it if you want to stand out.',
          'Armaf Odyssey Go Mango (from ৳185) — lemon, ginger and pink pepper over ripe mango and tonka bean, on vanilla, amber and musk. Juicy and tropical, unisex, made for warm days.',
          'Nautica Voyage EDT (from ৳160) — green leaves and apple over lotus, mimosa, musk and cedar. A fresh woody-aquatic classic for men, and the lowest starting price in the shop.',
        ],
      },
      {
        h: 'How to choose your first decant',
        p: [
          'Start small. A 3ml decant gives you roughly 30–45 sprays — enough for a week of real wear in Dhaka weather, on your skin, with your clothes. If you already know you like fresh scents, 5ml is the best value for a first order.',
          'Want to try more than one? The bundle deal applies automatically in the cart: buy 2 small decants (3ml/5ml, any mix) and get 5% off those items, or 3 or more for 10% off. You can also use coupon SC10 — the cart always applies whichever discount is bigger, they do not stack.',
        ],
      },
      {
        h: 'Ordering and delivery',
        p: [
          'Order on the website or on WhatsApp (01610844204), and pay Cash on Delivery when the parcel arrives. Delivery is ৳70 inside Dhaka district and ৳130 anywhere else in Bangladesh, calculated automatically from your district at checkout. Every decant is hand-poured from the original bottle and sealed before packing.',
          'Smell better. Live better. — start with a decant, and only buy the full bottle when you are sure.',
        ],
      },
    ],
    products: ['rasasi-hawas-ice', 'rasasi-hawas-ice-freeze', 'armaf-odyssey-mandarin-sky', 'khadlaj-island-dreams', 'lattafa-art-of-universe', 'french-avenue-vulcan-feu', 'armaf-odyssey-go-mango', 'nautica-voyage-edt-mxpzkjrm'],
  },
  {
    slug: 'hawas-ice-vs-hawas-ice-freeze',
    title: 'Hawas Ice vs Hawas Ice Freeze — Which One Should You Buy?',
    shortTitle: 'Hawas Ice vs Hawas Ice Freeze',
    description: 'Rasasi Hawas Ice or Hawas Ice Freeze? An honest comparison of notes, feel and decant prices in Bangladesh — from ৳195, Cash on Delivery.',
    category: 'Comparison',
    date: '2026-12-17',
    readMins: 3,
    image: '/products/rasasi-hawas-ice.png',
    intro: [
      'Rasasi Hawas Ice and Hawas Ice Freeze sit next to each other in the shop, and customers ask the same question every week: which one? They share the Hawas DNA — fresh, clean, compliment-friendly — but they wear differently, especially in Bangladesh heat.',
      'Short answer: Hawas Ice is the smoother, fruitier all-rounder. Ice Freeze is colder, sharper and more citrus-led. Here is the honest breakdown.',
    ],
    sections: [
      {
        h: 'How they smell',
        p: [
          'Hawas Ice opens with frosted apple and plum, with star anise adding a cool spice, then settles into clean musk. It feels like biting into a cold apple — fresh, slightly sweet, very easy to wear. It works in the office, in class, and on a date without ever shouting.',
          'Ice Freeze opens with mandarin, bergamot, ginger and mint — a colder, more electric citrus blast — over lily of the valley and sandalwood. If Hawas Ice is a cold apple, Freeze is crushed ice with citrus peel. It feels sharper in the first hour and a little drier in the dry-down.',
        ],
      },
      {
        h: 'Which one for Bangladesh weather?',
        p: [
          'For peak summer and humidity, Freeze\'s mint-citrus opening cuts through heat beautifully, but sharp citrus can turn harsh on some skin. Hawas Ice is rounder and more forgiving — if this is your first decant, or you want one perfume for every situation, start with Hawas Ice.',
          'If you already own a fresh daily scent and want something colder and more energetic for daytime, go Freeze. Neither is a heavy winter-only scent; both are built for warm weather.',
        ],
      },
      {
        h: 'Prices at ScentHabit',
        p: [
          'Hawas Ice: 3ml ৳195, 5ml ৳275, 10ml ৳469, 15ml ৳639, 30ml ৳1,329. Hawas Ice Freeze: 3ml ৳205, 5ml ৳310, 10ml ৳509, 15ml ৳689, 30ml ৳1,319.',
          'Still torn? Take both in 3ml — the bundle deal gives 5% off two small decants automatically in the cart (10% off three or more), and a week of wearing each on your own skin will answer the question better than any review. Cash on Delivery: ৳70 inside Dhaka, ৳130 outside.',
        ],
      },
    ],
    products: ['rasasi-hawas-ice', 'rasasi-hawas-ice-freeze'],
  },
  {
    slug: 'what-is-a-perfume-decant-3ml-vs-5ml-vs-10ml',
    title: 'What Is a Perfume Decant? 3ml vs 5ml vs 10ml Guide',
    shortTitle: 'What Is a Perfume Decant? Size Guide',
    description: 'What is a perfume decant, how many sprays in 3ml, 5ml and 10ml, and which size should you buy in Bangladesh? Honest guide, decants from ৳160.',
    category: 'Guide',
    date: '2026-12-17',
    readMins: 3,
    image: '/products/khadlaj-island-dreams.jpg',
    intro: [
      'A decant is a small amount of an original perfume transferred from its original bottle into a smaller spray atomizer. It is the same perfume — not a copy, not a "inspired by" oil — just a smaller quantity, so you can test it properly before spending thousands on a full bottle.',
      'At ScentHabit, decants are hand-poured from the original bottle, sealed, and sold in 3ml, 5ml, 10ml, 15ml and 30ml. But which size do you actually need?',
    ],
    sections: [
      {
        h: 'How many sprays in each size?',
        p: ['One spray is roughly 0.07–0.1ml depending on the atomizer, so treat these as honest estimates, not exact counts:'],
        list: [
          '3ml — about 30–45 sprays. A week of daily wear. Best for testing a new perfume on your skin.',
          '5ml — about 50–75 sprays. Two to three weeks. The best first-order size and the best value for trying.',
          '10ml — about 100–150 sprays. A month or more of daily use. Choose it when you already know you love the scent.',
          '15ml and 30ml — for a signature scent you wear most days, at the lowest cost per ml.',
        ],
      },
      {
        h: 'Which size should you buy?',
        p: [
          'Never smelled it before? 3ml. Heard good things and want a fair test? 5ml — it is our default size for a reason. Already tested and loved it? 10ml or bigger saves money per spray.',
          'Trying several perfumes at once is where decants shine: two small decants (3ml/5ml) get 5% off automatically in the cart, three or more get 10% off. Coupon SC10 also exists — the bigger discount wins, they do not stack.',
        ],
      },
      {
        h: 'The Premium Atomizer Bottle',
        p: [
          'Every decant comes in a standard sealed atomizer. If you carry your perfume in a bag or pocket, the Premium Atomizer Bottle is a heavier, refillable 10ml travel bottle in 5 colours (Black, Grey Marble, Brown, White, Green). It is ৳180 on its own, or add it to any 10ml perfume decant for +৳149 — you save ৳31 compared with buying the bottle separately.',
          'Delivery is Cash on Delivery nationwide: ৳70 inside Dhaka district, ৳130 outside. Smell better. Live better. — start small, test honestly, then commit.',
        ],
      },
    ],
    products: ['premium-atomizer-bottle', 'rasasi-hawas-ice', 'khadlaj-island-dreams'],
  },
  {
    slug: 'armaf-odyssey-mandarin-sky-decant-guide',
    title: 'Armaf Odyssey Mandarin Sky — Sweet Citrus Decant Guide',
    shortTitle: 'Armaf Odyssey Mandarin Sky Guide',
    description: 'Armaf Odyssey Mandarin Sky decant in Bangladesh from ৳185 — mandarin, caramel and tonka. Who it suits, when to wear it, and which size to buy.',
    category: 'Perfume Guide',
    date: '2026-12-17',
    readMins: 3,
    image: '/products/armaf-odyssey-mandarin-sky.png',
    intro: [
      'Armaf Odyssey Mandarin Sky is the sweet one in the ScentHabit shop — but not in a heavy, sugary way. It opens with bright mandarin and sage, then melts into caramel, tonka bean and ambroxan. Think citrus first, warm dessert second.',
      'It is also one of the easiest blind buys we sell, because almost everyone who likes sweet-fresh scents gets along with it. Here is who it suits and how to wear it in Bangladesh weather.',
    ],
    sections: [
      {
        h: 'How it smells, hour by hour',
        p: [
          'The first 15 minutes are mandarin peel and sage — juicy, slightly green, very uplifting. Then the caramel and tonka arrive, and the scent turns smooth and warm without becoming thick. Ambroxan in the base keeps it modern and gives it that clean, musky trail people notice when you walk past.',
          'In Dhaka humidity, two to three sprays are plenty for daytime. The sweetness blooms in heat, so go lighter in summer and save heavier spraying for evenings, dinners and cooler months.',
        ],
      },
      {
        h: 'Who should buy it?',
        p: [
          'Pick Mandarin Sky if you find purely fresh perfumes boring and want something with warmth and character. It works for office if sprayed lightly, and it really shines for evenings, dates and events. If you want maximum icy freshness instead, look at Hawas Ice Freeze; if you want clean and minimal, Island Dreams is your lane.',
          'Because it is sweet, test it on skin before committing to a big size — sweetness reads differently on different skin. A 5ml decant is the fair test.',
        ],
      },
      {
        h: 'Prices and sizes',
        p: [
          'Mandarin Sky at ScentHabit: 3ml ৳185, 5ml ৳255, 10ml ৳429, 15ml ৳579, 30ml ৳1,209. Hand-poured from the original bottle, sealed atomizer, Cash on Delivery nationwide — ৳70 inside Dhaka, ৳130 outside.',
          'Pair it with a fresh decant and the bundle deal takes 5% off two small decants automatically (10% off three or more). Coupon SC10 also exists — the bigger discount wins.',
        ],
      },
    ],
    products: ['armaf-odyssey-mandarin-sky', 'rasasi-hawas-ice', 'khadlaj-island-dreams'],
  },
  {
    slug: 'best-fresh-summer-perfumes-in-bangladesh',
    title: 'Best Fresh Summer Perfumes in Bangladesh',
    shortTitle: 'Best Fresh Summer Perfumes',
    description: 'Fresh summer perfumes for Bangladesh heat and humidity — Hawas Ice, Ice Freeze, Nautica Voyage and Island Dreams decants from ৳160, COD nationwide.',
    category: 'Buying Guide',
    date: '2026-12-17',
    readMins: 4,
    image: '/products/rasasi-hawas-ice-freeze.jpg',
    intro: [
      'Summer in Bangladesh is brutal on perfume. Heavy, sweet scents turn cloying in humidity, and weak fresh scents disappear before you reach the office. The sweet spot is a fresh perfume with enough body to survive heat without shouting.',
      'These four decants from the ScentHabit shop are built for exactly that — all hand-poured from original bottles, from ৳160, Cash on Delivery anywhere in Bangladesh.',
    ],
    sections: [
      {
        h: 'The four fresh picks',
        p: ['Each one is fresh in a different way, so pick by personality, not just by name:'],
        list: [
          'Nautica Voyage EDT (from ৳160) — green leaves and apple over lotus, mimosa, musk and cedar. The classic fresh woody-aquatic; clean, safe, and the cheapest way into original perfume.',
          'Khadlaj Island Dreams (from ৳180) — bergamot, ginger and grapefruit over ambroxan and musk. Bright and clean, unisex, and very easy to wear every single day.',
          'Rasasi Hawas Ice (from ৳195) — frosted apple, plum, star anise and clean musk. Fresh with a fruity twist; the best all-rounder for office, class and evenings.',
          'Rasasi Hawas Ice Freeze (from ৳205) — mandarin, bergamot, ginger and mint. The coldest of the four; choose it when you want that icy citrus blast in peak heat.',
        ],
      },
      {
        h: 'How to wear fresh perfume in humidity',
        p: [
          'Spray on skin, not just clothes — fresh notes need body heat to project, but humidity amplifies everything, so two to four sprays is the range. Chest and sides of the neck work best; avoid rubbing your wrists together, it crushes the top notes.',
          'Carry a 5ml decant in your bag for a midday refresh instead of over-spraying in the morning. That is exactly what decants are for.',
        ],
      },
      {
        h: 'Start with a summer set',
        p: [
          'Not sure which fresh style is yours? Take two or three in 3ml/5ml — the bundle deal gives 5% off two small decants and 10% off three or more, automatically in the cart. Delivery is ৳70 inside Dhaka district and ৳130 outside, paid Cash on Delivery.',
          'Smell better. Live better. — even in a Dhaka summer.',
        ],
      },
    ],
    products: ['nautica-voyage-edt-mxpzkjrm', 'khadlaj-island-dreams', 'rasasi-hawas-ice', 'rasasi-hawas-ice-freeze'],
  },
  {
    slug: 'lattafa-art-of-universe-premium-decant',
    title: 'Lattafa Art of Universe — Premium Decant, Worth It?',
    shortTitle: 'Lattafa Art of Universe Guide',
    description: 'Lattafa Art of Universe decant in Bangladesh from ৳250 — mandarin, mint, pear and orange blossom. Is the premium price worth it? Honest guide.',
    category: 'Perfume Guide',
    date: '2026-12-17',
    readMins: 3,
    image: '/products/lattafa-art-of-universe.jpg',
    intro: [
      'Lattafa Art of Universe is the most premium-feeling perfume in the ScentHabit shop — and yes, it is also the most expensive decant we sell, starting at ৳250 for 3ml. So the honest question is: what are you paying for?',
      'Short answer: refinement. Where many fresh perfumes are loud and simple, Art of Universe is fresh and composed — mandarin, ginger, mint and pear over orange blossom and musk.',
    ],
    sections: [
      {
        h: 'What makes it feel premium',
        p: [
          'The opening is sparkling rather than sharp: mandarin and pear give a juicy brightness, mint and ginger add a cool lift, and then orange blossom softens everything into a clean floral heart. The musk dry-down stays close and elegant instead of turning powdery or harsh.',
          'It reads "well-dressed" without trying. Office, meetings, dinners, Eid visits — this is the one you wear when you want to smell expensive and put-together, not loud.',
        ],
      },
      {
        h: 'Is it worth the higher price?',
        p: [
          'Compare honestly: Hawas Ice starts at ৳195 and Island Dreams at ৳180 — both excellent fresh scents. Art of Universe at ৳250 (3ml) costs more because the full bottle costs more, and the blend is smoother and more distinctive.',
          'If you wear perfume daily and want a signature that does not smell like everyone else, the premium is fair — especially in 10ml (৳649) or 15ml (৳909), where the cost per spray drops. If you just want a fresh daily scent on a budget, start with Island Dreams or Nautica Voyage and upgrade later.',
        ],
      },
      {
        h: 'Prices and how to test it',
        p: [
          'Art of Universe at ScentHabit: 3ml ৳250, 5ml ৳380, 10ml ৳649, 15ml ৳909, 30ml ৳1,819. A 3ml decant is about 30–45 sprays — a full week to decide if the premium feel is worth it on your skin.',
          'Cash on Delivery nationwide: ৳70 inside Dhaka, ৳130 outside. Add a second small decant and the bundle deal takes 5% off both automatically.',
        ],
      },
    ],
    products: ['lattafa-art-of-universe', 'khadlaj-island-dreams', 'rasasi-hawas-ice'],
  },
  {
    slug: 'best-office-perfumes-for-men-in-bangladesh',
    title: 'Best Office Perfumes for Men in Bangladesh',
    shortTitle: 'Best Office Perfumes for Men',
    description: 'Office-safe perfumes for men in Bangladesh — Nautica Voyage, Hawas Ice, Mandarin Sky and Vulcan Feu decants from ৳160. Clean, professional, COD.',
    category: 'Buying Guide',
    date: '2026-12-17',
    readMins: 4,
    image: '/products/nautica-voyage-edt.jpg',
    intro: [
      'Office perfume has one job: make you smell clean and professional without announcing you to the whole floor. In Bangladesh, add heat, humidity and a commute — the scent has to survive all three and still be polite at 4pm.',
      'These four decants from ScentHabit cover the office spectrum, from safe and classic to warm and confident. All hand-poured from original bottles, from ৳160, Cash on Delivery nationwide.',
    ],
    sections: [
      {
        h: 'The office four',
        p: ['Pick by your workplace and your style:'],
        list: [
          'Nautica Voyage EDT (from ৳160) — green leaves, apple, lotus and cedar. The safest office scent we sell: fresh, clean, impossible to offend. Perfect first office perfume.',
          'Rasasi Hawas Ice (from ৳195) — frosted apple, plum and clean musk. Fresh with personality; professional in meetings, still compliment-friendly after work.',
          'Armaf Odyssey Mandarin Sky (from ৳185) — mandarin over caramel and tonka. Warmer and sweeter; spray lightly (2 sprays) and it reads confident, not loud. Great for client-facing days.',
          'French Avenue Vulcan Feu (from ৳210) — mango, ginger, lemon, jasmine and cedar. The boldest of the four; for creative offices and days you want to be noticed. One to two sprays only.',
        ],
      },
      {
        h: 'Office spraying rules',
        p: [
          'Two to three sprays maximum: chest and one side of the neck. In an air-conditioned office, scent projects further than you think — if you can smell yourself strongly after an hour, you sprayed too much.',
          'Keep a 5ml decant at your desk or in your bag for a single refresh spray after lunch instead of starting the day over-sprayed. Fresh scents fade in humidity; a top-up beats a blast.',
        ],
      },
      {
        h: 'Build a work-week set',
        p: [
          'Two small decants (3ml/5ml) get 5% off automatically in the cart, three or more get 10% off — an easy way to rotate a safe scent and a confident scent through the week. Coupon SC10 also exists; the bigger discount wins.',
          'Delivery is Cash on Delivery: ৳70 inside Dhaka district, ৳130 anywhere else in Bangladesh. Smell better. Live better. — starting at your desk.',
        ],
      },
    ],
    products: ['nautica-voyage-edt-mxpzkjrm', 'rasasi-hawas-ice', 'armaf-odyssey-mandarin-sky', 'french-avenue-vulcan-feu'],
  },
];

export const articleBySlug = (slug) => ARTICLES.find((a) => a.slug === slug);
