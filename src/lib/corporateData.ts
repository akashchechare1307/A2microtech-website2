export interface BusinessDivision {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  status: 'Active Division' | 'In Development' | 'Planned Venture';
  summary: string;
  description: string;
  href: string;
  ctaText: string;
  external?: boolean;
  capabilities: string[];
  metrics: { label: string; value: string }[];
  accentColor: string;
  iconName: 'shopping-bag' | 'cpu' | 'radio' | 'wrench' | 'layers';
}

export interface CommercialProduct {
  id: string;
  title: string;
  category: string;
  division: string;
  badge: string;
  description: string;
  priceDisplay?: string;
  inStock: boolean;
  href: string;
  type: 'commercial_product';
  keySpecs: string[];
  image: string;
}

export interface EngineeringSolution {
  id: string;
  title: string;
  category: string;
  division: string;
  badge: string;
  description: string;
  consultationType: 'Technical Consultation' | 'Custom Prototyping' | 'Hardware Integration';
  href: string;
  type: 'engineering_solution';
  capabilities: string[];
  leadTimePlaceholder?: string;
  image: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  classification: 'Field Deployed Hardware' | 'Applied Engineering Prototype' | 'Academic Reference Design' | 'Industrial Interfacing';
  category: string;
  clientContext: string;
  statusText: string;
  overview: string;
  problem: string;
  engineeringSolution: string;
  keyOutcomes: string[];
  technologiesUsed: string[];
  image: string;
  isVerifiedRealProduct?: boolean;
}

export interface CompanyUpdate {
  id: string;
  title: string;
  date: string;
  category: 'Corporate Announcement' | 'Division Milestone' | 'Engineering Release' | 'Operations';
  summary: string;
  content: string;
  readTime: string;
}

export interface CompanyLeader {
  name: string;
  role: string;
  title: string;
  bio: string;
  initials: string;
  specialization: string[];
}

export const LEADERSHIP: CompanyLeader[] = [
  {
    name: 'Avinash Ghalme',
    role: 'Co-founder & Director',
    title: 'Hardware Engineering & Agricultural Systems',
    bio: 'Directs embedded hardware architecture, agricultural pump automation engineering, and field reliability standards at A2 Microtech in Pune.',
    initials: 'AG',
    specialization: [
      'GSM Mobile Motor Controllers',
      'Industrial Starter Interfacing',
      'Power Electronics & Circuit Protection',
    ],
  },
  {
    name: 'Akash Chechare',
    role: 'Co-founder & Director',
    title: 'Technology Strategy & Business Operations',
    bio: 'Oversees technology architecture, national component sourcing operations, and division growth for the A2 Microtech ecosystem.',
    initials: 'AC',
    specialization: [
      'Component Sourcing & Supply Chain',
      'Embedded IoT Systems',
      'Academic & Institutional Relations',
    ],
  },
];

export const CORPORATE = {
  name: 'A2 Microtech',
  legalName: 'A2 Microtech Pvt Ltd',
  shortName: 'A2 Microtech',
  headline: 'Engineering Technology. Building Possibilities.',
  subheadline:
    'Welcome to A2 Microtech — a technology-driven company focused on innovative solutions, electronic products, and practical engineering.',
  aboutSummary:
    'A2 Microtech is a technology company headquartered in Pune, Maharashtra. We design and deliver practical engineering solutions, smart agricultural motor control automation, and support India’s developer and engineering ecosystem through our dedicated electronics e-commerce division.',
  mission:
    'To engineer dependable technology systems, practical agricultural automation, and accessible hardware components that empower farmers, students, and engineers across India.',
  vision:
    'To build a versatile, multi-division technology enterprise recognized for pragmatic engineering, grounded problem-solving, and dependable hardware distribution.',
  headquarters: {
    facility: 'Corporate Office & Technical Center',
    addressLine1: 'Talwade, Pimpri-Chinchwad',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411062',
    country: 'India',
    coordinatesNotice: '[Operational facility in Pimpri-Chinchwad industrial belt, Pune]',
  },
  contact: {
    primaryEmail: 'support@a2microtech.in',
    corporateEmail: 'support@a2microtech.in', // Official corporate contact
    phones: ['+91 9175702325', '+91 7758931307'],
    whatsapp: '919175702325',
    businessHours: 'Monday – Saturday: 9:00 AM – 7:00 PM IST',
    responseTime: 'Typically within 2 to 4 business hours',
  },
  confirmedDetails: {
    operationalBase: 'Pune, Maharashtra',
    productCatalogCount: '200+ Verified Components',
    flagshipProduct: 'GSM Agricultural Motor Controller',
    deliveryReach: 'Pan-India Delivery with Cash on Delivery (COD)',
  },
  placeholders: {
    incorporationNotice: 'Incorporation & CIN details available upon formal corporate request',
    complianceNotice: 'GST & Commercial billing compliant for business orders',
  },
};

export const BUSINESS_DIVISIONS: BusinessDivision[] = [
  {
    id: 'electronics',
    name: 'A2 Microtech Electronics',
    shortName: 'Electronics Division',
    badge: 'An A2 Microtech business',
    status: 'Active Division',
    summary:
      'An electronics e-commerce division where customers can discover and purchase electronic products and components.',
    description:
      'Operating as the dedicated commercial commerce arm of A2 Microtech. Features over 200+ tested components, development boards (Arduino, ESP32, Raspberry Pi), sensors, actuators, student project hardware, and the flagship A2 Microtech GSM Smart Motor Controller with Cash on Delivery across India.',
    href: '/electronics',
    ctaText: 'Visit Electronics Store',
    capabilities: [
      'Genuine Electronic Components Sourcing',
      'Tested Microcontroller & IoT Boards',
      'Student & Academic BOM List Fulfillment',
      'Direct WhatsApp Technical & Order Support',
      'Pan-India Safe Courier Delivery with COD',
    ],
    metrics: [
      { label: 'Active Catalog', value: '200+ Parts' },
      { label: 'Fulfillment', value: 'Pan-India' },
      { label: 'Flagship Hardware', value: 'GSM Motor Controller' },
    ],
    accentColor: '#10b981',
    iconName: 'shopping-bag',
  },
  {
    id: 'applied-engineering',
    name: 'A2 Microtech Solutions & Prototyping',
    shortName: 'Solutions & Prototyping',
    badge: 'Engineering Division',
    status: 'Active Division',
    summary:
      'Practical engineering advisory, custom circuit integration, and telemetry prototyping for agriculture and academia.',
    description:
      'Providing tailored engineering guidance for agricultural automation, embedded telemetry prototypes, and custom starter interfacing boards. We work directly with farmers, institutions, and student innovators to turn circuit requirements into workable prototypes.',
    href: '/solutions',
    ctaText: 'Explore Engineering Solutions',
    capabilities: [
      'Agricultural Motor Starter Interfacing',
      'GSM / IoT Remote Telemetry Prototyping',
      'Custom Sensor & Relay Interfacing Design',
      'Academic Capstone Project Guidance',
    ],
    metrics: [
      { label: 'Focus', value: 'Practical Hardware' },
      { label: 'Support Channel', value: 'Direct Engineering Consultation' },
      { label: 'Turnaround', value: 'Rapid Review' },
    ],
    accentColor: '#2563eb',
    iconName: 'cpu',
  },
  {
    id: 'industrial-systems',
    name: 'A2 Industrial Systems (Modular Framework)',
    shortName: 'Industrial Systems',
    badge: 'Future Business Division',
    status: 'Planned Venture',
    summary:
      'Future enterprise division designed to accommodate industrial motor control panels and smart monitoring architectures.',
    description:
      'As A2 Microtech expands its engineering portfolio, this division architecture provides the blueprint for heavy industrial automation panels, multiphase telemetry monitoring, and commercial grade SCADA integrations without restructuring core business platforms.',
    href: '/contact?division=industrial-systems',
    ctaText: 'Inquire About Future Roadmaps',
    capabilities: [
      'Modular Enclosure & Panel Integration [Roadmap]',
      'Industrial Modbus & RS485 Interfacing [In R&D]',
      'High-Load Motor Protection Systems [In R&D]',
    ],
    metrics: [
      { label: 'Stage', value: 'Architecture Framework' },
      { label: 'Integration', value: 'Modular Scalability' },
    ],
    accentColor: '#64748b',
    iconName: 'layers',
  },
];

export const COMMERCIAL_PRODUCTS: CommercialProduct[] = [
  {
    id: 'gsm-controller',
    title: 'A2 Microtech GSM Smart Motor Controller',
    category: 'Smart Agricultural Automation',
    division: 'A2 Microtech Electronics',
    badge: 'Flagship Commercial Product',
    description:
      'Heavy-duty GSM mobile controller engineered in Pune for Indian farm water pumps. Switch single-phase or 3-phase motors ON/OFF via missed calls or SMS with no Wi-Fi or internet required.',
    priceDisplay: '₹3,499',
    inStock: true,
    href: '/gsm-motor-controller',
    type: 'commercial_product',
    keySpecs: [
      'Operates via 2G/GSM Call & SMS (No Internet Needed)',
      'Compatible with 1 HP to 25 HP Agricultural Motors',
      'Electricity Availability & Phase Failure SMS Alerts',
      'Manual Override Switch & Weatherproof Industrial Casing',
    ],
    image: '/products/gsm-motor-controller.jpg',
  },
  {
    id: 'esp32-development-board',
    title: 'ESP32 Wi-Fi & Bluetooth Dual-Core Development Board',
    category: 'Development Boards & IoT',
    division: 'A2 Microtech Electronics',
    badge: 'Popular Electronics Component',
    description:
      'High-performance microcontroller board featuring 2.4 GHz dual-mode Wi-Fi and Bluetooth LE. Ideal for IoT prototypes, smart agriculture sensors, and engineering projects.',
    priceDisplay: '₹480',
    inStock: true,
    href: '/products/esp32-development-board',
    type: 'commercial_product',
    keySpecs: [
      'Dual-Core Tensilica Xtensa 32-bit LX6 Microprocessor',
      'Built-in 802.11 b/g/n Wi-Fi & Bluetooth v4.2 BR/EDR/BLE',
      'Rich GPIO with ADC, DAC, Touch Sensors, and SPI/I2C',
      'Tested and verified with Cash on Delivery across India',
    ],
    image: 'https://images.unsplash.com/photo-1608555895780-60b613ce5d72?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'arduino-uno-r3',
    title: 'Arduino UNO R3 Compatible Microcontroller Board',
    category: 'Development Boards',
    division: 'A2 Microtech Electronics',
    badge: 'Verified Electronic Component',
    description:
      'Standard prototyping board with ATmega328P microcontroller and preloaded bootloader. Essential hardware for student college projects and beginner electronics.',
    priceDisplay: '₹420',
    inStock: true,
    href: '/products/arduino-uno-r3',
    type: 'commercial_product',
    keySpecs: [
      '14 Digital I/O Pins & 6 Analog Inputs',
      'Pre-tested USB communication chip',
      '5V Operating Voltage with 7-12V Input Tolerant',
      'Full compatibility with Arduino IDE libraries',
    ],
    image: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ultrasonic-sensor-hc-sr04',
    title: 'Ultrasonic Distance Sensor Module (HC-SR04)',
    category: 'Sensors & Modules',
    division: 'A2 Microtech Electronics',
    badge: 'Verified Electronic Component',
    description:
      'Accurate non-contact ultrasonic distance measuring module for robotics obstacle avoidance, tank water level monitoring, and automation circuits.',
    priceDisplay: '₹120',
    inStock: true,
    href: '/products/ultrasonic-sensor-hc-sr04',
    type: 'commercial_product',
    keySpecs: [
      'Measuring Range: 2cm to 400cm',
      'Resolution: 0.3cm accuracy',
      'Operating Voltage: 5V DC',
      'Compact 4-pin interface (VCC, Trig, Echo, GND)',
    ],
    image: 'https://images.unsplash.com/photo-1595692682118-774e5182f484?auto=format&fit=crop&w=800&q=80',
  },
];

export const ENGINEERING_SOLUTIONS: EngineeringSolution[] = [
  {
    id: 'custom-starter-interfacing',
    title: 'Agricultural Motor Starter Interfacing & Integration',
    category: 'Agricultural Engineering',
    division: 'A2 Microtech Solutions & Prototyping',
    badge: 'Inquiry Required',
    description:
      'Custom wiring diagrams and relay interfacing consultation for non-standard Direct-On-Line (DOL), Star-Delta, or deep-well oil starters operating in rural voltage fluctuations.',
    consultationType: 'Technical Consultation',
    href: '/contact?inquiry=starter-interfacing',
    type: 'engineering_solution',
    capabilities: [
      'Custom starter schematic analysis (1HP – 25HP)',
      'Phase imbalance and reverse-phase fault mitigation advice',
      'Auxiliary contactor coupling and isolation guidance',
    ],
    leadTimePlaceholder: 'Initial assessment within 24-48 hours',
    image: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'embedded-telemetry-prototyping',
    title: 'Embedded Sensor Telemetry & IoT Architecture Prototyping',
    category: 'IoT & Embedded Systems',
    division: 'A2 Microtech Solutions & Prototyping',
    badge: 'Inquiry Required',
    description:
      'Engineering assistance for custom microcontroller setups, wireless sensor nodes, and cellular telemetry proof-of-concept hardware for agricultural monitoring and remote testing.',
    consultationType: 'Custom Prototyping',
    href: '/contact?inquiry=iot-prototyping',
    type: 'engineering_solution',
    capabilities: [
      'Architecture definition for ESP32 / GSM / LoRa nodes',
      'Power budget optimization for battery/solar units',
      'Component selection & Bill of Materials (BOM) review',
    ],
    leadTimePlaceholder: 'Project scope discussed via technical inquiry',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'student-academic-bom-fulfillment',
    title: 'Academic Capstone & Institutional Hardware Kits',
    category: 'Education & Institutional Supply',
    division: 'A2 Microtech Solutions & Prototyping',
    badge: 'Inquiry Required',
    description:
      'Curated hardware packages and technical verification for engineering colleges, diploma students, and polytechnics. Send an entire components list for verified supply and troubleshooting.',
    consultationType: 'Hardware Integration',
    href: '/request/project/idea',
    type: 'engineering_solution',
    capabilities: [
      'Complete Bill of Materials (BOM) sourcing & batching',
      'Pre-shipment verification of digital sensor pins and boards',
      'Circuit schematic verification and WhatsApp assistance',
    ],
    leadTimePlaceholder: 'BOM review within same business day',
    image: 'https://images.unsplash.com/photo-1550496923-a0e3ef948e3a?auto=format&fit=crop&w=800&q=80',
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'gsm-pump-field-deployment',
    title: 'Cellular Remote Motor Automation for Agricultural Irrigation',
    classification: 'Field Deployed Hardware',
    category: 'Smart Agriculture & Automation',
    clientContext: 'Farmers across Maharashtra & Rural India',
    statusText: 'In Active Commercial Production',
    overview:
      'A practical GSM cellular motor controller developed in Pune that enables agriculturalists to start and stop electric water pumps remotely from their home via a standard phone call or SMS.',
    problem:
      'Farmers frequently faced hazardous night walks to pump sheds through dark fields, power supply interruptions during odd hours, and electric motor damage caused by sudden single-phasing or voltage drops.',
    engineeringSolution:
      'Engineered a robust cellular hardware controller coupled with high-current isolation relays and voltage monitoring circuits. When power arrives or drops, the system immediately texts the farmer, and a missed call toggles the pump safely.',
    keyOutcomes: [
      'Zero dependency on Wi-Fi or broadband — operates over standard cellular networks',
      'Protection against motor burning via phase-fault and imbalance detection',
      'Safeguards farm operators from night-time field hazards and wild animals',
      'Over 200+ units delivered with Cash on Delivery and direct telephone support',
    ],
    technologiesUsed: ['GSM/GPRS Cellular Transceiver', 'Direct-On-Line Relay Interfacing', 'Phase Sequence Sensing', 'IP65 Weatherproof Enclosure'],
    image: '/products/gsm-motor-controller.jpg',
    isVerifiedRealProduct: true,
  },
  {
    id: 'smart-irrigation-soil-telemetry',
    title: 'Micro-Weather & Volumetric Soil Moisture Telemetry Unit',
    classification: 'Applied Engineering Prototype',
    category: 'IoT & Environmental Sensing',
    clientContext: 'Reference Prototyping Design [Sample Architecture]',
    statusText: 'Verified Hardware Concept & Reference Blueprint',
    overview:
      'A solar-supplemented telemetry reference design created to demonstrate low-power soil hydration measurement and automatic pump trigger alerts for horticulture plots.',
    problem:
      'Over-watering and inefficient irrigation cycles waste water, leach soil nutrients, and consume unnecessary grid electricity in water-scarce agricultural belts.',
    engineeringSolution:
      'Combined capacitive corrosion-resistant soil sensors, ambient temperature/humidity telemetry, and a low-power microcontroller with sleep-cycling to report soil volumetric moisture indices.',
    keyOutcomes: [
      'Eliminated probe corrosion issues by utilizing capacitive sensing rather than resistive probes',
      'Established power-efficient duty cycles for multi-week remote battery operations',
      'Provided reusable open schematics for engineering students and agricultural researchers',
    ],
    technologiesUsed: ['ESP32 Deep Sleep Modes', 'Capacitive Soil Moisture Sensors', 'LiFePO4 Solar Charging Circuit', 'LoRa / Wi-Fi Telemetry'],
    image: 'https://images.unsplash.com/photo-1595692682118-774e5182f484?auto=format&fit=crop&w=800&q=80',
    isVerifiedRealProduct: false,
  },
  {
    id: 'motor-starter-surge-interface',
    title: 'Optically Isolated Inductive Contactor Interfacing Board',
    classification: 'Industrial Interfacing',
    category: 'Power Electronics & Control Protection',
    clientContext: 'Auxiliary Control Circuitry for Heavy Starters',
    statusText: 'Applied Engineering Reference Architecture',
    overview:
      'Auxiliary circuit protection board engineered to isolate sensitive digital microcontroller logic from severe high-voltage inductive kicks generated by 5HP to 15HP motor contactors.',
    problem:
      'Digital controllers wired directly to industrial starters frequently crashed or reset due to back-EMF electromagnetic interference (EMI) when heavy contactors collapsed.',
    engineeringSolution:
      'Implemented dual optical isolation channels, metal oxide varistor (MOV) transient absorption, and snubber networks that quench switching arcs and protect digital microcontrollers.',
    keyOutcomes: [
      'Achieved total galvanic isolation between 440V AC starter lines and 5V DC control logic',
      'Drastically reduced microprocessor resets caused by contactor bounce and inductive spikes',
      'Incorporated into custom controller builds across Pune workshops',
    ],
    technologiesUsed: ['Optocoupler Optical Isolation', 'MOV Surge Suppression', 'RC Snubber Networks', 'High-Creepage PCB Layout'],
    image: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    isVerifiedRealProduct: false,
  },
  {
    id: 'academic-engineering-kits',
    title: 'Curated Academic Hardware & Rapid Prototyping Bundles',
    classification: 'Academic Reference Design',
    category: 'STEM & Higher Technical Education',
    clientContext: 'Engineering Students & Technical Institutes',
    statusText: 'Active Fulfillment Program',
    overview:
      'Curated component kits with verified pinouts, sample firmware sketches, and hardware testing for engineering and diploma students tackling capstone electronics projects.',
    problem:
      'Engineering students frequently purchase mismatched, substandard, or counterfeit ICs online, resulting in project failure before college submission deadlines.',
    engineeringSolution:
      'Established a pre-shipment component testing protocol for microcontrollers, sensors, and display modules, paired with WhatsApp schematic guidance from Pune.',
    keyOutcomes: [
      'Hundreds of students assisted with genuine Arduino, ESP32, and sensor packages',
      'Direct technical doubt resolution in Marathi, Hindi, and English',
      'Affordable pricing in Indian Rupees with safe Cash on Delivery',
    ],
    technologiesUsed: ['Arduino Prototyping', 'ESP32 IoT Modules', 'Motor Drivers & Actuators', 'I2C / SPI OLED Displays'],
    image: 'https://images.unsplash.com/photo-1608555895780-60b613ce5d72?auto=format&fit=crop&w=800&q=80',
    isVerifiedRealProduct: true,
  },
];

export const COMPANY_UPDATES: CompanyUpdate[] = [
  {
    id: 'corporate-portal-launch',
    title: 'A2 Microtech Establishes Central Corporate Web Presence',
    date: 'October 2026',
    category: 'Corporate Announcement',
    summary:
      'A2 Microtech formalizes its corporate identity and business division hierarchy, establishing A2 Microtech Electronics as its premier e-commerce commercial arm.',
    content:
      'To support ongoing growth and long-term expansion into applied technology solutions, A2 Microtech has launched its official corporate website. The new architecture clearly distinguishes parent company engineering initiatives from A2 Microtech Electronics, which continues to provide nationwide component e-commerce.',
    readTime: '2 min read',
  },
  {
    id: 'electronics-catalog-expansion',
    title: 'A2 Microtech Electronics Expands Active Inventory to Over 200+ Components',
    date: 'September 2026',
    category: 'Division Milestone',
    summary:
      'Our dedicated e-commerce division has scaled its stocked components to over 200 items, enhancing rapid fulfillment for students and developers across India.',
    content:
      'A2 Microtech Electronics has broadened its inventory of popular development boards, specialized sensors, wireless transceivers, and discrete passives. Orders are fulfilled directly from Pune with Cash on Delivery and full telephone assistance.',
    readTime: '3 min read',
  },
  {
    id: 'gsm-controller-rural-deployments',
    title: 'GSM Motor Controller Demonstrates Sustained Reliability Across Agricultural Belts',
    date: 'August 2026',
    category: 'Engineering Release',
    summary:
      'Field reports from farming communities validate the resilience of A2 Microtech’s GSM cellular pump starter under extreme summer voltage swings.',
    content:
      'Through continuous refinement of our phase-detection sensing and inductive relay isolation, the A2 Microtech GSM Smart Motor Controller continues to help farmers safely manage irrigation water pumps without hazardous night-time farm visits.',
    readTime: '2 min read',
  },
];

export const WHY_CHOOSE_US = [
  {
    title: 'Pragmatic, Field-Tested Engineering',
    description:
      'We do not design theoretical concepts in isolation. Our products — such as the GSM Motor Controller — are engineered to endure actual rural grid fluctuations and high-demand duty cycles.',
    icon: 'wrench',
  },
  {
    title: 'Rigorous Sourcing & Genuine Parts',
    description:
      'Through A2 Microtech Electronics, every board and component is selected and verified to ensure authentic specifications, saving students and developers costly prototyping headaches.',
    icon: 'shield-check',
  },
  {
    title: 'Accessible Pune-Based Technical Support',
    description:
      'Customers communicate directly with real technical personnel in Pune who speak Marathi, Hindi, and English for wiring guidance, product inquiries, and order tracking.',
    icon: 'headphones',
  },
  {
    title: 'Transparent Nationwide Logistics',
    description:
      'We make modern technology accessible across urban centers and rural farming villages alike, supporting safe Cash on Delivery (COD) to all serviceable Indian pin codes.',
    icon: 'truck',
  },
  {
    title: 'Modular & Scalable Business Architecture',
    description:
      'A2 Microtech is structured to grow. Our corporate foundation is built to accommodate future engineering divisions, custom projects, and technological innovations seamlessly.',
    icon: 'layers',
  },
];

export const FAQ_CORPORATE = [
  {
    q: 'What is the relationship between A2 Microtech and A2 Microtech Electronics?',
    a: 'A2 Microtech is the parent enterprise representing our overall engineering capabilities, identity, corporate vision, and future business divisions. A2 Microtech Electronics is our dedicated e-commerce commercial division where customers can directly browse and purchase 200+ electronic components and smart motor controllers.',
  },
  {
    q: 'Where is A2 Microtech headquartered?',
    a: 'A2 Microtech is based in Talwade, Pimpri-Chinchwad, Pune - 411062, Maharashtra, India. All engineering review, product assembly, and electronic orders are coordinated from this location.',
  },
  {
    q: 'Can companies or institutions partner with A2 Microtech for bulk orders or custom solutions?',
    a: 'Yes. We welcome inquiries from colleges, polytechnics, agricultural cooperatives, and engineering firms for bulk component supply, student laboratory packages, and custom motor automation consultations. You can reach out via our Corporate Contact page or email support@a2microtech.in.',
  },
  {
    q: 'How can I buy products from the Electronics division?',
    a: 'You can explore our full product catalog at any time by clicking "Explore Electronics" or visiting /electronics. You can add items to your cart, check out with Cash on Delivery or online payment via Razorpay, and track your shipment directly.',
  },
  {
    q: 'How does A2 Microtech approach future business divisions?',
    a: 'Our corporate structure is intentionally modular. As new engineering capabilities mature — such as industrial automation telemetry and specialized IoT systems — they will be introduced as focused divisions under the A2 Microtech umbrella without disrupting existing operations.',
  },
];
