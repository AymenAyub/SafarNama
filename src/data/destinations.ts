export type DestinationCategory = "Mountains" | "Heritage" | "Nature" | "Coast";

export interface Destination {
  id: string;
  name: string;
  region: string;
  category: DestinationCategory;
  bestSeason: string;
  budgetRangePKR: string;
  highlights: [string, string, string];
  description: string;
  image: string;
  fallbackGradient: string;
  elevationOrEra: string;
  mapCoords: { x: number; y: number };
}

export const CATEGORIES: Array<"All" | DestinationCategory> = [
  "All",
  "Mountains",
  "Heritage",
  "Nature",
  "Coast",
];

export const DESTINATIONS: Destination[] = [
  {
    id: "hunza",
    name: "Hunza Valley",
    region: "Gilgit-Baltistan",
    category: "Mountains",
    bestSeason: "April – October (Apr cherry blossom, Oct golden autumn)",
    budgetRangePKR: "PKR 45,000 – 95,000 (4–5 days)",
    highlights: [
      "Altit & Baltit Forts overlooking terraced apricot orchards",
      "Attabad Lake turquoise boat rides & Passu Cones vistas",
      "Eagle's Nest Duikar sunrise over Rakaposhi (7,788m)",
    ],
    description:
      "A high-altitude Karakoram sanctuary famed for centuries-old stone forts, glacier-fed turquoise waters, and warm Wakhi & Burusho hospitality.",
    image:
      "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #0F5C5B 0%, #1F6E8C 55%, #C45835 100%)",
    elevationOrEra: "2,438 m elevation",
    mapCoords: { x: 438, y: 74 },
  },
  {
    id: "skardu",
    name: "Skardu",
    region: "Baltistan, Gilgit-Baltistan",
    category: "Mountains",
    bestSeason: "May – October",
    budgetRangePKR: "PKR 55,000 – 120,000 (5 days)",
    highlights: [
      "Shangrila & Upper Kachura mirror-still alpine lakes",
      "Deosai Plains—'Land of Giants' at 4,114m",
      "Katpana Cold Desert dunes framed by snow peaks",
    ],
    description:
      "Gateway to the world's highest peaks including K2, where cold desert sand dunes meet glacial lakes and Buddhist rock carvings.",
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #163A5F 0%, #0F5C5B 60%, #D99B43 100%)",
    elevationOrEra: "2,228 m elevation",
    mapCoords: { x: 486, y: 112 },
  },
  {
    id: "fairy-meadows",
    name: "Fairy Meadows",
    region: "Diamer, Gilgit-Baltistan",
    category: "Nature",
    bestSeason: "May – September",
    budgetRangePKR: "PKR 38,000 – 75,000 (3–4 days)",
    highlights: [
      "Unobstructed face-to-face view of Nanga Parbat (8,126m)",
      "Thrilling jeep track from Raikot Bridge & pine forest trek",
      "Stargazing beside Reflection Lake in wooden cottages",
    ],
    description:
      "An alpine meadow perched at 3,300 meters beneath the towering Rupal and Diamir ice walls of Nanga Parbat, the ninth-highest peak on Earth.",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #1E4D3B 0%, #0F5C5B 55%, #E4B34C 100%)",
    elevationOrEra: "3,300 m elevation",
    mapCoords: { x: 422, y: 122 },
  },
  {
    id: "swat",
    name: "Swat Valley",
    region: "Khyber Pakhtunkhwa",
    category: "Nature",
    bestSeason: "March – October (Dec–Feb for Malam Jabba skiing)",
    budgetRangePKR: "PKR 28,000 – 60,000 (3–4 days)",
    highlights: [
      "Kalam cedar forests, Ushu Valley & Mahodand glacial lake",
      "Malam Jabba chairlift & winter ski slopes",
      "Ancient Gandharan stupas at Butkara & Udegram",
    ],
    description:
      "Known as the Switzerland of the East, Swat blends emerald rivers, alpine pine valleys, and two-millennia-old Gandharan Buddhist heritage.",
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #17594A 0%, #3E7B67 55%, #B84A2E 100%)",
    elevationOrEra: "980 – 2,800 m",
    mapCoords: { x: 344, y: 146 },
  },
  {
    id: "neelum-valley",
    name: "Neelum Valley",
    region: "Azad Jammu & Kashmir",
    category: "Nature",
    bestSeason: "April – October",
    budgetRangePKR: "PKR 25,000 – 55,000 (3–4 days)",
    highlights: [
      "Arang Kel hilltop village reached by cable car & forest hike",
      "Ratti Gali alpine lake & Keran riverside cottages",
      "Sharda Peeth ruins above the rushing Neelum River",
    ],
    description:
      "A 144-kilometer emerald corridor of waterfalls, wooden suspension bridges, and misty Himalayan ridges bordering the Neelum River.",
    image:
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #0D5C4E 0%, #2E7D6B 60%, #9E6B13 100%)",
    elevationOrEra: "1,500 – 3,700 m",
    mapCoords: { x: 405, y: 162 },
  },
  {
    id: "taxila",
    name: "Taxila",
    region: "Rawalpindi District, Punjab",
    category: "Heritage",
    bestSeason: "October – March",
    budgetRangePKR: "PKR 6,000 – 15,000 (1–2 days)",
    highlights: [
      "Dharmarajika Stupa & Jaulian hillside Buddhist monastery",
      "Sirkap planned Greco-Bactrian archaeological city",
      "Taxila Museum's world-renowned Gandharan stone sculptures",
    ],
    description:
      "A UNESCO World Heritage crossroads of Persian, Greek, Mauryan, and Gandharan civilizations, less than an hour from Islamabad.",
    image:
      "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #7A4B2A 0%, #B84A2E 55%, #D4A359 100%)",
    elevationOrEra: "6th c. BCE – 5th c. CE",
    mapCoords: { x: 368, y: 196 },
  },
  {
    id: "lahore-fort",
    name: "Lahore Fort & Walled City",
    region: "Lahore, Punjab",
    category: "Heritage",
    bestSeason: "October – March",
    budgetRangePKR: "PKR 15,000 – 35,000 (2–3 days)",
    highlights: [
      "Sheesh Mahal (Palace of Mirrors) & Alamgiri Gate",
      "Wazir Khan Mosque's intricate kashi-kari tilework",
      "Delhi Gate Royal Trail & Food Street rooftop dinners",
    ],
    description:
      "The living Mughal heart of Lahore—a UNESCO labyrinth of mirrored pavilions, carved red sandstone gates, bustling bazaars, and nocturnal chai.",
    image:
      "https://images.unsplash.com/photo-1566438480900-0609be27a4be?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #8F3424 0%, #B84A2E 55%, #E4B34C 100%)",
    elevationOrEra: "16th-century Mughal",
    mapCoords: { x: 404, y: 262 },
  },
  {
    id: "badshahi-mosque",
    name: "Badshahi Mosque",
    region: "Lahore, Punjab",
    category: "Heritage",
    bestSeason: "October – March (golden hour & evening illumination)",
    budgetRangePKR: "PKR 5,000 – 15,000 (half-day to 1 day)",
    highlights: [
      "Monumental red sandstone & marble inlay Mughal courtyard",
      "Four soaring 54-meter octagonal minarets overlooking Hazuri Bagh",
      "Views from Food Street & the tomb of Allama Iqbal",
    ],
    description:
      "Commissioned in 1671 by Emperor Aurangzeb, one of the grandest mosques in the world, glowing crimson at dusk beside Lahore Fort.",
    image:
      "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #6E251B 0%, #B84A2E 58%, #E4B34C 100%)",
    elevationOrEra: "Completed 1673 CE",
    mapCoords: { x: 394, y: 274 },
  },
  {
    id: "mohenjo-daro",
    name: "Mohenjo-daro",
    region: "Larkana, Sindh",
    category: "Heritage",
    bestSeason: "November – February",
    budgetRangePKR: "PKR 18,000 – 40,000 (2 days)",
    highlights: [
      "The Great Bath & remarkably engineered brick drainage grid",
      "Citadel mound & Buddhist stupa overlooking the Indus plains",
      "Site museum housing Indus Valley seals & Bronze Age artifacts",
    ],
    description:
      "A 4,500-year-old UNESCO metropolis of the Indus Valley Civilization showcasing Bronze Age urban planning, granaries, and baked-brick streets.",
    image:
      "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #7E4826 0%, #A96E36 55%, #0F5C5B 100%)",
    elevationOrEra: "c. 2500 BCE",
    mapCoords: { x: 248, y: 468 },
  },
  {
    id: "karachi-coast",
    name: "Karachi Coast (Clifton & Hawke's Bay)",
    region: "Karachi, Sindh",
    category: "Coast",
    bestSeason: "November – March",
    budgetRangePKR: "PKR 12,000 – 35,000 (1–2 days)",
    highlights: [
      "Hawke's Bay & Sandspit beaches—green sea turtle nesting shores",
      "Churna Island snorkeling & Mubarak Village fishing coves",
      "Clifton Promenade, Abdullah Shah Ghazi Shrine & Port Grand",
    ],
    description:
      "Where the Arabian Sea meets Pakistan's bustling metropolis—golden coastal cliffs, tranquil mangrove creeks, and lively seaside evenings.",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    fallbackGradient:
      "linear-gradient(135deg, #0D4B59 0%, #177E89 55%, #D98A4E 100%)",
    elevationOrEra: "Arabian Sea Coast",
    mapCoords: { x: 222, y: 586 },
  },
];

export interface TravelStat {
  label: string;
  value: number;
  suffix: string;
  detail: string;
}

export const TRAVEL_STATS: TravelStat[] = [
  {
    label: "Curated Destinations",
    value: 10,
    suffix: "",
    detail: "From 8,000m peaks to Arabian Sea coves",
  },
  {
    label: "UNESCO World Heritage",
    value: 6,
    suffix: "+",
    detail: "Taxila, Lahore Fort, Mohenjo-daro & more",
  },
  {
    label: "8,000m+ Himalayan & Karakoram Peaks",
    value: 5,
    suffix: "",
    detail: "Including K2 & Nanga Parbat",
  },
  {
    label: "Years of Living History",
    value: 4500,
    suffix: "+",
    detail: "Indus Valley, Gandhara & Mughal eras",
  },
];

export interface TravelTip {
  id: string;
  tag: "Safety" | "Etiquette" | "Packing" | "Money & Transit" | "Food";
  title: string;
  quote: string;
  author: string;
  region: string;
}

export const TRAVEL_TIPS: TravelTip[] = [
  {
    id: "tip-cash",
    tag: "Money & Transit",
    title: "Carry Cash Beyond Major Cities",
    quote:
      "ATMs work in Islamabad, Lahore, Karachi, and Gilgit, but Hunza, Fairy Meadows, and Neelum guesthouses strongly prefer PKR cash. Keep small denominations for jeeps and chai stops.",
    author: "Tariq M. · Overland Driver",
    region: "Karakoram Highway",
  },
  {
    id: "tip-etiquette",
    tag: "Etiquette",
    title: "Modest Dress & Photo Permission",
    quote:
      "Pack a light scarf or shawl for heritage mosques like Badshahi and Wazir Khan. Always ask with a smile before photographing locals—especially in mountain villages.",
    author: "Ayesha K. · Cultural Guide",
    region: "Lahore & Swat",
  },
  {
    id: "tip-mountain-safety",
    tag: "Safety",
    title: "Build Buffer Days in the North",
    quote:
      "Skardu flights and Karakoram mountain passes depend on clear skies. Keep one flexible buffer day at the end of northern itineraries so you never miss your flight home.",
    author: "Zain R. · Trekking Lead",
    region: "Skardu & Diamer",
  },
  {
    id: "tip-food",
    tag: "Food",
    title: "Drink Bottled Water & Try Regional Specialties",
    quote:
      "Stick to sealed bottled or boiled water on the road, and don't skip Hunza chapshuro, Swat river trout, Lahore's Gawalmandi nihari, or Karachi's Burns Road biryani.",
    author: "Sana F. · Food Chronicler",
    region: "Nationwide",
  },
  {
    id: "tip-packing",
    tag: "Packing",
    title: "Layer Up Even in July",
    quote:
      "Lahore or Mohenjo-daro can be warm while Fairy Meadows or Deosai drops near freezing after sunset. Pack breathable cotton plus a windproof fleece and sunscreen.",
    author: "Hamza S. · Mountain Photographer",
    region: "Deosai & Nanga Parbat",
  },
];
