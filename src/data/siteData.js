// Verified Unsplash photography for Kerala Trip Buddy
const PHOTO = {
  munnar1: 'photo-1673118857603-6ded0315bc4f',
  munnar2: 'photo-1715836935146-fc56aa4aa95e',
  munnar3: 'photo-1693502302178-55406fce4005',
  alleppey1: 'photo-1593693411515-c20261bcad6e',
  alleppey2: 'photo-1677475455506-1e429162f44f',
  alleppey3: 'photo-1593693397690-362cb9666fc2',
  varkala1: 'photo-1697193375091-f9bfe3d7ed7b',
  varkala2: 'photo-1621788546583-7ecc391343f6',
  kovalam1: 'photo-1576748135861-f254c1582530',
  kovalam2: 'photo-1621338318169-c6f87f8913c1',
  kochi1: 'photo-1731436137440-ac26f58b0c47',
  kochi2: 'photo-1679022578185-c5df8eaa01df',
  wayanad1: 'photo-1691342538271-5a97b7c1c089',
  wayanad2: 'photo-1630938819488-ba7d1440d48b',
  athirappilly1: 'photo-1771837099655-7cfa1649af3d',
  athirappilly2: 'photo-1633037499870-d105eb8b1daf',
  kathakali1: 'photo-1776736708415-6aa6b6aff4ea',
  kathakali2: 'photo-1691075204914-2185dd50eb9b',
  kerala1: 'photo-1602216056096-3b40cc0c9944',
  kerala2: 'photo-1783068293579-ef1c7fe73eb9',
}

const HERO = '?auto=format&fit=crop&w=1600&q=78&fm=webp'
const CARD = '?auto=format&fit=crop&w=900&q=75&fm=webp'
const THUMB = '?auto=format&fit=crop&w=480&q=72&fm=webp'
const photo = (key, size = CARD) => `https://images.unsplash.com/${PHOTO[key]}${size}`

// Real guest portraits (kept small, query-free stable face avatars)
const AVATARS = 'https://framerusercontent.com/images/'

export const trustAvatars = [
  `${AVATARS}ofCbXUFTqk77oM1uWIyuCDUZGQ.webp?width=160&height=160`,
  `${AVATARS}erAP50Gj65pTWM1TMCLebtyfPKo.webp?width=160&height=168`,
  `${AVATARS}swKT4kCMH3kWi6zsAyZZWiLvyMc.webp?width=160&height=160`,
]

export const heroSlides = [
  {
    title: 'Munnar',
    popular: true,
    link: '/destinations/munnar',
    category: 'Misty Tea Hills Above The Western Ghats',
    tagline: 'Misty Tea Hills Above The Western Ghats',
    image: photo('munnar1', HERO),
  },
  {
    title: 'Alleppey',
    popular: true,
    link: '/destinations/alleppey',
    category: 'Houseboats Drifting Through Palm Backwaters',
    tagline: 'Houseboats Drifting Through Palm Backwaters',
    image: photo('alleppey1', HERO),
  },
  {
    title: 'Varkala',
    popular: false,
    link: '/destinations/varkala',
    category: 'Red Laterite Cliffs And Arabian Sea Waves',
    tagline: 'Red Laterite Cliffs And Arabian Sea Waves',
    image: photo('varkala1', HERO),
  },
  {
    title: 'Wayanad',
    popular: true,
    link: '/destinations/wayanad',
    category: 'Cloud Forests, Coffee Estates And Cool Peaks',
    tagline: 'Cloud Forests, Coffee Estates And Cool Peaks',
    image: photo('wayanad1', HERO),
  },
  {
    title: 'Kovalam',
    popular: true,
    link: '/destinations/kovalam',
    category: 'Golden Lighthouse Shores And Warm Sunsets',
    tagline: 'Golden Lighthouse Shores And Warm Sunsets',
    image: photo('kovalam1', HERO),
  },
]

export const heroTrust = {
  count: '12k+ guests',
  quote: 'Thousands of couples, families and friends have discovered God’s Own Country with verified local hosts.',
  avatars: trustAvatars,
}

export const destinations = [
  {
    slug: 'munnar',
    name: 'Munnar',
    subtitle: 'Misty Tea Hills Above The Western Ghats',
    region: 'Idukki, Kerala',
    image: photo('munnar1'),
    alt: 'Terraced green tea plantations and misty hills in Munnar, Kerala',
    description: 'Rolling tea estates, cool mountain air and mist drifting over the Western Ghats. Munnar is Kerala’s highland escape for slow walks through tea gardens, sunrise viewpoints and cosy hill stays.',
    highlights: ['Kolukkumalai sunrise and tea trails', 'Eravikulam National Park', 'Verified estate stays with valley views'],
    startingPrice: '₹11,500',
  },
  {
    slug: 'alleppey',
    name: 'Alleppey',
    subtitle: 'Houseboats Drifting Through Palm Backwaters',
    region: 'Alappuzha, Kerala',
    image: photo('alleppey1'),
    alt: 'Traditional Kerala houseboat on the palm-fringed backwaters of Alleppey',
    description: 'Drift past palm-lined canals, village jetties and vast Vembanad Lake on a private houseboat. Alleppey is the heart of Kerala backwaters, with freshly cooked Sadya meals served on deck.',
    highlights: ['Private Alleppey houseboat cruises', 'Nehru Trophy Boat Race village', 'Vembanad lakeside verified stays'],
    startingPrice: '₹14,900',
  },
  {
    slug: 'wayanad',
    name: 'Wayanad',
    subtitle: 'Cloud Forests, Coffee Estates And Cool Peaks',
    region: 'Wayanad, Kerala',
    image: photo('wayanad1'),
    alt: 'Lush green hills and coffee estates in Wayanad, Kerala',
    description: 'Forest-clad peaks, spice and coffee plantations, giant waterfalls and quiet tribal heritage. Wayanad is made for travellers who want nature, trekking and unhurried mornings in the hills.',
    highlights: ['Edakkal Caves and Soochipara Falls', 'Coffee estate and spice walks', 'Banasura Sagar dam views'],
    startingPrice: '₹13,400',
  },
  {
    slug: 'fort-kochi',
    name: 'Fort Kochi',
    subtitle: 'Chinese Fishing Nets, Spice Lanes And Heritage',
    region: 'Ernakulam, Kerala',
    image: photo('kochi1'),
    alt: 'Historic Fort Kochi waterfront and Chinese fishing nets in Kerala',
    description: 'A sea-facing heritage quarter of colonial bungalows, art cafés, spice warehouses and the iconic Chinese fishing nets. Fort Kochi is also the best base for an authentic Kathakali performance.',
    highlights: ['Chinese fishing nets at sunset', 'Kathakali and Kalaripayattu evenings', 'Mattancherry spice market walks'],
    startingPrice: '₹8,900',
  },
  {
    slug: 'varkala',
    name: 'Varkala',
    subtitle: 'Red Laterite Cliffs And Arabian Sea Waves',
    region: 'Thiruvananthapuram, Kerala',
    image: photo('varkala1'),
    alt: 'Red laterite cliffs overlooking the Arabian Sea at Varkala Beach, Kerala',
    description: 'Dramatic red laterite cliffs rise straight above the Arabian Sea, with cliffside cafés, the sacred Papanasam Beach and golden evenings that invite you to stay a little longer.',
    highlights: ['Papanasam cliff and beach walks', 'Janardanaswamy Temple', 'Cliffside verified homestays'],
    startingPrice: '₹9,800',
  },
  {
    slug: 'kovalam',
    name: 'Kovalam',
    subtitle: 'Golden Lighthouse Shores And Warm Sunsets',
    region: 'Thiruvananthapuram, Kerala',
    image: photo('kovalam1'),
    alt: 'Golden sunset over Kovalam Lighthouse Beach in Kerala',
    description: 'Three crescent beaches, a historic lighthouse and gentle Arabian Sea swells. Kovalam pairs easy beach days with Ayurvedic rituals and some of Kerala’s most memorable sunsets.',
    highlights: ['Lighthouse Beach sunset views', 'Ayurvedic wellness and beach cafés', 'Family-friendly verified resorts'],
    startingPrice: '₹10,200',
  },
]

export const tours = [
  {
    slug: 'alleppey-luxury-houseboat-escape',
    title: 'Alleppey Luxury Houseboat Escape',
    subtitle: 'Houseboats Drifting Through Palm Backwaters',
    category: 'BACKWATERS',
    price: '₹14,900',
    nights: '2 nights',
    destinationSlug: 'alleppey',
    image: photo('alleppey2'),
    description: 'Two nights aboard a private, verified houseboat on Vembanad Lake with a personal crew, freshly prepared Kerala meals, sunset village walks and all fees shown upfront in rupees.',
  },
  {
    slug: 'munnar-tea-valley-and-cloud-walk',
    title: 'Munnar Tea Valley & Cloud Walk',
    subtitle: 'Misty Tea Hills Above The Western Ghats',
    category: 'HILLS',
    price: '₹11,500',
    nights: '3 nights',
    destinationSlug: 'munnar',
    image: photo('munnar2'),
    description: 'Three nights among terraced tea valleys, with guided plantation walks, Eravikulam sunrise visits and a warm verified estate stay tucked into the cool Munnar hills.',
  },
  {
    slug: 'varkala-cliffside-slow-escape',
    title: 'Varkala Cliffside Slow Escape',
    subtitle: 'Red Laterite Cliffs And Arabian Sea Waves',
    category: 'BEACH',
    price: '₹9,800',
    nights: '3 nights',
    destinationSlug: 'varkala',
    image: photo('varkala1'),
    description: 'Unhurried days above the Arabian Sea with a cliffside homestay, Papanasam Beach mornings, local seafood suppers and space to do exactly as much or as little as you like.',
  },
  {
    slug: 'fort-kochi-heritage-and-kathakali',
    title: 'Fort Kochi Heritage & Kathakali',
    subtitle: 'Chinese Fishing Nets, Spice Lanes And Heritage',
    category: 'CULTURE',
    price: '₹8,900',
    nights: '2 nights',
    destinationSlug: 'fort-kochi',
    image: photo('kochi1'),
    description: 'Two nights in Fort Kochi’s heritage quarter with a guided spice-market walk, Chinese fishing nets at sunset and front-row seats to an authentic Kathakali performance.',
  },
  {
    slug: 'wayanad-mist-and-coffee-retreat',
    title: 'Wayanad Mist & Coffee Retreat',
    subtitle: 'Cloud Forests, Coffee Estates And Cool Peaks',
    category: 'NATURE',
    price: '₹13,400',
    nights: '3 nights',
    destinationSlug: 'wayanad',
    image: photo('wayanad1'),
    description: 'Three nights in a verified coffee estate retreat with forest walks, Soochipara Falls, Edakkal Caves and slow evenings under Wayanad’s cool mountain skies.',
  },
  {
    slug: 'athirappilly-falls-and-rainforest-drive',
    title: 'Athirappilly Falls & Rainforest Drive',
    subtitle: 'Thundering Waterfalls And Chalakudy Rainforests',
    category: 'NATURE',
    price: '₹7,600',
    nights: '2 nights',
    destinationSlug: 'munnar',
    image: photo('athirappilly1'),
    description: 'A two-night nature drive from Kochi into the Chalakudy rainforest, centred on the majestic Athirappilly Falls, riverside viewpoints and locally hosted forest-edge stays.',
  },
  {
    slug: 'kovalam-lighthouse-beach-break',
    title: 'Kovalam Lighthouse Beach Break',
    subtitle: 'Golden Lighthouse Shores And Warm Sunsets',
    category: 'BEACH',
    price: '₹10,200',
    nights: '3 nights',
    destinationSlug: 'kovalam',
    image: photo('kovalam1'),
    description: 'Three nights by Lighthouse Beach with sunrise swims, optional Ayurvedic treatments, authentic Kerala dinners and a verified seaside stay planned around your pace.',
  },
  {
    slug: 'kumarakom-sunset-canoe-stay',
    title: 'Kumarakom Sunset Canoe Stay',
    subtitle: 'Birdsong, Backwaters And Quiet Village Canals',
    category: 'BACKWATERS',
    price: '₹15,800',
    nights: '2 nights',
    destinationSlug: 'alleppey',
    image: photo('kerala1'),
    description: 'Two nights beside the Kumarakom bird sanctuary with a guided sunset canoe through narrow village canals, traditional Kerala hospitality and a lakeside verified resort.',
  },
]

export const events = [
  {
    slug: 'nehru-trophy-boat-race',
    title: 'Nehru Trophy Boat Race',
    category: 'Boat Race',
    location: 'Alappuzha, Kerala',
    date: 'Aug 8, 2027',
    description: 'Watch towering snake boats thunder across Punnamada Lake during Kerala’s most celebrated backwater regatta, with verified lakeside stays and guide arrangements included.',
    price: '₹12,500',
    recommended: true,
    thumb: photo('alleppey3', THUMB),
    bg: photo('kerala2', HERO),
  },
  {
    slug: 'thrissur-pooram-festival',
    title: 'Thrissur Pooram Festival',
    category: 'Cultural Festival',
    location: 'Thrissur, Kerala',
    date: 'Apr 18, 2027',
    description: 'Experience the grand temple festival of Thrissur Pooram with caparisoned elephants, percussion ensembles and dazzling fireworks, hosted with comfortable verified accommodation.',
    price: '₹14,200',
    recommended: true,
    thumb: photo('kathakali2', THUMB),
    bg: photo('kathakali1', HERO),
  },
  {
    slug: 'onam-harvest-and-sadya-week',
    title: 'Onam Harvest & Sadya Week',
    category: 'Harvest Festival',
    location: 'Kochi, Kerala',
    date: 'Sep 12, 2027',
    description: 'Celebrate Onam with floral Pookalam designs, traditional Sadya feasts on banana leaves, folk performances and warm homestay hospitality around Kochi.',
    price: '₹11,900',
    recommended: false,
    thumb: photo('kochi2', THUMB),
    bg: photo('kochi1', HERO),
  },
  {
    slug: 'munnar-tea-and-bloom-trails',
    title: 'Munnar Tea & Bloom Trails',
    category: 'Nature Festival',
    location: 'Munnar, Kerala',
    date: 'Oct 22, 2027',
    description: 'Walk cool highland tea trails when the neelakurinji and hill blooms colour the Western Ghats, with guided estate visits and misty sunrise viewpoints.',
    price: '₹10,800',
    recommended: false,
    thumb: photo('munnar3', THUMB),
    bg: photo('munnar1', HERO),
  },
  {
    slug: 'varkala-coastal-music-retreat',
    title: 'Varkala Coastal Music Retreat',
    category: 'Beach Festival',
    location: 'Varkala, Kerala',
    date: 'Dec 18, 2027',
    description: 'Acoustic evening sessions above the red cliffs of Varkala, paired with sea-breeze mornings, local artisan stalls and verified cliffside stays.',
    price: '₹9,500',
    recommended: false,
    thumb: photo('varkala2', THUMB),
    bg: photo('kovalam2', HERO),
  },
]

export const whyKerala = [
  {
    number: '01',
    title: 'Flexible Bookings',
    body: 'Change or cancel up to 48 hours before check-in, so your Kerala plans can shift with the weather, flights or family schedules.',
  },
  {
    number: '02',
    title: 'Honest Rupee Pricing',
    body: 'See the complete price in INR for your whole party upfront, with no hidden fees or surprise charges at checkout.',
  },
  {
    number: '03',
    title: 'Verified Local Hosts',
    body: 'Every homestay, houseboat and resort partner is ID-checked and reviewed by real guests across all 14 Kerala districts.',
  },
  {
    number: '04',
    title: '24/7 Buddy Support',
    body: 'Reach a real person any time, from your first inquiry to check-out and every backwater evening in between.',
  },
]

export const whyKeralaImage = {
  src: photo('munnar3'),
  alt: 'Misty terraced tea hills and forested valleys in Munnar, Kerala',
}

export const whoWeAre = {
  pill: 'Hosts verified across all 14 districts',
  badge: 'Hosts verified across all 14 districts',
  title: 'Made for Kerala, by people who call it home.',
  paragraphs: [
    'Kerala Trip Buddy began with a simple idea: experiencing God’s Own Country should feel warm, honest and effortless. We know which tea estate serves the best filter coffee, which houseboat crew treats guests like family and which cliffside homestay has the quietest sunrise.',
    'Today we work with verified local hosts from Kasaragod to Kovalam, so couples, families, friends and solo travellers can plan Munnar stays, Alleppey houseboats and Wayanad escapes their own way, with transparent INR pricing and 24/7 Buddy Support.',
  ],
  image: photo('wayanad2'),
  stats: [
    { value: 12, suffix: 'k+', label: 'Happy guests hosted' },
    { value: 14, suffix: '', label: 'Kerala districts covered' },
    { value: 350, suffix: '+', label: 'Verified local hosts' },
  ],
}

export const partners = [
  'Backwater Trails',
  'Malabar Journeys',
  'Spice Coast Guides',
  'Nilgiri Escapes',
  'Muziris Heritage',
  'Kovalam Surf Co',
  'Wayanad Roots',
  'Periyar Safaris',
]

export const howToBook = {
  pill: 'How it works',
  title: 'How to book your Kerala escape',
  subtitleTitle: 'Four easy steps',
  subtitle: 'Booking with Kerala Trip Buddy is simple and transparent. Follow these four steps and you’ll go from idea to confirmed houseboat, homestay or tour in minutes.',
  boardwalk: photo('alleppey1'),
  steps: [
    {
      number: '01',
      title: 'Choose your Kerala escape',
      body: 'Browse backwaters, hill stations, beaches and heritage towns, then pick the stay or tour that fits your group and pace.',
    },
    {
      number: '02',
      title: 'Check availability',
      body: 'Select your dates and guest count. We show live availability and the full price in INR upfront.',
    },
    {
      number: '03',
      title: 'Reserve securely',
      body: 'Confirm with UPI, card or net banking and a flexible policy. Change or cancel up to 48 hours before check-in.',
    },
    {
      number: '04',
      title: 'Get confirmed',
      body: 'Receive your confirmation by email with host details, pickup information and your complete Kerala itinerary.',
    },
  ],
}

export const testimonialAvatars = [
  `${AVATARS}GfHsHhttW2BNpmaACYRRSl2sg6I.jpg?width=160&height=160`,
  `${AVATARS}0SZI8xmU4fpltyhwW5PtttMjo.jpg?width=160&height=168`,
  `${AVATARS}y6MNDCV469eW3jN7FheYmOwMg.jpg?width=160&height=160`,
]

export const testimonialsLeft = [
  {
    name: 'Ananya & Rohan Menon',
    meta: 'Couple · Alleppey',
    tag: 'Honeymoon',
    quote: 'Our houseboat crew on Vembanad Lake cooked the most incredible Sadya and quietly slipped past the busiest jetties at sunrise. The INR price was exactly what we were quoted, with zero surprises.',
    avatar: testimonialAvatars[0],
  },
  {
    name: 'The Deshmukh Family',
    meta: 'Family of five · Munnar',
    tag: 'Family trip',
    quote: 'Travelling with parents and two kids, flexibility mattered most. When our flight shifted, our Munnar estate stay moved dates in two minutes at no extra cost.',
    avatar: testimonialAvatars[1],
  },
  {
    name: 'Arjun Nair',
    meta: 'Solo traveler · Wayanad',
    tag: 'Solo escape',
    quote: 'I wanted quiet coffee estates and forest walks rather than a crowded itinerary. My Wayanad host felt like a friend, and 24/7 Buddy Support answered every small question.',
    avatar: testimonialAvatars[2],
  },
]

export const testimonialsRight = [
  {
    name: 'Priya, Meera & friends',
    meta: 'Group of six · Fort Kochi',
    tag: 'Friends reunion',
    quote: 'Six of us in a restored Fort Kochi heritage homestay, with filter coffee waiting on the veranda and a Kathakali evening arranged for the same night. Effortless from start to finish.',
    avatar: testimonialAvatars[0],
  },
  {
    name: 'Daniel & Sophie Brooks',
    meta: 'Couple · Varkala',
    tag: 'Cliffside getaway',
    quote: 'We came for two nights in Varkala and stayed four. The cliffside homestay was verified, spotless and steps from Papanasam Beach. Everything was explained clearly in rupees before we booked.',
    avatar: testimonialAvatars[1],
  },
  {
    name: 'Lakshmi & Vikram Rao',
    meta: 'Three generations · Kovalam',
    tag: 'Family reunion',
    quote: 'Three generations under one roof by Lighthouse Beach, and every host went out of their way for us. Flexible cancellation made planning with a big family genuinely relaxing.',
    avatar: testimonialAvatars[2],
  },
]

export const centerReelPhotos = [
  { src: photo('kerala1', THUMB), alt: 'Palm-lined Kerala backwaters at golden hour' },
  { src: photo('munnar1', THUMB), alt: 'Misty tea hills in Munnar, Kerala' },
  { src: photo('kathakali1', THUMB), alt: 'Traditional Kathakali performance in Kerala' },
  { src: photo('varkala1', THUMB), alt: 'Varkala cliffs above the Arabian Sea' },
  { src: photo('athirappilly1', THUMB), alt: 'Athirappilly waterfalls in the Kerala rainforest' },
]

export const faqs = [
  {
    question: 'What is the best time to visit Kerala?',
    answer: 'October to March is the most popular window for Munnar, Wayanad, Alleppey and the beaches, with pleasant temperatures and calm backwaters. April to June brings the Thrissur Pooram and temple festival season, while the monsoon months of June to September are lush, quiet and ideal for Ayurveda and lower rates.',
  },
  {
    question: 'How do I book an Alleppey houseboat?',
    answer: 'Choose a houseboat package on our Alleppey page, share your dates and guest count, and we confirm availability with a verified local operator. Every quote includes the boat, captain, crew, meals and listed sightseeing in INR, with no hidden charges.',
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept UPI, major credit and debit cards, and net banking. You can pay in full or reserve your Kerala stay with a deposit and settle the balance before departure. All prices are shown in Indian Rupees (₹).',
  },
  {
    question: 'Do you offer group and family packages in Kerala?',
    answer: 'Yes. We create tailored itineraries for families, friends, honeymoons and corporate retreats across Munnar, Wayanad, Alleppey, Varkala and Fort Kochi, with group rates, private transfers and a dedicated trip buddy.',
  },
  {
    question: 'Is it safe to travel in Kerala during the monsoon?',
    answer: 'Yes. The monsoon is one of Kerala’s most beautiful seasons, with green hills and full waterfalls. We suggest hill stations and backwater cruises that suit the weather, share realistic drive times and can reschedule outdoor plans flexibly if heavy rain arrives.',
  },
  {
    question: 'Which airports do you provide transfers from?',
    answer: 'We arrange verified airport transfers from Kochi International Airport (COK), Trivandrum International Airport (TRV) and Calicut International Airport (CCJ), as well as railway station pickups in Ernakulam, Thiruvananthapuram and Kozhikode.',
  },
  {
    question: 'Can you accommodate vegetarian, vegan or traditional Kerala food preferences?',
    answer: 'Absolutely. Houseboats and homestays routinely prepare traditional vegetarian Kerala Sadya, vegan options, Jain-friendly meals and fresh seafood on request. Tell us your dietary preferences when booking and we will confirm them with your host in advance.',
  },
  {
    question: 'What is your cancellation policy?',
    answer: 'Most Kerala stays, houseboats and tours can be changed or cancelled free of charge up to 48 hours before check-in. Event packages with reserved seats may have their own published terms, always shown clearly before you pay.',
  },
]

export const journal = [
  {
    slug: 'dawn-on-a-vembanad-houseboat',
    category: 'STORIES',
    date: 'Dec 18, 2026',
    readTime: '5 min read',
    title: 'Dawn on a Vembanad Houseboat',
    excerpt: 'Before the sun clears the palms, Vembanad Lake sounds like another world — oars, kingfishers and the first filter coffee of the day.',
    image: photo('alleppey3'),
    body: [
      'The best hour on a Kerala houseboat arrives long before breakfast. The lake is flat and silver, the palm fronds are still, and the only sound is the gentle dip of the captain’s oar as he steers away from the jetty.',
      'On the deck, a flask of strong filter coffee appears with banana fritters. Villages wake slowly along the banks: a fisherman casting his net, children walking to the jetty, temple bells carrying across the water.',
      'By mid-morning the backwaters fill with other boats, but those first quiet hours belong entirely to the lake. Ask your host to moor somewhere away from the main channel for the night, and you will wake to kingfishers rather than traffic.',
      'When you book an Alleppey houseboat with Kerala Trip Buddy, tell us you want an early start. Our verified crews know the calm stretches of Vembanad where the sunrise feels unhurried.',
    ],
  },
  {
    slug: 'munnar-tea-trails-beyond-the-viewpoints',
    category: 'GUIDES',
    date: 'Dec 12, 2026',
    readTime: '6 min read',
    title: 'Munnar Tea Trails Beyond the Viewpoints',
    excerpt: 'Skip the crowded railings and walk the quiet estate paths where Munnar’s tea hills, mist and mountain air open up.',
    image: photo('munnar2'),
    body: [
      'Most visitors see Munnar from a car window and a couple of famous viewpoints. The real magic begins when you step onto a tea estate footpath just after the mist lifts.',
      'Rows of tea bushes curve over the ridges like green ribbon, and the air smells faintly of damp earth and leaves. Local guides can explain how the leaves are picked, why shade trees matter and which small estates still welcome walkers.',
      'Start early, carry a light rain jacket and leave the afternoon open. Western Ghats weather changes quickly, and a sudden shower often rewards you with a clean, bright panorama an hour later.',
      'Our verified Munnar estate stays are chosen for exactly this: quiet trails at your doorstep, warm hosts who know the hills, and mornings that never feel rushed.',
    ],
  },
  {
    slug: 'why-local-kerala-hosts-make-every-trip-better',
    category: 'BOOKING',
    date: 'Dec 6, 2026',
    readTime: '4 min read',
    title: 'Why Local Kerala Hosts Make Every Trip Better',
    excerpt: 'A great Kerala host is part guide, part cook and part neighbour — here is why verified local hospitality changes the whole journey.',
    image: photo('kochi1'),
    body: [
      'The difference between visiting Kerala and feeling at home in Kerala is almost always the person who welcomes you. A local host knows which backwater lane is calm at sunset, which beach café makes the best appam and when the temple procession will pass.',
      'Every host in the Kerala Trip Buddy network is ID-checked, visited and reviewed by real guests. That means honest homes, clear rupee pricing and people who take pride in showing off their corner of the state.',
      'Local hospitality also keeps your trip flexible. Plans shift easily when the host is a phone call away — a rainy afternoon can become a cooking session, and a missed ferry can turn into an unplanned village walk.',
      'Whether you are in Fort Kochi, Wayanad or Varkala, choose a verified local stay and leave room for the advice you did not put in your itinerary.',
    ],
  },
]

export const footerContent = {
  ctaImage: photo('kovalam1', HERO),
  ctaBadge: 'Verified stays. Honest INR pricing.',
  ctaTitle: 'Your Kerala Escape Starts Here.',
  ctaBody: 'From Alleppey houseboats to Munnar tea hills, plan, book and explore God’s Own Country with local hosts you can trust.',
  ctaButton: 'Start Planning',
  brandDescription: 'Verified stays, houseboats and handpicked tours across all 14 districts of Kerala, with honest rupee pricing and 24/7 Buddy Support.',
  stayInspired: 'Get Kerala travel guides, seasonal festival alerts and houseboat offers in your inbox every week.',
  copyright: '© 2026 Kerala Trip Buddy. All rights reserved.',
  credit: 'Crafted in God’s Own Country',
  explore: [
    { label: 'Destinations', to: '/destinations' },
    { label: 'Events', to: '/events' },
  ],
  company: [
    { label: 'About Us', to: '/about' },
    { label: 'Journal', to: '/journal' },
    { label: 'Contact', to: '/contact' },
  ],
  legal: [
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms of Service', to: '/terms-of-service' },
  ],
}

export const navLinks = [
  { label: 'Destinations', to: '/destinations' },
  { label: 'Events', to: '/events' },
  { label: 'About', to: '/about' },
  { label: 'Journal', to: '/journal' },
  { label: 'Contact', to: '/contact' },
]
