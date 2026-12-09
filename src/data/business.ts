import heroPressureWaterImg from '../assets/images/hero_pressure_water_1796816199572.jpg';
import aboutPureflowCraftImg from '../assets/images/about_pureflow_craft_1796816201937.jpg';
import serviceDrainJettingImg from '../assets/images/service_drain_jetting_1796816199425.jpg';
import serviceSewerEquipmentImg from '../assets/images/service_sewer_equipment_1796816202641.jpg';
import serviceExteriorFacadeImg from '../assets/images/service_exterior_facade_1796816201023.jpg';
import serviceDrivewayWashImg from '../assets/images/service_driveway_wash_1796816201501.jpg';

export const BUSINESS_INFO = {
  brandShort: 'PureFlow',
  name: 'PureFlow Drain Cleaning & Pressure Washing',
  serviceArea: 'Hyderabad, Telangana, India',
  hoursLabel: '24/7 — Day & Night, Including Emergency Enquiries',
  phoneDisplay: '+91 91334 15851',
  phoneHref: 'tel:+919133415851',
  whatsappNumber: '919133415851',
  whatsappBaseUrl: 'https://wa.me/919133415851',
  defaultWhatsappMessage:
    'Hello PureFlow! I am looking for drain cleaning or pressure washing services in Hyderabad. Please share the details and quotation.',
  googleMapsListingUrl: 'https://maps.app.goo.gl/kxk8De4voTZErYAA8?g_st=aw',
} as const;

// Verified office details resolved directly from PureFlow's official Google Maps listing
export const VERIFIED_OFFICE_LOCATION = {
  placeId: 'ChIJBRsrQ_L4e6gRH07VKTongNc',
  displayName: 'PureFlow Drain Cleaning & Pressure Washing Services',
  formattedAddress:
    'Papi Reddy Nagar, Papi Reddy Colony, Kukatpally, Hyderabad, Telangana 500037',
  location: {lat: 17.4956278, lng: 78.4317249},
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination_place_id=ChIJBRsrQ_L4e6gRH07VKTongNc&destination=PureFlow+Drain+Cleaning+%26+Pressure+Washing+Services',
  embedUrl:
    'https://maps.google.com/maps?q=PureFlow+Drain+Cleaning+%26+Pressure+Washing+Services,+Papi+Reddy+Nagar,+Kukatpally,+Hyderabad&ll=17.4956278,78.4317249&z=16&output=embed',
} as const;

export interface ShowcaseGalleryItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  alt: string;
}

export const SHOWCASE_GALLERY_ITEMS: ShowcaseGalleryItem[] = [
  {
    id: 'showcase-hydro-jetting',
    src: serviceDrainJettingImg,
    title: 'High-Pressure Drain Hydro-Jetting',
    caption: 'Precision stainless jetting nozzles engineered to flush grease, silt, and clogs.',
    alt: 'Stainless steel hydro-jetting nozzle flushing a clean drainage channel',
  },
  {
    id: 'showcase-driveway-wash',
    src: serviceDrivewayWashImg,
    title: 'Driveway & Paver Pressure Washing',
    caption: 'Deep exterior surface washing for interlocking pavers, ramps, and parking bays.',
    alt: 'High-pressure washer cleaning a contemporary stone paver driveway',
  },
  {
    id: 'showcase-exterior-stone',
    src: serviceExteriorFacadeImg,
    title: 'Granite Steps & Courtyard Restoration',
    caption: 'Surface-safe pressure cleaning for monsoon algae, moss, and outdoor walkways.',
    alt: 'Technician pressure washing modern residential granite steps and courtyard walkway',
  },
  {
    id: 'showcase-sewer-equipment',
    src: serviceSewerEquipmentImg,
    title: 'Commercial Sewer Line Jetting Gear',
    caption: 'Heavy-duty hose reels and machined brass nozzles built for main-line clearing.',
    alt: 'Industrial high-pressure drain cleaning hose reel and machined brass jetting nozzles',
  },
  {
    id: 'showcase-drain-flow',
    src: aboutPureflowCraftImg,
    title: 'Restored Clear Drainage Flow',
    caption: 'Clean, unobstructed floor drains and exterior channels across Hyderabad properties.',
    alt: 'Clean water flowing smoothly through a brushed stainless-steel architectural floor drain',
  },
  {
    id: 'showcase-emergency-night',
    src: heroPressureWaterImg,
    title: '24/7 High-Pressure Response',
    caption: 'Day-and-night drain cleaning and surface washing support across Greater Hyderabad.',
    alt: 'High-pressure crystalline water jet cleaning wet architectural stone in deep midnight lighting',
  },
];

export function buildWhatsAppUrl(message?: string): string {
  const text = (message || BUSINESS_INFO.defaultWhatsappMessage).trim();
  return `${BUSINESS_INFO.whatsappBaseUrl}?text=${encodeURIComponent(text)}`;
}

export type ServiceCategory = 'all' | 'drain' | 'pressure' | 'emergency';

export interface PureFlowService {
  id: string;
  number: string;
  title: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  summary: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  iconName:
    | 'droplets'
    | 'wrench'
    | 'waves'
    | 'gauge'
    | 'home'
    | 'building'
    | 'car'
    | 'sparkles'
    | 'siren';
  whatsappMessage: string;
  featured?: boolean;
}

export const HERO_IMAGE = {
  src: heroPressureWaterImg,
  alt: 'High-pressure crystalline water jet cleaning wet architectural stone in deep midnight lighting',
};

export const ABOUT_IMAGE = {
  src: aboutPureflowCraftImg,
  alt: 'Clean water flowing smoothly through a brushed stainless-steel architectural floor drain',
};

export const SERVICES: PureFlowService[] = [
  {
    id: 'drain-cleaning',
    number: '01',
    title: 'Drain Cleaning',
    category: 'drain',
    categoryLabel: 'Drainage',
    summary:
      'Thorough clearing of slow or clogged kitchen, bathroom, utility, and floor drainage lines to restore smooth everyday water flow.',
    highlights: ['Kitchen & bath lines', 'Grease & debris flushing', 'Residential & commercial'],
    image: serviceDrainJettingImg,
    imageAlt: 'Stainless steel hydro-jetting nozzle flushing a clean drainage channel',
    iconName: 'droplets',
    whatsappMessage:
      'Hello PureFlow! I would like to enquire about Drain Cleaning services in Hyderabad. Please share details and quotation.',
    featured: true,
  },
  {
    id: 'blocked-drain-removal',
    number: '02',
    title: 'Blocked Drain Removal',
    category: 'drain',
    categoryLabel: 'Drainage',
    summary:
      'Targeted mechanical and high-pressure clearing for stubborn obstructions causing standing water, foul odours, or backflow.',
    highlights: ['Stubborn clog removal', 'Odour & overflow relief', 'Minimal surface disruption'],
    image: serviceSewerEquipmentImg,
    imageAlt: 'Industrial high-pressure drain cleaning hose reel and machined brass jetting nozzles',
    iconName: 'wrench',
    whatsappMessage:
      'Hello PureFlow! I have a blocked drain in Hyderabad and need assistance with Blocked Drain Removal. Please share details and quotation.',
  },
  {
    id: 'sewer-line-cleaning',
    number: '03',
    title: 'Sewer Line Cleaning',
    category: 'drain',
    categoryLabel: 'Drainage',
    summary:
      'Deep main-line cleaning for residential apartments, independent houses, and commercial premises experiencing recurring sewer backups.',
    highlights: ['Mainline descaling', 'Apartment & villa lines', 'Chamber & inspection line flush'],
    image: serviceSewerEquipmentImg,
    imageAlt: 'Professional heavy-duty sewer jetting hose reel and fittings',
    iconName: 'waves',
    whatsappMessage:
      'Hello PureFlow! I am looking for Sewer Line Cleaning in Hyderabad. Please let me know availability and quotation.',
  },
  {
    id: 'high-pressure-water-jetting',
    number: '04',
    title: 'High-Pressure Water Jetting',
    category: 'drain',
    categoryLabel: 'Hydro-Jetting',
    summary:
      'Focused high-pressure water streams engineered to scour built-up silt, hardened grease, and mineral scale along pipe interiors.',
    highlights: ['360-degree nozzle flush', 'Clears compacted grease', 'Chemical-light water power'],
    image: serviceDrainJettingImg,
    imageAlt: 'High-pressure water jetting spray inside a stainless steel industrial drain',
    iconName: 'gauge',
    whatsappMessage:
      'Hello PureFlow! I need High-Pressure Water Jetting in Hyderabad. Could you share availability and quotation?',
    featured: true,
  },
  {
    id: 'residential-pressure-washing',
    number: '05',
    title: 'Residential Pressure Washing',
    category: 'pressure',
    categoryLabel: 'Pressure Washing',
    summary:
      'Surface-safe pressure washing for home courtyards, compound walls, sit-outs, balconies, and pathways affected by monsoon algae and dust.',
    highlights: ['Algae & moss removal', 'Balconies & compound walls', 'Stone & tile-safe pressure'],
    image: serviceExteriorFacadeImg,
    imageAlt: 'Technician pressure washing modern residential granite steps and courtyard walkway',
    iconName: 'home',
    whatsappMessage:
      'Hello PureFlow! I would like a quotation for Residential Pressure Washing in Hyderabad.',
  },
  {
    id: 'commercial-pressure-washing',
    number: '06',
    title: 'Commercial Pressure Washing',
    category: 'pressure',
    categoryLabel: 'Pressure Washing',
    summary:
      'Scheduled or off-hours exterior washing for storefronts, office plazas, loading bays, restaurant yards, and commercial walkways.',
    highlights: ['Flexible night scheduling', 'High-traffic grime removal', 'Clean storefront presentation'],
    image: serviceDrivewayWashImg,
    imageAlt: 'Commercial high-pressure wand rinsing wide stone pavers clean',
    iconName: 'building',
    whatsappMessage:
      'Hello PureFlow! We are looking for Commercial Pressure Washing services in Hyderabad. Please share quotation details.',
  },
  {
    id: 'driveway-parking-cleaning',
    number: '07',
    title: 'Driveway & Parking Area Cleaning',
    category: 'pressure',
    categoryLabel: 'Pressure Washing',
    summary:
      'Deep surface washing for concrete driveways, interlocking pavers, apartment cellar parking, and ramps stained by tyre marks and mud.',
    highlights: ['Pavers & concrete ramps', 'Cellar & stilt parking', 'Oil, mud & dust rinse'],
    image: serviceDrivewayWashImg,
    imageAlt: 'High-pressure washer cleaning a contemporary stone paver driveway',
    iconName: 'car',
    whatsappMessage:
      'Hello PureFlow! I need Driveway & Parking Area Cleaning in Hyderabad. Please share details and quotation.',
  },
  {
    id: 'outdoor-surface-cleaning',
    number: '08',
    title: 'Outdoor Surface Cleaning',
    category: 'pressure',
    categoryLabel: 'Pressure Washing',
    summary:
      'Restorative pressure cleaning for terraces, garden steps, granite walkways, poolside decks, and exterior stone flooring.',
    highlights: ['Terraces & patios', 'Slippery moss clearing', 'Granite & natural stone'],
    image: serviceExteriorFacadeImg,
    imageAlt: 'Sparkling clean wet granite steps and travertine outdoor walkway during pressure washing',
    iconName: 'sparkles',
    whatsappMessage:
      'Hello PureFlow! I am interested in Outdoor Surface Cleaning in Hyderabad. Please share the details and quotation.',
  },
  {
    id: 'emergency-drain-cleaning',
    number: '09',
    title: 'Emergency Drain Cleaning',
    category: 'emergency',
    categoryLabel: '24/7 Emergency',
    summary:
      'Round-the-clock response for sudden drain overflows, backed-up main lines, and urgent waterlogging enquiries across Hyderabad.',
    highlights: ['Available 24/7 day & night', 'Direct phone & WhatsApp line', 'Residential & commercial urgent calls'],
    image: heroPressureWaterImg,
    imageAlt: 'Nighttime high-pressure water cleaning stream on dark architectural slate',
    iconName: 'siren',
    whatsappMessage:
      'Hello PureFlow! I have an urgent Emergency Drain Cleaning requirement in Hyderabad. Please respond as soon as possible.',
  },
];

export const HYDERABAD_AREAS = [
  'Kukatpally',
  'KPHB & Miyapur',
  'Madhapur',
  'HITEC City',
  'Gachibowli',
  'Kondapur',
  'Jubilee Hills',
  'Banjara Hills',
  'Ameerpet & Begumpet',
  'Secunderabad',
  'Manikonda & Kokapet',
  'Uppal & LB Nagar',
] as const;

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'emergency',
    question: 'Do you provide emergency drain cleaning?',
    answer:
      'Yes. PureFlow accepts emergency drain cleaning enquiries 24/7 across Hyderabad. For urgent blockages or overflows, call +91 91334 15851 directly or message us on WhatsApp with your location so our team can coordinate promptly.',
  },
  {
    id: 'areas',
    question: 'Which areas of Hyderabad do you serve?',
    answer:
      'We serve residential and commercial properties across Hyderabad, Telangana—including Kukatpally, Miyapur, Madhapur, HITEC City, Gachibowli, Kondapur, Jubilee Hills, Banjara Hills, Begumpet, Secunderabad, Manikonda, Uppal, LB Nagar, and neighbouring localities.',
  },
  {
    id: 'booking',
    question: 'How can I book a service?',
    answer:
      'You can book directly by tapping any WhatsApp button on this page, filling out our quick WhatsApp Booking Form below, or calling +91 91334 15851. Share your location and issue, and we will confirm the schedule with you.',
  },
  {
    id: 'cost',
    question: 'How much does drain cleaning or pressure washing cost?',
    answer:
      'Pricing depends on the specific scope of work—such as the type and depth of drain blockage, pipe access, or total outdoor surface area to be washed. Contact PureFlow on WhatsApp or phone with a brief description (and photos if convenient) to discuss a clear quotation before work begins.',
  },
  {
    id: 'residential-commercial',
    question: 'Do you provide both residential and commercial services?',
    answer:
      'Yes. PureFlow handles enquiries for independent houses, villas, gated apartment communities, restaurants, retail storefronts, office spaces, and commercial parking areas throughout Hyderabad.',
  },
  {
    id: 'hours',
    question: 'Are you available 24/7?',
    answer:
      'Yes, our enquiry line and service scheduling operate 24/7, including nights, weekends, and emergency drain cleaning requests.',
  },
  {
    id: 'quotation',
    question: 'How can I request a quotation?',
    answer:
      'Use the "Get a Quote on WhatsApp" button or complete the booking form with your required service, Hyderabad area, and issue details. Your formatted enquiry opens directly in WhatsApp so you can review and send it in one tap.',
  },
];

