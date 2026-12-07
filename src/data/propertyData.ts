import { PROJECT_MEDIA } from './projectAssets';

export const ASSET_IMAGES = {
  livingRoom: '/src/assets/images/showflat_living_room_1796593439449.jpg',
  masterBedroom: '/src/assets/images/showflat_master_bedroom_1796593440920.jpg',
  modularKitchen: '/src/assets/images/showflat_modular_kitchen_1796593441891.jpg',
  clubhousePool: '/src/assets/images/clubhouse_pool_dusk_1796593441821.jpg',
  gardenCourt: '/src/assets/images/township_garden_court_1796593442571.jpg',
  heroOasis: PROJECT_MEDIA.heroOasis,
  aerialSevenTowers: PROJECT_MEDIA.aerialSevenTowers,
  clubhouseEvening: PROJECT_MEDIA.clubhouseEvening,
  podiumTopDown: PROJECT_MEDIA.podiumTopDown,
  courtyardGarden: PROJECT_MEDIA.courtyardGarden,
  clubhouseDay: PROJECT_MEDIA.clubhouseDay,
  officialLogo: PROJECT_MEDIA.officialLogo,
  emblemGold: PROJECT_MEDIA.emblemGold,
  floorPlanPdf: PROJECT_MEDIA.floorPlanPdf,
} as const;

/**
 * Centralized WhatsApp Concierge configuration.
 * Add digits with country code (e.g. '9198XXXXXXXX') once ready to connect directly to WhatsApp.
 */
export const WHATSAPP_CONCIERGE_CONFIG = {
  phoneNumber: '',
  brandName: 'Mohak Garden City',
  defaultGreeting:
    'Hello Mohak Garden City Team, I would like to receive official floor plans, pricing, and Grand Launch offers for 1, 2 & 3 BHK residences in Virar East.',
} as const;

export const PROJECT_HIGHLIGHTS = [
  {
    index: '01',
    title: 'Gated Community with 7 Elegant Towers',
    detail: 'Seven architectural wings arranged across an approx. 16-acre land parcel with controlled boulevard entry.',
  },
  {
    index: '02',
    title: 'Iconic 22-Storey Residences',
    detail: 'Elevated skyline proportions offering unobstructed views across Virar East greenery and landscaped podium lawns.',
  },
  {
    index: '03',
    title: 'World-Class Lifestyle Amenities',
    detail: 'Double-height clubhouse, reflective fountain cascade, turf sports court, amphitheatre, gazebo, and kids play park.',
  },
  {
    index: '04',
    title: 'Smartly Planned Maximum Space Homes',
    detail: 'Efficient 1, 2 & 3 BHK layouts engineered for zero wasted passage space, dual balconies, and natural cross-ventilation.',
  },
  {
    index: '05',
    title: 'Peaceful Residential Neighborhood',
    detail: 'Set off Virar East amid tranquil green surroundings while staying minutes from the city pulse.',
  },
  {
    index: '06',
    title: 'Excellent Daily Connectivity',
    detail: 'Walking distance to D-Mart, rapid access to McDonald’s, Croma, and approximately 2 minutes from Virar Railway Station.',
  },
] as const;

export const PROJECT_GALLERY_ITEMS = [
  {
    id: 'seven-towers',
    title: '7 Iconic 22-Storey Towers',
    subtitle: 'Aerial 16-Acre Township Master View',
    image: ASSET_IMAGES.aerialSevenTowers,
    span: 'lg:col-span-7',
  },
  {
    id: 'clubhouse-evening',
    title: 'Evening Clubhouse & Fountain Cascade',
    subtitle: 'Illuminated Double-Height Pavilion at Dusk',
    image: ASSET_IMAGES.clubhouseEvening,
    span: 'lg:col-span-5',
  },
  {
    id: 'podium-topdown',
    title: 'Podium Sports, Amphitheatre & Play Park',
    subtitle: 'Top-Down Lifestyle & Recreation Deck',
    image: ASSET_IMAGES.podiumTopDown,
    span: 'lg:col-span-4',
  },
  {
    id: 'courtyard-garden',
    title: 'Stepping-Stone Botanical Courtyard',
    subtitle: 'Vehicle-Free Family Garden Promenade',
    image: ASSET_IMAGES.courtyardGarden,
    span: 'lg:col-span-4',
  },
  {
    id: 'clubhouse-day',
    title: 'Sunlit Clubhouse Terrace & Water Court',
    subtitle: 'Upper Viewing Deck & Reflective Pool',
    image: ASSET_IMAGES.clubhouseDay,
    span: 'lg:col-span-4',
  },
] as const;

export interface TowerSpec {
  id: string;
  name: string;
  subtitle: string;
  floors: number;
  configurations: string;
  facing: string;
  startingPrice: string;
  possession: string;
  highlight: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  rotationY: number;
}

// 7 Iconic 22-Storey Towers arranged in the grand perimeter crescent enclosing the central oasis lawns & unobstructed resort pool
export const TOWNSHIP_TOWERS: TowerSpec[] = [
  {
    id: 'tower-a',
    name: 'Tower A — Aura',
    subtitle: 'West Courtyard & Pool View Wing',
    floors: 22,
    configurations: '1 BHK & 2 BHK',
    facing: 'East · Resort Pool & Central Lawn',
    startingPrice: '₹33.90 L*',
    possession: 'Grand Launch',
    highlight: 'Commanding views over the illuminated turquoise resort pool, terraced clubhouse pavilion, and manicured southern oval lawn.',
    x: -24.0,
    z: -1.5,
    width: 5.5,
    depth: 5.0,
    height: 22.5,
    rotationY: 0.04,
  },
  {
    id: 'tower-b',
    name: 'Tower B — Verdant',
    subtitle: 'North-West Botanical Crescent Wing',
    floors: 22,
    configurations: '1 BHK & 2 BHK',
    facing: 'South-East · Grand Central Oval Lawns',
    startingPrice: '₹33.90 L*',
    possession: 'Grand Launch',
    highlight: 'Sweeping panoramic balconies overlooking both illuminated central oval lawns and stepped courtyard gardens.',
    x: -17.5,
    z: -15.5,
    width: 5.8,
    depth: 5.2,
    height: 23.0,
    rotationY: 0.05,
  },
  {
    id: 'tower-c',
    name: 'Tower C — Solis',
    subtitle: 'North-West Skyline Crescent Wing',
    floors: 22,
    configurations: '2 BHK & 3 BHK',
    facing: 'South · Central Meadow & Horizon',
    startingPrice: '₹60.00 L*',
    possession: 'Grand Launch',
    highlight: 'Elevated northern skyline residences capturing golden sunset views across Virar and the oasis courtyards.',
    x: -6.2,
    z: -21.5,
    width: 5.8,
    depth: 5.2,
    height: 23.5,
    rotationY: 0.02,
  },
  {
    id: 'tower-d',
    name: 'Tower D — Crest',
    subtitle: 'North-Center Crown Wing',
    floors: 22,
    configurations: '1 BHK & 2 BHK',
    facing: 'South · Full 16-Acre Oasis Axis',
    startingPrice: '₹33.90 L*',
    possession: 'Grand Launch',
    highlight: 'Positioned on the grand north-south axis framing the twin oval lawns, water pavilion, and arrival avenue.',
    x: 5.8,
    z: -22.0,
    width: 5.8,
    depth: 5.2,
    height: 24.0,
    rotationY: 0,
  },
  {
    id: 'tower-e',
    name: 'Tower E — E-Block',
    subtitle: 'Featured Typical Floor Plan Wing',
    floors: 22,
    configurations: '1, 2 & 3 BHK Residences',
    facing: 'South-West · Twin Lawns & Skyline',
    startingPrice: '₹33.90 L*',
    possession: 'Grand Launch · E-Block',
    highlight: 'Home to our flagship 3 BHK (790+ sq.ft.), 2 BHK (680+ sq.ft.), and 1 BHK layouts with stretcher & passenger lifts.',
    x: 18.8,
    z: -17.5,
    width: 6.0,
    depth: 5.4,
    height: 23.5,
    rotationY: -0.05,
  },
  {
    id: 'tower-f',
    name: 'Tower F — Grove',
    subtitle: 'Eastern Avenue Canopy Wing',
    floors: 22,
    configurations: '2 BHK & 3 BHK',
    facing: 'West · Central Oval Lawn & Pavilion',
    startingPrice: '₹60.00 L*',
    possession: 'Grand Launch',
    highlight: 'Serene east-perimeter elevation with uninterrupted views over the central manicured meadow and lush tree belt.',
    x: 23.2,
    z: -2.0,
    width: 5.8,
    depth: 5.2,
    height: 23.0,
    rotationY: -0.04,
  },
  {
    id: 'tower-g',
    name: 'Tower G — Sovereign',
    subtitle: 'Grand Corner Flagship Tower',
    floors: 22,
    configurations: '2 BHK & 3 BHK',
    facing: 'North-West · Oasis & Boulevard Vista',
    startingPrice: '₹77.50 L*',
    possession: 'Grand Launch',
    highlight: 'Iconic foreground corner 3 BHK residences commanding views over the illuminated boulevard, clubhouse, and pool.',
    x: 19.8,
    z: 13.5,
    width: 5.8,
    depth: 5.2,
    height: 22.5,
    rotationY: -0.03,
  },
];

export interface RoomHotspot {
  id: string;
  label: string;
  dimensions1Bhk: string;
  dimensions2Bhk: string;
  dimensions3Bhk: string;
  summary: string;
  finishes: string[];
  image: string;
  cameraPos1Bhk: [number, number, number];
  target1Bhk: [number, number, number];
  cameraPos2Bhk: [number, number, number];
  target2Bhk: [number, number, number];
  cameraPos3Bhk: [number, number, number];
  target3Bhk: [number, number, number];
}

// Authentic dimensions sourced directly from E-Block Typical Floor Plan PDF
export const SHOW_FLAT_ROOMS: RoomHotspot[] = [
  {
    id: 'living',
    label: 'Living & Dining Lounge',
    dimensions1Bhk: '9\'0" × 16\'9"',
    dimensions2Bhk: '17\'3" × 9\'11"',
    dimensions3Bhk: '12\'3" × 10\'5" + Dining',
    summary: 'Smartly proportioned living and dining spine with dedicated entry foyer and seamless flow onto a breezy sit-out deck.',
    finishes: [
      'Warm vitrified marble-finish flooring across living & dining',
      'Dedicated entrance foyer with privacy sightlines',
      'Wide anodized sliding balcony doors for cross-ventilation',
    ],
    image: ASSET_IMAGES.livingRoom,
    cameraPos1Bhk: [0.4, 2.2, 5.2],
    target1Bhk: [-0.8, 1.0, 0.4],
    cameraPos2Bhk: [0.8, 2.4, 6.2],
    target2Bhk: [-1.0, 1.1, 0.2],
    cameraPos3Bhk: [0.9, 2.5, 6.9],
    target3Bhk: [-0.9, 1.1, 0.2],
  },
  {
    id: 'master',
    label: 'Master Bedroom Suite',
    dimensions1Bhk: '9\'6" × 9\'0"',
    dimensions2Bhk: '13\'9" × 9\'0"',
    dimensions3Bhk: '10\'3" × 9\'0" (×3 Suites)',
    summary: 'Calm private bedrooms engineered for full king/queen furniture clearance, dedicated wardrobe niches, and attached baths.',
    finishes: [
      'Cross-ventilated corner window bays in 2 & 3 BHK suites',
      'Attached master bath (6\'1" × 4\'0") with premium sanitaryware',
      'Concealed AC piping and warm architectural lighting points',
    ],
    image: ASSET_IMAGES.masterBedroom,
    cameraPos1Bhk: [4.2, 2.1, -0.5],
    target1Bhk: [2.4, 0.9, -2.2],
    cameraPos2Bhk: [5.4, 2.2, -0.2],
    target2Bhk: [3.2, 0.95, -2.5],
    cameraPos3Bhk: [6.2, 2.3, -0.3],
    target3Bhk: [3.8, 0.95, -2.6],
  },
  {
    id: 'kitchen',
    label: 'Modular Kitchen & Utility',
    dimensions1Bhk: '8\'9" × 8\'6"',
    dimensions2Bhk: '7\'6" × 9\'3"',
    dimensions3Bhk: '7\'0" × 9\'3"',
    summary: 'Ergonomic L-shaped cooking bay paired with a dedicated utility zone and direct natural daylight.',
    finishes: [
      'Polished stone worktop with ceramic dado tiling',
      'Dedicated refrigerator, chimney, and washing machine points',
      'Adjacent dining niche for effortless family meals',
    ],
    image: ASSET_IMAGES.modularKitchen,
    cameraPos1Bhk: [-4.1, 2.1, -0.6],
    target1Bhk: [-2.4, 1.0, -2.4],
    cameraPos2Bhk: [-5.2, 2.2, -0.4],
    target2Bhk: [-3.1, 1.0, -2.5],
    cameraPos3Bhk: [-5.8, 2.2, -0.4],
    target3Bhk: [-3.6, 1.0, -2.6],
  },
  {
    id: 'balcony',
    label: 'Garden View Deck',
    dimensions1Bhk: '5\'0" × 4\'5"',
    dimensions2Bhk: '4\'4" × 4\'9" + Utility',
    dimensions3Bhk: '7\'1" × 6\'0" + 6\'6" × 4\'0"',
    summary: 'Generous private outdoor balconies framing the 16-acre podium lawns, illuminated clubhouse, and Virar East greens.',
    finishes: [
      'Anti-skid matte deck flooring with toughened glass parapet',
      'Dual balconies in 3 BHK residences for dual-aspect breeze',
      'Weatherproof warm architectural sconce lighting',
    ],
    image: ASSET_IMAGES.courtyardGarden,
    cameraPos1Bhk: [-2.2, 2.0, 5.4],
    target1Bhk: [-1.4, 0.8, 2.8],
    cameraPos2Bhk: [-2.8, 2.2, 6.2],
    target2Bhk: [-1.8, 0.85, 3.3],
    cameraPos3Bhk: [-3.2, 2.3, 6.8],
    target3Bhk: [-1.8, 0.85, 3.6],
  },
];

export interface ResidencePlan {
  id: '1bhk' | '2bhk' | '3bhk';
  config: '1 BHK' | '2 BHK' | '3 BHK';
  title: string;
  tagline: string;
  basePriceLakhs: number;
  spotDiscountLakhs: number;
  usableAreaLabel: string;
  balconies: number;
  bathrooms: number;
  highlights: string[];
}

export const RESIDENCE_PLANS: ResidencePlan[] = [
  {
    id: '1bhk',
    config: '1 BHK',
    title: '1 BHK Residences',
    tagline: 'Smartly planned home with maximum space utilization, dedicated entry foyer, and open living-dining.',
    basePriceLakhs: 33.9,
    spotDiscountLakhs: 0,
    usableAreaLabel: '425+ Usable Sq.ft.',
    balconies: 1,
    bathrooms: 2,
    highlights: [
      '425+ Usable Sq.ft. smart zero-waste layout',
      'Spacious 9\'0" × 16\'9" living & dining bay (E-Block)',
      'Dedicated foyer, kitchen (8\'9" × 8\'6") & sit-out balcony',
      'Full access to all 7-tower gated township amenities',
    ],
  },
  {
    id: '2bhk',
    config: '2 BHK',
    title: '2 BHK Residences',
    tagline: 'Generous family residence featuring a 17\'3" living-dining spine and dual well-proportioned bedrooms.',
    basePriceLakhs: 60.0,
    spotDiscountLakhs: 0,
    usableAreaLabel: '680+ Usable Sq.ft.',
    balconies: 2,
    bathrooms: 2,
    highlights: [
      '680+ Usable Sq.ft. expansive family layout',
      'Grand 17\'3" × 9\'11" living & dining hall (E-Block)',
      'Master suite (13\'9" × 9\'0") + second bedroom (11\'6" × 9\'3")',
      'Dual bathrooms & sunlit garden-facing deck',
    ],
  },
  {
    id: '3bhk',
    config: '3 BHK',
    title: '3 BHK Residences',
    tagline: 'Flagship corner landmark residence with three full bedrooms, separate dining zone, powder room, and dual decks.',
    basePriceLakhs: 77.5,
    spotDiscountLakhs: 0,
    usableAreaLabel: '790+ Usable Sq.ft.',
    balconies: 2,
    bathrooms: 3,
    highlights: [
      '790+ Usable Sq.ft. signature corner residence',
      'Dedicated living (12\'3" × 10\'5") + separate dining bay',
      '3 full bedrooms + powder room (5\'3" × 5\'0")',
      'Two expansive balconies (7\'1" × 6\'0" & 6\'6" × 4\'0")',
    ],
  },
];

export interface AmenityCategory {
  id: string;
  name: string;
  count: string;
  description: string;
  image: string;
  items: string[];
}

export const AMENITY_ZONES: AmenityCategory[] = [
  {
    id: 'clubhouse',
    name: 'Clubhouse & Fountain Court',
    count: '8 Experiences',
    description: 'An architectural double-height clubhouse flanked by an illuminated water cascade and upper viewing deck.',
    image: ASSET_IMAGES.clubhouseEvening,
    items: [
      'Grand Double-Height Glass & Sandstone Clubhouse',
      'Illuminated Water Cascade & Reflective Fountain Pool',
      'Upper Clubhouse Viewing Terrace & Lounge Deck',
      'Indoor Banquet & Family Celebration Hall',
      'Air-Conditioned Fitness & Cardio Studio',
      'Indoor Games Lounge (Billiards, Table Tennis, Carrom)',
      'Co-Working & Quiet Reading Nook',
      'Wellness Yoga & Meditation Pavilion',
    ],
  },
  {
    id: 'active',
    name: 'Turf Arena & Kids Park',
    count: '8 Experiences',
    description: 'Dedicated sports turf, stepped amphitheatre, colorful soft-floor kids play zone, and open-air fitness lawn.',
    image: ASSET_IMAGES.podiumTopDown,
    items: [
      'Enclosed Green Box-Cricket & Futsal Turf Court',
      'Stepped Open-Air Amphitheatre & Event Plaza',
      'Soft-Flooring Multi-Activity Kids Play Park',
      'Outdoor Fitness & Calisthenics Lawn',
      'Shaded Octagonal Senior Citizen Gazebo',
      'Landscaped Jogging & Evening Walk Loop',
      'Badminton & Activity Practice Zone',
      'Toddler Slides & Sensory Climbing Area',
    ],
  },
  {
    id: 'gardens',
    name: '16-Acre Botanical Courtyards',
    count: '8 Experiences',
    description: 'Vehicle-free stepping-stone lawns, sculptural topiary courts, and tranquil shaded seating nestled between 7 towers.',
    image: ASSET_IMAGES.courtyardGarden,
    items: [
      'Checkered Lawn & Stepping-Stone Garden Walk',
      'Sculptural Topiary & Flowering Shrub Borders',
      'Quiet Family Lawn & Evening Conversation Court',
      'Tree-Lined Grand Gated Arrival Boulevard',
      'Acupressure Reflexology Footpath',
      'Native Tropical Palms & Shade Canopies',
      'Solar-Lit Pathways & Rainwater Harvesting',
      'Peaceful Low-Noise Residential Micro-Climate',
    ],
  },
  {
    id: 'security',
    name: '7-Tower Smart Engineering',
    count: '7 Conveniences',
    description: 'Engineered across 7 iconic 22-storey towers with passenger & stretcher lifts, wide corridors, and 24/7 security.',
    image: ASSET_IMAGES.aerialSevenTowers,
    items: [
      '3-Tier Gated Community Security & 24/7 CCTV',
      'Passenger Lift (6\'0" × 6\'0") + Stretcher Lift (6\'0" × 8\'3")',
      'Spacious 5\'0" Wide Ventilated Lift Lobbies & Corridors',
      'Dedicated Covered & Podium Parking with EV Provision',
      'Video Door Phone & Intercom in Every Residence',
      '100% Power Backup for Lifts & Common Zones',
      'Walking Distance to D-Mart & Daily Conveniences',
    ],
  },
];

export const PROJECT_FAQS = [
  {
    question: 'What is the MahaRERA registration number and land size of Mohak Garden City?',
    answer:
      'Mohak Garden City is registered under MahaRERA Registration No. PR1240002600967. It is an approx. 16-acre gated residential township off Virar East comprising 7 elegant 22-storey towers.',
  },
  {
    question: 'What configurations and prices are available in the Grand Launch?',
    answer:
      'We offer 1 BHK (425+ usable sq.ft.) from ₹33.90 Lakh*, 2 BHK (680+ usable sq.ft.) from ₹60.00 Lakh*, and 3 BHK (790+ usable sq.ft.) from ₹77.50 Lakh*. You can explore the official E-Block Typical Floor Plan directly on this website.',
  },
  {
    question: 'What landmarks are near Mohak Garden City in Virar East?',
    answer:
      'The township sits off Virar East right next to D-Mart on Virar–Nalasopara Link Road, approximately 2 minutes from Virar Railway Station, and within 2–3 minutes of McDonald’s (Mac D), Croma, schools, and multispecialty hospitals.',
  },
  {
    question: 'How can I book a site visit or receive the complete cost sheet?',
    answer:
      'Click Book Site Visit to reserve an in-person show flat tour, complimentary chauffeur pick-up, or live video walkthrough, or submit the Real-Time Lead Capture form / call +91 91194 66633.',
  },
];
