export const COMPANY = {
  name: 'A2 Microtech Pvt Ltd',
  legalName: 'A2 Microtech Pvt Ltd',
  tagline: "Electronics, Automation & Prototyping Store",
  description:
    'Quality electronic components, student project parts, robotics hardware, and smart GSM motor controllers for agricultural and industrial automation.',
  email: 'support@a2microtech.in',
  phones: ['+919175702325', '+917758931307'],
  whatsapp: '919175702325',
  address: 'Talwade, Pimpri-Chinchwad, Pune - 411062',
  city: 'Pune',
  state: 'Maharashtra',
  pincode: '411062',
  copyright: '© 2025 A2 Microtech Pvt Ltd. All rights reserved.',
  
  founders: [
    { name: 'Avinash Ghalme', role: 'Co-founder & Director' },
    { name: 'Akash Chechare', role: 'Co-founder & Director' },
  ],
  team: [
    { name: 'Avinash Ghalme', role: 'Co-founder & Director' },
    { name: 'Akash Chechare', role: 'Co-founder & Director' },
    { name: 'Engineering & R&D Team', role: 'Automation & Hardware Engineering' },
    { name: 'Technical Support Team', role: 'Student Projects & Farmer Assistance' },
  ],
  
  about:
    'A2 Microtech Pvt Ltd provides genuine electronic components, student project hardware, and smart motor automation solutions for farmers and developers across India.',
  aboutLong:
    'Based in Pune, A2 Microtech supports Indian farmers with smart GSM remote motor starters to operate water pumps from mobile phones, and helps students and developers with tested electronic components, development boards, and sensors with Cash on Delivery across India.',
  mission:
    'To make reliable electronic components and agricultural automation accessible and affordable across India.',
  
  values: [
    {
      title: 'Farmer-Friendly Automation',
      description: 'Control agricultural water pumps remotely from any mobile phone. No internet or Wi-Fi needed.',
      icon: 'radio',
    },
    {
      title: 'Student Project Friendly',
      description: 'Affordable Arduino, ESP32, sensors, and robotics parts with friendly WhatsApp doubt assistance.',
      icon: 'cpu',
    },
    {
      title: 'Cash on Delivery (COD)',
      description: 'Order safely to any village or city across India and pay only when the parcel reaches your hands.',
      icon: 'truck',
    },
    {
      title: 'Direct Phone & WhatsApp Support',
      description: 'Speak directly with our technical team in Pune for order and project queries.',
      icon: 'headphones',
    },
  ],

  services: [
    {
      title: 'GSM Mobile Motor Controller',
      description:
        'Remote motor starter for farm water pumps. Switch your motor ON/OFF from your phone from anywhere.',
      icon: 'radio',
    },
    {
      title: 'Student & College Project Components',
      description:
        'Arduino, ESP32, sensors, motor drivers, relays, breadboards, and jumper wires for engineering projects.',
      icon: 'cpu',
    },
    {
      title: 'Electronic Components & Hardware',
      description:
        'Displays, power supplies, ICs, transistors, LEDs, resistors, diodes, and tools with delivery across India.',
      icon: 'layers',
    },
  ],

  faqs: [
    {
      q: 'How does the GSM Motor Controller help farmers?',
      a: 'The GSM Motor Controller connects to your water pump starter. You insert a normal mobile SIM card into the device. You can then turn your agricultural pump ON or OFF by simply calling or sending an SMS from your mobile phone, without needing to walk to the farm in the dark or in bad weather. No smartphone or Wi-Fi required.',
    },
    {
      q: 'Can students get components for college or school projects?',
      a: 'Yes! We stock popular project boards like Arduino UNO, ESP32, ultrasonic sensors, temperature sensors, motor drivers, and displays. You can also send your complete project component list on WhatsApp at +91 9175702325 for assistance.',
    },
    {
      q: 'Are all prices listed in Indian Rupees (₹)?',
      a: 'Yes, all prices and order totals on our store are clearly displayed in Indian Rupees (₹).',
    },
    {
      q: 'Is Cash on Delivery (COD) available?',
      a: 'Yes, Cash on Delivery is available for all serviceable pin codes across India. You pay cash to the courier delivery person when the package arrives.',
    },
    {
      q: 'How can I get help or place an order by phone?',
      a: 'You can directly call our team at +91 9175702325 or +91 7758931307, or chat with us on WhatsApp at +91 9175702325. We speak Marathi, Hindi, and English.',
    },
  ],
};

export const HERO_SLIDES = [
  {
    badge: "FOR INDIAN FARMERS · शेतकरी बांधवांसाठी",
    title: "Remote GSM Motor Controller for Farm Pumps",
    subtitle: "Operate your agricultural water pump from your mobile phone anywhere via call or SMS. No internet or Wi-Fi required. Saves trips to the farm at night.",
    bgImage: "https://images.unsplash.com/photo-1595692682118-774e5182f484?q=80&w=1920&auto=format&fit=crop",
    ctaPrimary: { label: "View GSM Controller", href: "/gsm-motor-controller" },
    ctaSecondary: { label: "Order on WhatsApp", href: "https://wa.me/919175702325?text=Hello%20A2%20Microtech%2C%20I%20want%20information%20about%20the%20GSM%20Motor%20Controller" },
    tag: "agricultural",
  },
  {
    badge: "STUDENT & COLLEGE PROJECTS",
    title: "Affordable Electronics for Projects & Robotics",
    subtitle: "Arduino, ESP32, sensors, motor drivers, OLED displays, and jumper wires. Send your project parts list on WhatsApp for student support.",
    bgImage: "https://images.unsplash.com/photo-1608555895780-60b613ce5d72?q=80&w=1920&auto=format&fit=crop",
    ctaPrimary: { label: "Shop Project Parts", href: "/products" },
    ctaSecondary: { label: "Send Parts List", href: "#student-list" },
    tag: "student",
  },
  {
    badge: "CASH ON DELIVERY ACROSS INDIA",
    title: "Fast Delivery To Your Village Or City",
    subtitle: "Order genuine electronic components safely with Cash on Delivery (COD). Tested products delivered to your door.",
    bgImage: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?q=80&w=1920&auto=format&fit=crop",
    ctaPrimary: { label: "View All Products", href: "/products" },
    ctaSecondary: { label: "Call Support", href: "tel:+919175702325" },
    tag: "delivery",
  },
];

export const POPULAR_BRANDS = [
  { name: 'Arduino', tag: 'Microcontroller Boards', icon: 'cpu' },
  { name: 'Espressif', tag: 'ESP32 & Wi-Fi Modules', icon: 'wifi' },
  { name: 'Raspberry Pi', tag: 'Single Board Computers', icon: 'layers' },
  { name: 'A2 Microtech', tag: 'GSM Motor Controllers', icon: 'radio' },
  { name: 'STMicroelectronics', tag: 'STM32 Microcontrollers', icon: 'cpu' },
  { name: 'Texas Instruments', tag: 'Voltage Regulators & ICs', icon: 'box' },
];

export const CATEGORIES = [
  'Development Boards',
  'Sensors & Modules',
  'Motors',
  'LEDs',
  'Resistors',
  'Displays',
  'IOT & Wireless',
  'ICs',
  'Transistors',
  'Diodes',
  'Wires & Cables',
  'Battery & Power',
  'Tools & Accessories',
] as const;

export const CATEGORY_IMAGES: Record<string, string> = {
  'Development Boards':
    'https://images.unsplash.com/photo-1608555895780-60b613ce5d72?auto=format&fit=crop&w=800&q=80',
  'Sensors & Modules':
    'https://images.unsplash.com/photo-1595692682118-774e5182f484?auto=format&fit=crop&w=800&q=80',
  'Motors':
    'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
  'LEDs':
    'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=800&q=80',
  'Resistors':
    'https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&w=800&q=80',
  'Displays':
    'https://images.unsplash.com/photo-1550496923-a0e3ef948e3a?auto=format&fit=crop&w=800&q=80',
  'IOT & Wireless':
    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
  'ICs':
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
  'Transistors':
    'https://images.unsplash.com/photo-1517055729445-fa7d27394b48?auto=format&fit=crop&w=800&q=80',
  'Diodes':
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
  'Wires & Cables':
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
  'Battery & Power':
    'https://images.unsplash.com/photo-1619725002198-6a689b72f41d?auto=format&fit=crop&w=800&q=80',
  'Tools & Accessories':
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
};
