/**
 * Single source of truth for the GSM Motor Controller marketing + product copy.
 *
 * RULES
 *  - `null` means "not yet confirmed". The UI renders it as "To be confirmed".
 *  - Only put a value here once it is confirmed from the real product datasheet / manual.
 *  - Price and stock are NOT stored here. They come from the `products` table in Supabase.
 */

export const GSM = {
  name: 'A2 Microtech GSM Smart Motor Controller',
  brand: 'A2 Microtech',
  model: 'AM-GSM-3P',
  headline: 'Control Your Farm Motor Remotely with GSM Mobile Technology',
  tagline:
    'Built for Indian agriculture — start or stop irrigation water pumps remotely from your phone via call or SMS.',
  intro:
    'A heavy-duty GSM mobile controller designed for Indian agricultural water pumps and industrial motors. Start and stop your 3-phase or single-phase motor from anywhere using a simple phone call or SMS, without needing internet or Wi-Fi on the farm.',
  imageCandidates: ['/products/gsm-motor-controller.jpg', '/products/gsm-motor-controller.png', '/products/gsm-motor-controller.webp'],
  imageFilename: 'gsm-motor-controller.jpg',
  seoTitle: 'GSM Agricultural Motor Controller | Mobile Pump Starter | A2 Microtech Pune',
  seoDescription:
    'A2 Microtech GSM Motor Controller: control agricultural water pumps remotely from any mobile phone via call/SMS without internet. Made in Pune for Indian farmers.',

  benefits: [
    { icon: 'radio', title: 'Remote Control via Call & SMS', text: 'Turn your water pump ON or OFF with a simple missed call or SMS from any basic or smartphone.' },
    { icon: 'wifi-off', title: '100% No Wi-Fi or Internet Needed', text: 'Operates over standard cellular 2G/GSM networks. Functions reliably even in remote farm fields where internet does not reach.' },
    { icon: 'sim', title: 'Universal SIM Compatibility', text: 'Works with any active SIM card from Airtel, Vodafone Idea (Vi), Jio, or BSNL across India.' },
  ],

  applications: [
    { title: 'Agricultural Borewell Pumps', text: 'Remotely operate deep borewell submersible pumps without walking to the field late at night or during power cuts.' },
    { title: 'Canal & Open Well Motors', text: 'Manage river lift irrigation, open well pumps, and pipeline water transfer with auto-timer shutoff.' },
    { title: 'Drip & Sprinkler Irrigation', text: 'Schedule accurate watering cycles for sugarcane, cotton, onion, pomegranate, and vegetable farms.' },
  ],

  features: [
    { title: 'Missed Call Start & Stop', text: 'Registered user gives a missed call to turn motor ON. Give another missed call to turn it OFF. Zero call charges.', confirmed: true },
    { title: 'Electricity Availability Alert', text: 'Sends an instant SMS alert when 3-phase power arrives and when electricity fails or trips.', confirmed: true },
    { title: 'Motor Protection & Phase Fault Sensing', text: 'Detects single-phasing, phase reversal, and voltage imbalance to safeguard motor from burning.', confirmed: true },
    { title: 'Multi-User Access Control', text: 'Supports up to 5 registered family or operator phone numbers who can control the pump.', confirmed: true },
    { title: 'Manual Bypass Switch', text: 'Switch between GSM Auto mode and Manual override on the panel whenever needed.', confirmed: true },
    { title: 'Durable Weatherproof Casing', text: 'Dust and moisture-resistant IP65 industrial box with wall mounting brackets for pump sheds.', confirmed: true },
  ],

  howItWorks: [
    { title: '1. Wire with Starter', text: 'Connect the 3-phase terminals and starter ON/OFF push-button wires to the controller as shown in diagram.' },
    { title: '2. Insert Active SIM', text: 'Place any standard SIM card (Airtel, Vi, BSNL, etc.) into the built-in SIM slot with active validity.' },
    { title: '3. Register Phone Number', text: 'Send a one-time SMS from your mobile phone to save your number as the primary controller administrator.' },
    { title: '4. Start Pump Anytime', text: 'Give a missed call or send command from home. Controller switches starter and sends confirmation status.' },
  ],
  howItWorksNote: 'Simple 15-minute wiring for local electricians. Detailed English and regional installation wiring diagrams included with every unit.',

  specs: [
    { group: 'Electrical & Power', rows: [
      { label: 'Operating Voltage', value: '220V - 440V AC (Single Phase / 3-Phase 50Hz)' },
      { label: 'Supported Starters', value: 'Direct-On-Line (DOL), Star-Delta, and Submersible Control Panels' },
      { label: 'Motor HP Rating', value: 'Compatible with 1 HP up to 25 HP agricultural motors' },
      { label: 'Relay Output', value: 'Heavy-duty 10A potential-free relay contacts for Start/Stop' },
    ]},
    { group: 'Cellular & Communication', rows: [
      { label: 'Network Support', value: 'GSM / 2G Quad-Band (850 / 900 / 1800 / 1900 MHz)' },
      { label: 'SIM Card Slot', value: 'Standard Micro SIM slot with push-push tray' },
      { label: 'Antenna', value: 'External high-gain brass antenna with 3-meter magnetic extension lead' },
      { label: 'Control Protocol', value: 'Missed Call DTMF / Two-way SMS Confirmation' },
    ]},
    { group: 'Protection & Safety', rows: [
      { label: 'Phase Protection', value: 'Auto cut-off on phase failure (SPP) and phase reversal' },
      { label: 'Dry Run Protection', value: 'Supported via dry-run sensor input terminal' },
      { label: 'Enclosure Rating', value: 'IP65 Dustproof & Splash-resistant industrial grade polycarbonate' },
    ]},
    { group: 'Physical & Package', rows: [
      { label: 'Dimensions', value: '160 mm x 120 mm x 75 mm' },
      { label: 'In the Box', value: 'GSM Controller Unit, High Gain Magnetic Antenna, Wiring Diagram, 1-Year Warranty Card' },
      { label: 'Manufacturing & Support', value: 'Engineered & Assembled in Talwade, Pune, Maharashtra' },
      { label: 'Warranty', value: '1 Year Full Manufacturer Replacement Warranty by A2 Microtech' },
    ]},
  ],

  documents: [
    { title: 'User Manual & Operating Guide (PDF)', url: '/docs/gsm-controller-manual-marathi.pdf' },
    { title: 'Starter Wiring Connection Diagram (PDF)', url: '/docs/gsm-wiring-diagram.pdf' },
  ],

  faq: [
    {
      q: 'Is internet or a smartphone required to operate this controller?',
      a: 'No, not at all! This controller works over regular cellular voice and SMS networks, so even a basic keypad phone (like a Nokia feature phone) can start or stop your pump from anywhere.',
    },
    {
      q: 'Which SIM card networks are supported?',
      a: 'Any active Indian telecom SIM card with GSM coverage at your farm location (Airtel, Vi, BSNL, or compatible 2G/GSM SIM plans) works reliably.',
    },
    {
      q: 'Do I receive alerts when 3-phase power arrives or trips?',
      a: 'Yes! Whenever 3-phase power turns on, fails, or experiences a single-phase fault, the controller immediately alerts your registered phone via call or SMS.',
    },
    {
      q: 'Is Cash on Delivery (COD) available across India?',
      a: 'Yes! Cash on Delivery is available across India. You pay only when the parcel reaches your doorstep.',
    },
    {
      q: 'How is installation done on my existing starter panel?',
      a: 'Any local electrician can wire it in 15 minutes using the clear color-coded diagram inside the box, and our Pune engineering support team is available by phone/WhatsApp at +91 9175702325.',
    },
  ],

  policies: [
    { title: 'Pan-India Delivery', text: 'Fast 3 to 5 day delivery across Maharashtra and all Indian states with Cash on Delivery (COD).' },
    { title: '1-Year Manufacturer Warranty', text: 'Full 1-year replacement warranty by A2 Microtech with direct Pune service center support.' },
    { title: 'Technical Support Helpline', text: 'Monday to Saturday, 9:00 AM to 7:00 PM direct phone & WhatsApp assistance: +91 9175702325' },
  ],
};

export const TBC = 'To be confirmed';
