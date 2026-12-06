// Brand, Trip and Business Constants for HIMALAYAN ESCAPE — CHRISTMAS SPECIAL 2026

export const TRIP_METADATA = {
  name: 'Himalayan Escape',
  title: 'HIMALAYAN ESCAPE',
  duration: '6 DAYS • 5 NIGHTS',
  tagline: 'Explore More. Create Memories.',
  origin: 'GLA University, Mathura',
  destination: 'Manali × Kasol, Himachal Pradesh',
  capacity: 50,
  dates: 'December 23 – December 28, 2026',
  reportingLocation: 'GLA University, Mathura',
  reportingTime: '12:00 PM',
  departureTime: '01:30 PM',
  disclaimer: 'Independently student-organized expedition. Not an official GLA University event.',
};

export const PRICING_DEFAULTS = {
  pricePerTraveller: 6200, // ₹6,200 standard single package rate
  duoPricePerTraveller: 6000, // ₹6,000 per person for Couples (₹200/person off)
  squadPricePerTraveller: 6000, // ₹6,000 per person for Groups of 4+ (₹200/person off)
  groupPricePerTraveller: 6000, // ₹6,000 per person for Groups of 4+
  groupDiscountAmount: 200, // ₹200 special discount per person for couples (2) & groups (4+)
  groupThreshold: 4, // Group discount threshold (4+ travellers, plus couples of 2)
  singlePrice: 6200,
  reservationAmountPerTraveller: 1000, // ₹1,000 reservation deposit per traveller
  reservationAmount: 1000,
  remainingBalancePerTraveller: 5200, // ₹5,200 remaining balance per traveller (₹5,000 with discount)
  seatHoldMinutes: 10, // 10-minute hold duration
};

export const CONTACT_INFO = {
  organizerName: 'Himalayan Escape Expedition Team',
  organizerPhone: '7668972054',
  coordinatorPhone1: '7668972054',
  coordinatorPhone2: '6398412828',
  whatsapp1: '917668972054',
  whatsapp2: '916398412828',
  emergencyCoordinator: '7668972054',
  emergencySupport: '6398412828',
  police: '100',
  ambulance: '108',
  email: 'trips@glaescape.in',
  instagram: 'https://www.instagram.com/himalayan.escape_/',
  instagramHandle: '@himalayan.escape_',
  office: 'GLA University, 17km Stone, NH-2, Mathura, UP 281406',
};

// 25-seat Bus Configuration
// 1 Driver + 1 Conductor + 25 passenger seats
// Pairs: L1/L2, L3/L4, L5/L6, L7/L8, L9/L10 (Left)
// Pairs: R1/R2, R3/R4, R5/R6, R7/R8, R9/R10 (Right)
// Rear row: B1, B2, B3, B4, B5
export interface SeatTemplate {
  seatNumber: string;
  seatType: 'DRIVER' | 'CONDUCTOR' | 'PASSENGER';
  rowNumber: number;
  side: 'LEFT' | 'RIGHT' | 'REAR' | 'FRONT';
  position: 'WINDOW' | 'AISLE' | 'REAR' | 'CABIN';
  isBookable: boolean;
}

export const BUS_25_SEATS_LAYOUT: SeatTemplate[] = [
  // Front Cabin
  { seatNumber: 'DRIVER', seatType: 'DRIVER', rowNumber: 0, side: 'FRONT', position: 'CABIN', isBookable: false },
  { seatNumber: 'CONDUCTOR', seatType: 'CONDUCTOR', rowNumber: 0, side: 'FRONT', position: 'CABIN', isBookable: false },
  
  // Row 1: Pair L1 (Window), L2 (Aisle) | Pair R1 (Aisle), R2 (Window)
  { seatNumber: 'L1', seatType: 'PASSENGER', rowNumber: 1, side: 'LEFT', position: 'WINDOW', isBookable: true },
  { seatNumber: 'L2', seatType: 'PASSENGER', rowNumber: 1, side: 'LEFT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R1', seatType: 'PASSENGER', rowNumber: 1, side: 'RIGHT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R2', seatType: 'PASSENGER', rowNumber: 1, side: 'RIGHT', position: 'WINDOW', isBookable: true },

  // Row 2: Pair L3 (Window), L4 (Aisle) | Pair R3 (Aisle), R4 (Window)
  { seatNumber: 'L3', seatType: 'PASSENGER', rowNumber: 2, side: 'LEFT', position: 'WINDOW', isBookable: true },
  { seatNumber: 'L4', seatType: 'PASSENGER', rowNumber: 2, side: 'LEFT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R3', seatType: 'PASSENGER', rowNumber: 2, side: 'RIGHT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R4', seatType: 'PASSENGER', rowNumber: 2, side: 'RIGHT', position: 'WINDOW', isBookable: true },

  // Row 3: Pair L5 (Window), L6 (Aisle) | Pair R5 (Aisle), R6 (Window)
  { seatNumber: 'L5', seatType: 'PASSENGER', rowNumber: 3, side: 'LEFT', position: 'WINDOW', isBookable: true },
  { seatNumber: 'L6', seatType: 'PASSENGER', rowNumber: 3, side: 'LEFT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R5', seatType: 'PASSENGER', rowNumber: 3, side: 'RIGHT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R6', seatType: 'PASSENGER', rowNumber: 3, side: 'RIGHT', position: 'WINDOW', isBookable: true },

  // Row 4: Pair L7 (Window), L8 (Aisle) | Pair R7 (Aisle), R8 (Window)
  { seatNumber: 'L7', seatType: 'PASSENGER', rowNumber: 4, side: 'LEFT', position: 'WINDOW', isBookable: true },
  { seatNumber: 'L8', seatType: 'PASSENGER', rowNumber: 4, side: 'LEFT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R7', seatType: 'PASSENGER', rowNumber: 4, side: 'RIGHT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R8', seatType: 'PASSENGER', rowNumber: 4, side: 'RIGHT', position: 'WINDOW', isBookable: true },

  // Row 5: Pair L9 (Window), L10 (Aisle) | Pair R9 (Aisle), R10 (Window)
  { seatNumber: 'L9', seatType: 'PASSENGER', rowNumber: 5, side: 'LEFT', position: 'WINDOW', isBookable: true },
  { seatNumber: 'L10', seatType: 'PASSENGER', rowNumber: 5, side: 'LEFT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R9', seatType: 'PASSENGER', rowNumber: 5, side: 'RIGHT', position: 'AISLE', isBookable: true },
  { seatNumber: 'R10', seatType: 'PASSENGER', rowNumber: 5, side: 'RIGHT', position: 'WINDOW', isBookable: true },

  // Row 6: Rear 5 Seats B1-B5
  { seatNumber: 'B1', seatType: 'PASSENGER', rowNumber: 6, side: 'REAR', position: 'WINDOW', isBookable: true },
  { seatNumber: 'B2', seatType: 'PASSENGER', rowNumber: 6, side: 'REAR', position: 'REAR', isBookable: true },
  { seatNumber: 'B3', seatType: 'PASSENGER', rowNumber: 6, side: 'REAR', position: 'REAR', isBookable: true },
  { seatNumber: 'B4', seatType: 'PASSENGER', rowNumber: 6, side: 'REAR', position: 'REAR', isBookable: true },
  { seatNumber: 'B5', seatType: 'PASSENGER', rowNumber: 6, side: 'REAR', position: 'WINDOW', isBookable: true },
];

export const INITIAL_BUSES = [
  { busNumber: 'Bus 01', vehicleName: 'Himalayan Eagle', vehicleNumber: 'UP-85-GLA-001', driverName: 'Rajesh Sharma', conductorName: 'Amit Verma' },
  { busNumber: 'Bus 02', vehicleName: 'Parvati Cruiser', vehicleNumber: 'UP-85-GLA-002', driverName: 'Sunil Kumar', conductorName: 'Manoj Singh' },
  { busNumber: 'Bus 03', vehicleName: 'Solang Glider', vehicleNumber: 'UP-85-GLA-003', driverName: 'Virender Rawat', conductorName: 'Rakesh Negi' },
  { busNumber: 'Bus 04', vehicleName: 'Rohtang Explorer', vehicleNumber: 'UP-85-GLA-004', driverName: 'Kuldeep Thakur', conductorName: 'Deepak Dogra' },
];

export const ITINERARY_DAYS = [
  {
    dayNumber: 1,
    title: 'DAY 1 — 23 DECEMBER 2026: MATHURA TO KASOL',
    subtitle: 'Reporting at GLA University, Verification & Overnight AC Coach Journey',
    stayLocation: 'Overnight AC Traveller Bus Journey (Night 1 of 5)',
    mealsConfig: 'Dinner during transit is self-paid (Sanitized food court halt)',
    description: 'Reporting at GLA University at 12:00 PM. Passenger verification, luggage loading, and seat allocation. Boarding at 1:30 PM and departure in AC Traveller. Highway refreshment stops en route. Dinner during transit is self-paid. Overnight journey towards Himachal Pradesh.',
    items: [
      { time: '12:00 PM – 01:00 PM', location: 'GLA University, Mathura', activity: 'Reporting & Verification', description: 'Assembly, luggage loading, and digital QR ticket verification at GLA University pickup point.', isOptional: false },
      { time: '01:30 PM', location: 'GLA University Gate, Mathura', activity: 'Boarding & Departure', description: 'Board the AC Traveller Bus and begin the mountain road journey toward Himachal Pradesh.', isOptional: false },
      { time: '05:30 PM', location: 'Highway Transit Plaza', activity: 'Tea & Refreshment Halt', description: 'Short comfort stop (self-paid refreshments).', isOptional: false },
      { time: '09:30 PM', location: 'Highway Food Court (Murthal / Karnal)', activity: 'Dinner Halt (Self-Paid)', description: 'Sanitized dinner halt en route. Dinner during transit is self-paid.', isOptional: false },
      { time: '11:00 PM', location: 'En Route Western Himalayas', activity: 'Overnight Road Journey', description: 'Restful overnight highway journey toward Kasol, Parvati Valley.', isOptional: false },
    ],
  },
  {
    dayNumber: 2,
    title: 'DAY 2 — 24 DECEMBER 2026: KASOL & MANIKARAN',
    subtitle: 'Kasol Arrival, Riverside Camping, Manikaran Sahib & Evening Bonfire with DJ',
    stayLocation: 'Riverside Camping in Kasol (Night 2 of 5)',
    mealsConfig: 'Vegetarian Dinner Included at Campsite',
    description: 'Arrival in Kasol and riverside camping check-in. Visit Manikaran Sahib Gurudwara and Shiva Temple with natural hot springs. Explore Kasol Market and enjoy Parvati River surroundings. Evening bonfire and DJ (subject to venue arrangements), followed by a hot vegetarian dinner and overnight riverside camping.',
    items: [
      { time: '09:30 AM – 11:00 AM', location: 'Kasol, Parvati Valley', activity: 'Arrival & Camp Check-in', description: 'Arrive in Kasol, check in to riverside camps, freshen up, and settle in.', isOptional: false },
      { time: '12:30 PM', location: 'Manikaran Sahib', activity: 'Manikaran Sahib Gurudwara & Shiva Temple', description: 'Visit sacred Shri Manikaran Sahib Gurudwara and Shiva Temple with natural hot sulphur springs.', isOptional: false },
      { time: '03:30 PM', location: 'Kasol Market', activity: 'Explore Kasol Market', description: 'Explore Kasol market, local mountain cafes, and pine-fringed Parvati river trails.', isOptional: false },
      { time: '05:30 PM', location: 'Riverside Campsite', activity: 'Parvati River Surroundings', description: 'Relax along the Parvati River bank and take in alpine valley views.', isOptional: false },
      { time: '07:30 PM – 10:00 PM', location: 'Camp Grounds', activity: 'Bonfire, DJ & Dinner', description: 'Evening bonfire and DJ (subject to venue arrangements), followed by hot vegetarian dinner.', isOptional: false },
    ],
  },
  {
    dayNumber: 3,
    title: 'DAY 3 — 25 DECEMBER 2026: CHRISTMAS IN MANALI',
    subtitle: 'Camp Breakfast, Scenic Journey to Manali, Hotel Check-in & Heritage Exploration',
    stayLocation: 'Manali Hotel Stay (Night 3 of 5)',
    mealsConfig: 'Breakfast & Dinner Included',
    description: 'Breakfast at Kasol camp followed by scenic journey towards Manali. Hotel check-in. Visit Hadimba Temple, Mall Road, Old Manali Café Street, Vashisht Temple, and Van Vihar (subject to schedule). Christmas celebration, warm dinner, and overnight hotel stay.',
    items: [
      { time: '08:00 AM – 09:00 AM', location: 'Kasol Campsite', activity: 'Breakfast at Kasol Camp', description: 'Fresh breakfast at camp and room/tent checkout.', isOptional: false },
      { time: '09:30 AM', location: 'Kasol to Manali Route', activity: 'Scenic Drive towards Manali', description: 'Scenic drive along the Beas River gorge toward Manali.', isOptional: false },
      { time: '12:30 PM', location: 'Manali Hotel', activity: 'Hotel Check-in & Freshen Up', description: 'Check in to Manali hotel accommodation and unpack.', isOptional: false },
      { time: '02:00 PM', location: 'Dhungri Pine Forest', activity: 'Hadimba Temple', description: 'Visit the historic wooden Hadimba Temple surrounded by cedar woods.', isOptional: false },
      { time: '03:30 PM', location: 'Vashisht Village', activity: 'Vashisht Temple & Hot Springs', description: 'Visit Vashisht Temple and natural sulfur hot springs.', isOptional: false },
      { time: '05:00 PM', location: 'Old Manali', activity: 'Old Manali Café Street', description: 'Explore Old Manali bohemian cafes, art boutiques, and stone-paved lanes.', isOptional: false },
      { time: '06:30 PM', location: 'Mall Road', activity: 'Mall Road & Van Vihar', description: 'Stroll along Mall Road and Van Vihar nature park (subject to schedule).', isOptional: false },
      { time: '08:30 PM', location: 'Hotel Dining Hall', activity: 'Christmas Celebration & Dinner', description: 'Christmas festive gathering, hot dinner, and comfortable overnight hotel stay.', isOptional: false },
    ],
  },
  {
    dayNumber: 4,
    title: 'DAY 4 — 26 DECEMBER 2026: SOLANG VALLEY, ATAL TUNNEL & SISSU',
    subtitle: 'Solang Valley Snow Point, Atal Tunnel & Sissu Excursion • Evening Bonfire',
    stayLocation: 'Manali Hotel Stay (Night 4 of 5)',
    mealsConfig: 'Breakfast & Dinner Included',
    description: 'Breakfast at hotel. Visit Solang Valley for snow point exploration. Atal Tunnel excursion and Sissu village with frozen waterfall (strictly subject to weather, road conditions & BRO clearance; cannot be guaranteed). Return to Manali for Mall Road leisure, evening bonfire, group gathering, dinner, and overnight hotel stay.',
    items: [
      { time: '08:00 AM', location: 'Hotel Dining Hall', activity: 'Breakfast at Hotel', description: 'Hot morning breakfast at hotel dining hall.', isOptional: false },
      { time: '09:30 AM', location: 'Solang Valley', activity: 'Solang Valley & Snow Point Exploration', description: 'Explore high-altitude alpine slopes and snow points in Solang Valley.', isOptional: false },
      { time: '11:30 AM', location: 'Atal Tunnel (9.02 km)', activity: 'Atal Tunnel Excursion', description: 'Drive through the high-altitude Atal Tunnel (subject to weather, road conditions and official clearances).', isOptional: false },
      { time: '01:00 PM', location: 'Sissu, Lahaul Valley', activity: 'Sissu Village & Frozen Waterfall', description: 'Excursion to Sissu village and frozen waterfall (strictly subject to weather and road safety; not guaranteed).', isOptional: true },
      { time: '04:30 PM', location: 'Manali Mall Road', activity: 'Mall Road Leisure', description: 'Return to Manali for evening leisure, souvenir shopping, and local cafes.', isOptional: false },
      { time: '07:30 PM', location: 'Hotel Grounds', activity: 'Evening Bonfire & Group Gathering', description: 'Winter bonfire, group gathering, and music.', isOptional: false },
      { time: '08:30 PM', location: 'Hotel Dining Hall', activity: 'Dinner & Overnight Stay', description: 'Warm dinner and restful overnight hotel stay in Manali.', isOptional: false },
    ],
  },
  {
    dayNumber: 5,
    title: 'DAY 5 — 27 DECEMBER 2026: KULLU ADVENTURE & RETURN JOURNEY',
    subtitle: 'Beas Valley Adventure Activities, Craft Centers & Return Departure to Mathura',
    stayLocation: 'Overnight AC Traveller Bus Journey (Night 5 of 5)',
    mealsConfig: 'Breakfast Included at Hotel • Transit meals self-paid',
    description: 'Breakfast at hotel followed by checkout. Travel towards Kullu Valley. Optional Beas River rafting, optional paragliding, and optional adventure activities at traveller’s own expense (paid directly to certified local operators, subject to weather conditions and permissions). Explore local craft centres. Begin return journey around 3:30–4:00 PM. Overnight journey towards Mathura.',
    items: [
      { time: '08:00 AM', location: 'Hotel Dining Hall', activity: 'Breakfast at Hotel & Checkout', description: 'Breakfast at hotel, room checkout, and luggage loading onto coaches.', isOptional: false },
      { time: '09:30 AM', location: 'Manali to Kullu Route', activity: 'Travel towards Kullu Valley', description: 'Scenic drive down along the Beas River toward Kullu adventure hub.', isOptional: false },
      { time: '10:30 AM – 01:30 PM', location: 'Kullu Valley', activity: 'Optional Adventure Activities', description: 'Optional Beas River rafting, optional paragliding, and adventure sports at traveller’s own expense (paid directly to local operators; weather-dependent).', isOptional: true },
      { time: '01:30 PM – 02:30 PM', location: 'Kullu Craft Centers', activity: 'Explore Local Craft Centres', description: 'Visit renowned Kullu handloom and craft centers; brief lunch halt (self-paid).', isOptional: false },
      { time: '03:30 PM – 04:00 PM', location: 'Coach Assembly Point', activity: 'Begin Return Journey', description: 'Board the AC Traveller bus around 3:30–4:00 PM to begin the return road journey toward Mathura.', isOptional: false },
      { time: '08:30 PM', location: 'Highway Food Court', activity: 'Dinner Halt (Self-Paid)', description: 'Highway dinner and comfort stop (self-paid). No meals served from organizer side during transit.', isOptional: false },
      { time: '10:30 PM', location: 'Expressway Route', activity: 'Overnight Journey to Mathura', description: 'Comfortable overnight highway journey toward Mathura.', isOptional: false },
    ],
  },
  {
    dayNumber: 6,
    title: 'DAY 6 — 28 DECEMBER 2026: RETURN TO MATHURA',
    subtitle: 'Morning Arrival at GLA University, Mathura & Tour Concludes',
    stayLocation: 'GLA University, Mathura',
    mealsConfig: 'Expedition Concludes',
    description: 'Continue overnight journey. Morning arrival at GLA University, Mathura. Trip concludes with lifelong mountain memories and friendships.',
    items: [
      { time: '08:00 AM – 10:00 AM', location: 'GLA University, Mathura', activity: 'Morning Arrival & Tour Concludes', description: 'Safe arrival at GLA University, Mathura. Baggage collection and conclusion of the 6D/5N Himalayan Escape expedition.', isOptional: false },
    ],
  },
];

export const INCLUSIONS_LIST = [
  'Round-trip AC Traveller transportation from GLA University, Mathura to Kasol, Manali & back',
  'One night riverside camping in Kasol',
  'Two nights in Manali accommodation (Manali hotel stay)',
  'Three breakfasts (Day 3, Day 4, Day 5)',
  'Three dinners (Day 2, Day 3, Day 4 — vegetarian meals where specified)',
  'Planned sightseeing and excursions (Manikaran Sahib, Shiva Temple, Kasol Market, Hadimba Temple, Mall Road, Old Manali, Vashisht, Van Vihar, Solang Valley, Atal Tunnel & Sissu excursion subject to road/weather clearances)',
  'Group trip coordination with dedicated student trip coordinators',
  'Digital QR boarding passes & luggage verification',
  'Seat reservation and allocation on AC coach',
  'Bonfire and DJ (subject to venue arrangements)',
];

export const EXCLUSIONS_LIST = [
  'Meals during transit / highway travel (Day 1 departure & Day 5 return journey)',
  'Optional adventure activities: Paragliding, Beas River rafting, Skiing, ATV rides (separately chargeable, paid directly to local operators)',
  'Personal expenses: Shopping, room service, laundry, extra snacks, tips',
  'Room heater charges at hotel or individual personal requests',
  'Monument / temple entry fees or camera tokens if applicable',
  'Emergency medical evacuation or unforeseen costs due to landslides or roadblocks',
  'Anything not specifically listed under package inclusions',
];

export const OPTIONAL_ACTIVITIES = [
  {
    name: 'Paragliding in Kullu Valley',
    description: 'Tandem high-altitude flight with certified pilot over Kullu Valley. Separately chargeable; payment directly to licensed local operators. Strictly dependent on weather and wind conditions.',
  },
  {
    name: 'Beas River Rafting',
    description: 'White water river rafting in Beas River with certified guides and safety gear. Separately chargeable; paid directly to local operators. Subject to river flow and water safety clearances.',
  },
  {
    name: 'Skiing & Snow Activities in Solang Valley',
    description: 'Beginner ski sessions and tube rides on Solang Valley slopes. Separately chargeable; paid directly to local snow equipment handlers. Dependent on snow cover and local permissions.',
  },
  {
    name: 'ATV / Quad Bike Mountain Rides',
    description: 'Guided all-terrain vehicle track ride across alpine mountain trails. Separately chargeable; paid directly to certified track operators. Subject to trail safety clearances.',
  },
];

export const PACKING_LIST = [
  { item: 'Heavy warm jacket / Fleece', essential: true, note: 'Temperatures drop below 5°C in evening' },
  { item: 'Comfortable sports/trekking shoes', essential: true, note: 'Good grip for walking trails & temples' },
  { item: '2-3 pairs extra warm socks', essential: true, note: 'Keep feet warm during Solang & Kasol walks' },
  { item: 'Power bank (10,000+ mAh)', essential: true, note: 'Crucial during overnight journeys & photography' },
  { item: 'Reusable water bottle', essential: true, note: 'Stay hydrated at high altitudes' },
  { item: 'Personal medications & motion sickness tablets', essential: true, note: 'Carry Avomine/Vomitrol if prone to winding mountain roads' },
  { item: 'UV Sunglasses & Sunscreen (SPF 40+)', essential: true, note: 'High altitude UV protection' },
  { item: 'Small daypack backpack (15-20L)', essential: true, note: 'For day trips to Solang and Kasol' },
  { item: 'Rain protection (Foldable umbrella/poncho)', essential: false, note: 'Himalayan weather can be unpredictable' },
  { item: 'Cash & Digital UPI', essential: true, note: 'Some remote Kasol cafes only accept cash' },
  { item: 'Valid College / Govt ID & Digital QR Ticket', essential: true, note: 'Required at departure point (GLA University, Mathura)' },
];

export const FAQ_ITEMS = [
  {
    q: 'How much is the reservation amount to lock my seat?',
    a: 'You pay a ₹1,000 reservation deposit per traveller to confirm your booking and lock your bus seat permanently. The remaining balance is ₹5,200 per traveller, payable before boarding at GLA University, Mathura.',
  },
  {
    q: 'Can I select my exact bus seat like BookMyShow?',
    a: 'Yes! Our platform features an interactive seat map. You can choose your preferred window or aisle seat in real time, and the seat is held for you during checkout.',
  },
  {
    q: 'How does seat holding work?',
    a: 'When you tap a seat, our server places a temporary 10-minute hold. A countdown timer displays on your screen. Complete the ₹1,000 reservation payment per traveller within 10 minutes to make it permanently BOOKED. If payment is abandoned, the seat automatically becomes available again for other travellers.',
  },
  {
    q: 'What is the pricing per traveller?',
    a: 'Standard single price is ₹6,200 per traveller with a ₹1,000 reservation deposit (remaining ₹5,200 balance payable before boarding at GLA University, Mathura). Couples (2 travellers) and Groups of 4+ travellers get a special ₹200 discount per person — making it ₹6,000 per traveller (₹1,000 advance + ₹5,000 balance).',
  },
  {
    q: 'Can I book for a group of friends?',
    a: 'Yes! You can book for multiple travellers (1 to 6+ people) under a single booking ID. You will be able to select seats for all travellers together on the same bus where available, with a unified dashboard and individual digital QR boarding tickets for everyone.',
  },
  {
    q: 'What happens if weather causes road blockage to Sissu/Atal Tunnel?',
    a: 'Safety is our absolute priority. Excursions to high-altitude passes like Atal Tunnel and Sissu depend strictly on weather, BRO road clearance, and local police administration. If closed, the trip team arranges alternative safe scenic exploration within Manali valley.',
  },
  {
    q: 'What happens immediately after successful payment?',
    a: 'The server verifies the Razorpay payment signature atomically, confirms your booking, locks your seats permanently, and generates your high-security Digital QR Ticket and invoice. You can download your ticket immediately and view it in your dashboard anytime.',
  },
];
