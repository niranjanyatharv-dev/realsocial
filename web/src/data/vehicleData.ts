export const vehicleCategories = [
  { id: 'all', name: 'All Vehicles', icon: 'Sparkles' },
  { id: 'cars', name: 'Cars & SUVs', icon: 'Car' },
  { id: 'bikes', name: 'Bikes & Scooters', icon: 'Bike' },
  { id: 'ev', name: 'Electric (EV)', icon: 'Zap' },
  { id: 'bulk_buy', name: 'Bulk Buy Deals', icon: 'Users' }
];

export const mockVehicles = [
  {
    id: 'thar-roxx',
    name: 'Mahindra Thar Roxx 4x4',
    category: 'cars',
    subCategory: 'SUV',
    brand: 'Mahindra Auto',
    dealer: 'Sireesh Auto Authorized Dealer',
    dealerRating: 4.9,
    isVerified: true,
    verificationBadge: 'Authorized Dealer',
    price: '₹12.99 Lakh - 20.49 Lakh',
    rawPriceMin: 1299000,
    rawPriceMax: 2049000,
    location: 'Pune & Mumbai',
    tag: 'NEW LAUNCH',
    coverImg: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop',
    authorImg: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150&auto=format&fit=crop',
    likes: 3840,
    comments: 245,
    summary: 'The icon evolved. 5-door off-roader with panoramic Skyroof, Level 2 ADAS, Harman Kardon sound, and legendary 4x4 mStallion/mHawk capability.',
    colors: [
      { name: 'Stealth Black', hex: '#111827' },
      { name: 'Deep Forest Green', hex: '#1e3a2f' },
      { name: 'Tango Red', hex: '#991b1b' },
      { name: 'Everest White', hex: '#f8fafc' }
    ],
    specs: {
      power: '174 bhp',
      torque: '380 Nm',
      engine: '2.0L mStallion Turbo Petrol / 2.2L mHawk Diesel',
      transmission: '6-Speed Torque Converter AT / 6-Speed MT',
      driveType: '4x4 with Electronic Locking Diff',
      safetyRating: '5-Star Bharat NCAP',
      seating: '5 Seater',
      fuelTank: '57 Litres'
    },
    bulkBuyAvailable: true,
    bulkBuyDealId: 'deal-thar-roxx',
    variants: [
      { name: 'MX1 2.0 Petrol MT RWD', price: '₹12.99 Lakh' },
      { name: 'AX3L Diesel MT 4x2', price: '₹16.99 Lakh' },
      { name: 'AX7L Diesel AT 4x4 Skyroof', price: '₹20.49 Lakh' }
    ]
  },
  {
    id: 'curvv-ev',
    name: 'Tata Curvv EV',
    category: 'cars',
    subCategory: 'EV SUV Coupe',
    brand: 'Tata Passenger Electric Mobility',
    dealer: 'Garve Tata EV Hub',
    dealerRating: 4.8,
    isVerified: true,
    verificationBadge: 'OEM Direct Partner',
    price: '₹17.49 Lakh - 21.99 Lakh',
    rawPriceMin: 1749000,
    rawPriceMax: 2199000,
    location: 'Bangalore & Pune',
    tag: 'ELECTRIC REVOLUTION',
    coverImg: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=1200&auto=format&fit=crop',
    authorImg: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=80&w=150&auto=format&fit=crop',
    likes: 4210,
    comments: 312,
    summary: 'India’s first SUV Coupe with 585 km ARAI certified range, ultra-fast 10-80% charging in 40 mins, Vehicle-to-Load (V2L) capabilities and Level 2 ADAS.',
    colors: [
      { name: 'Virtual Sunrise Blue', hex: '#0284c7' },
      { name: 'Empowered Oxide Grey', hex: '#64748b' },
      { name: 'Pristine White', hex: '#f8fafc' },
      { name: 'Pure Grey', hex: '#334155' }
    ],
    specs: {
      power: '165 bhp (Electric Motor)',
      torque: '215 Nm Instant Torque',
      battery: '55 kWh LFP Battery Pack',
      range: '585 km (ARAI) / 425 km Real World',
      acceleration: '0-100 km/h in 8.6s',
      charging: '10-80% in 40 min via 70kW DC Fast Charger',
      safetyRating: '5-Star Bharat NCAP',
      bootSpace: '500 Litres + 11L Frunk'
    },
    bulkBuyAvailable: true,
    bulkBuyDealId: 'deal-curvv-ev',
    variants: [
      { name: 'Creative 45 (45 kWh)', price: '₹17.49 Lakh' },
      { name: 'Accomplished 55 (55 kWh)', price: '₹19.25 Lakh' },
      { name: 'Empowered+ 55 (55 kWh, ADAS)', price: '₹21.99 Lakh' }
    ]
  },
  {
    id: 'hunter-350',
    name: 'Royal Enfield Hunter 350',
    category: 'bikes',
    subCategory: 'Roadster Bike',
    brand: 'Royal Enfield',
    dealer: 'Kings Auto Royal Enfield Store',
    dealerRating: 4.9,
    isVerified: true,
    verificationBadge: 'Authorized Brand Store',
    price: '₹1.50 Lakh - 1.75 Lakh',
    rawPriceMin: 1499000,
    rawPriceMax: 1749000,
    location: 'Pune & Delhi NCR',
    tag: 'URBAN ROADSTER',
    coverImg: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop',
    authorImg: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop',
    likes: 5620,
    comments: 480,
    summary: 'Agile, stylish, retro-modern roadster powered by the smooth 349cc J-Series fuel-injected engine. Dual-channel ABS with 17-inch alloy wheels built for urban carving.',
    colors: [
      { name: 'Dapper Ash', hex: '#64748b' },
      { name: 'Rebel Blue', hex: '#1d4ed8' },
      { name: 'Rebel Red', hex: '#b91c1c' },
      { name: 'Factory Black', hex: '#18181b' }
    ],
    specs: {
      power: '20.2 bhp @ 6100 rpm',
      torque: '27 Nm @ 4000 rpm',
      engine: '349cc Air-Oil Cooled Single Cylinder',
      mileage: '36.2 kmpl',
      kerbWeight: '181 kg',
      brakes: 'Dual Channel ABS Discs',
      seatHeight: '790 mm',
      fuelTank: '13 Litres'
    },
    bulkBuyAvailable: true,
    bulkBuyDealId: 'deal-hunter-350',
    variants: [
      { name: 'Retro Factory Series', price: '₹1.50 Lakh' },
      { name: 'Dapper Series (Alloys + Dual ABS)', price: '₹1.69 Lakh' },
      { name: 'Rebel Series (Two-tone)', price: '₹1.75 Lakh' }
    ]
  },
  {
    id: 'ola-s1-pro',
    name: 'Ola S1 Pro Gen 2',
    category: 'bikes',
    subCategory: 'Electric Scooter',
    brand: 'Ola Electric',
    dealer: 'Ola Experience Centre',
    dealerRating: 4.7,
    isVerified: true,
    verificationBadge: 'OEM Direct Hub',
    price: '₹1.29 Lakh - 1.34 Lakh',
    rawPriceMin: 129999,
    rawPriceMax: 134999,
    location: 'All Metro Cities',
    tag: 'HYPERCHARGED EV',
    coverImg: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=1200&auto=format&fit=crop',
    authorImg: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop',
    likes: 3100,
    comments: 198,
    summary: 'India’s fastest electric scooter. 11 kW peak power, 120 km/h top speed, 195 km certified range with MoveOS 4 navigation, proximity unlock, cruise control, and Party Mode.',
    colors: [
      { name: 'Stellar Blue', hex: '#0369a1' },
      { name: 'Midnight Blue', hex: '#0f172a' },
      { name: 'Amethyst Purple', hex: '#581c87' },
      { name: 'Porcelain White', hex: '#f8fafc' }
    ],
    specs: {
      power: '11 kW Peak Motor Power',
      topSpeed: '120 km/h',
      battery: '4 kWh Gen-2 Battery Pack',
      range: '195 km (IDC Certified) / 143 km Eco',
      acceleration: '0-40 km/h in 2.6 seconds',
      features: 'Touchscreen with MoveOS 4, Hill Hold, Cruise Control',
      warranty: '8-Year Battery Warranty Included'
    },
    bulkBuyAvailable: true,
    bulkBuyDealId: 'deal-ola-s1-pro',
    variants: [
      { name: 'S1 Pro Gen 2 Standard', price: '₹1.29 Lakh' },
      { name: 'S1 Pro Gen 2 + Fast Home Wallbox', price: '₹1.34 Lakh' }
    ]
  },
  {
    id: 'creta-facelift',
    name: 'Hyundai Creta 2024 Facelift',
    category: 'cars',
    subCategory: 'Mid-size SUV',
    brand: 'Hyundai India',
    dealer: 'Kothari Hyundai Premier',
    dealerRating: 4.9,
    isVerified: true,
    verificationBadge: 'Authorized Dealer',
    price: '₹10.99 Lakh - 20.15 Lakh',
    rawPriceMin: 1099000,
    rawPriceMax: 2015000,
    location: 'Pune, Mumbai, Delhi NCR',
    tag: 'BESTSELLER SUV',
    coverImg: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=1200&auto=format&fit=crop',
    authorImg: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop',
    likes: 4890,
    comments: 370,
    summary: 'The undisputed segment leader featuring bold parametric jewel grille, dual 10.25-inch connected screens, Level 2 ADAS with 19 active safety features, and ventilated seats.',
    colors: [
      { name: 'Robust Emerald Pearl', hex: '#064e3b' },
      { name: 'Ranger Khaki', hex: '#71717a' },
      { name: 'Abyss Black', hex: '#09090b' },
      { name: 'Atlas White', hex: '#fafafa' }
    ],
    specs: {
      power: '160 bhp (1.5L Turbo Petrol) / 115 bhp (1.5L Diesel)',
      torque: '253 Nm (Turbo) / 250 Nm (Diesel)',
      transmission: '7-Speed DCT / 6-Speed AT / 6-Speed MT',
      features: 'Panoramic Sunroof, Bose 8-Speaker Audio, 360 Camera, Dual Zone AC',
      safetyRating: 'Level 2 ADAS + 6 Airbags Standard'
    },
    bulkBuyAvailable: true,
    bulkBuyDealId: 'deal-creta',
    variants: [
      { name: 'E 1.5 Petrol MT', price: '₹10.99 Lakh' },
      { name: 'SX(O) 1.5 Turbo Petrol 7DCT', price: '₹20.00 Lakh' },
      { name: 'SX(O) 1.5 Diesel 6AT Knight Edition', price: '₹20.15 Lakh' }
    ]
  }
];

export const mockVehicleBulkDeals = [
  {
    id: 'deal-thar-roxx',
    vehicleId: 'thar-roxx',
    title: 'Mahindra Thar Roxx 4x4 - Festive Fleet & Group Pool',
    category: 'cars',
    dealer: 'Sireesh Auto Authorized Dealer',
    dealerCity: 'Pune & Mumbai Region',
    regularPrice: '₹20.49 Lakh',
    groupPrice: '₹18.85 Lakh',
    savings: '₹1,64,000 off on-road',
    buyersNeeded: 15,
    buyersJoined: 11,
    daysLeft: 4,
    status: 'hot',
    img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop',
    perks: ['Zero Waiting Period Priority Delivery', 'Free 7-Yr Anti-Rust Coating', 'Free Floor Mats & Mudflaps Kit'],
    tiers: [
      { buyers: 5, benefit: '₹40,000 Direct Cash Discount' },
      { buyers: 10, benefit: '₹90,000 Cash Discount + Zero Dep Insurance Upgrade' },
      { buyers: 15, benefit: '₹1,64,000 Total Benefit + VIP Priority Delivery + 3-Yr Warranty' }
    ],
    joinedUsers: [
      { name: 'Vikram Patel', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop' },
      { name: 'Rohan Mehra', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=150&auto=format&fit=crop' },
      { name: 'Ananya S.', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop' },
      { name: 'Karthik Rao', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop' }
    ]
  },
  {
    id: 'deal-hunter-350',
    vehicleId: 'hunter-350',
    title: 'Royal Enfield Hunter 350 - Pune Riders Collective Bulk Buy',
    category: 'bikes',
    dealer: 'Kings Auto Royal Enfield Brand Store',
    dealerCity: 'Pune Central & Baner',
    regularPrice: '₹1,75,000',
    groupPrice: '₹1,56,500',
    savings: '₹18,500 off on-road',
    buyersNeeded: 20,
    buyersJoined: 17,
    daysLeft: 2,
    status: 'urgent',
    img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop',
    perks: ['Official RE Touring Seat Included', 'Free Bar-End Mirrors', 'First 3 Labor Services Free'],
    tiers: [
      { buyers: 8, benefit: '₹6,000 Direct Cashback' },
      { buyers: 15, benefit: '₹12,000 Discount + Free Touring Seat (Worth ₹4,500)' },
      { buyers: 20, benefit: '₹18,500 Total Discount + RE Helmets + VIP Delivery Ceremony' }
    ],
    joinedUsers: [
      { name: 'Amit Joshi', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop' },
      { name: 'Saurabh Nair', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop' },
      { name: 'Pooja K.', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop' }
    ]
  },
  {
    id: 'deal-curvv-ev',
    vehicleId: 'curvv-ev',
    title: 'Tata Curvv EV 55 kWh - Corporate & Green Commuters Pool',
    category: 'cars',
    dealer: 'Garve Tata EV Hub',
    dealerCity: 'Pune Hinjewadi & Wakad Tech Corridor',
    regularPrice: '₹21.99 Lakh',
    groupPrice: '₹20.10 Lakh',
    savings: '₹1,89,000 Total Value',
    buyersNeeded: 10,
    buyersJoined: 7,
    daysLeft: 5,
    status: 'active',
    img: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=1200&auto=format&fit=crop',
    perks: ['Free 7.2 kW Fast Home Wallbox + Installation', '1 Year Free Tata Power EV Charging', 'Zero RTO Processing Fee'],
    tiers: [
      { buyers: 4, benefit: '₹50,000 Cash Discount' },
      { buyers: 7, benefit: '₹1,10,000 Discount + Free 7.2kW AC Wallbox (Worth ₹55,000)' },
      { buyers: 10, benefit: '₹1,89,000 Value + 1 Year Public DC Charging Access' }
    ],
    joinedUsers: [
      { name: 'Devendra Patil', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop' },
      { name: 'Neha V.', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop' }
    ]
  },
  {
    id: 'deal-ola-s1-pro',
    vehicleId: 'ola-s1-pro',
    title: 'Ola S1 Pro Gen 2 - Tech Park Campus Group Pre-order',
    category: 'bikes',
    dealer: 'Ola Experience Hub',
    dealerCity: 'Bangalore & Pune',
    regularPrice: '₹1,34,999',
    groupPrice: '₹1,18,999',
    savings: '₹16,000 Instant Subsidy & Group Off',
    buyersNeeded: 25,
    buyersJoined: 21,
    daysLeft: 3,
    status: 'almost_full',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=1200&auto=format&fit=crop',
    perks: ['Free Ola Hypercharger 1-Year Pass', 'Free Care+ Plan with Roadside Assistance', 'Direct Doorstep Delivery'],
    tiers: [
      { buyers: 10, benefit: '₹6,000 Direct Off' },
      { buyers: 18, benefit: '₹11,000 Off + Free Care+ Protection' },
      { buyers: 25, benefit: '₹16,000 Off + Hypercharger 1-Yr Free Charging' }
    ],
    joinedUsers: [
      { name: 'Sneha R.', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop' },
      { name: 'Tanmay C.', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop' }
    ]
  }
];

export const mockVehicleDemandPools = [
  {
    id: 'pool-thar-roxx-pune',
    creator: 'Rajesh Kulkarni',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
    title: '10 Buyers for Thar Roxx 4x4 Diesel AT in Pune West',
    category: 'cars',
    targetModel: 'Mahindra Thar Roxx AX7L 4x4 Diesel',
    location: 'Baner / Wakad / Hinjewadi, Pune',
    budgetTarget: '₹18.5 - 20 Lakh',
    buyersNeeded: 10,
    buyersJoined: 8,
    bidsReceived: 3,
    bestBid: 'Sireesh Auto (₹1.15L Group Discount + Immediate Allocation)',
    daysLeft: 6
  },
  {
    id: 'pool-creta-knight',
    creator: 'Shweta Deshmukh',
    creatorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop',
    title: 'Creta Knight Edition Year-End Delivery Pool',
    category: 'cars',
    targetModel: 'Hyundai Creta Knight Edition Diesel AT',
    location: 'Mumbai & Thane',
    budgetTarget: '₹18 - 20 Lakh',
    buyersNeeded: 12,
    buyersJoined: 9,
    bidsReceived: 4,
    bestBid: 'Modi Hyundai (₹85,000 Off + Free Accessories Pack)',
    daysLeft: 8
  },
  {
    id: 'pool-hunter-rebel',
    creator: 'Prateek Sharma',
    creatorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop',
    title: 'Hunter 350 Dapper/Rebel Weekend Commuters Pool',
    category: 'bikes',
    targetModel: 'Royal Enfield Hunter 350 (Dapper Series)',
    location: 'Bangalore (Whitefield & Indiranagar)',
    budgetTarget: '₹1.55 - 1.70 Lakh',
    buyersNeeded: 15,
    buyersJoined: 13,
    bidsReceived: 2,
    bestBid: 'Acclaim Motors (₹14,000 Off + Free Riding Jacket)',
    daysLeft: 3
  }
];

export const mockVehicleCommunities = [
  {
    id: 'comm-thar-owners',
    name: 'Thar 4x4 Off-Roaders Club',
    members: '12.4k Members',
    category: 'cars',
    avatar: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=150&auto=format&fit=crop',
    description: 'Trail drives, modifications, recovery tips, and group buying accessories for Mahindra Thar & Roxx owners.'
  },
  {
    id: 'comm-ev-india',
    name: 'EV Innovators & Owners India',
    members: '28.1k Members',
    category: 'ev',
    avatar: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=150&auto=format&fit=crop',
    description: 'Charging station updates, battery degradation reviews, road trip planning, and corporate EV fleet pools.'
  },
  {
    id: 'comm-re-riders',
    name: 'Royal Enfield Brotherhood Pune',
    members: '19.8k Members',
    category: 'bikes',
    avatar: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=150&auto=format&fit=crop',
    description: 'Weekend rides to Western Ghats, DIY maintenance, exhaust tuning, and dealer group discounts.'
  }
];
