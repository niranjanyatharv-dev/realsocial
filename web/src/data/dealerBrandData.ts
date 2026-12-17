export const mockBrands = [
  {
    id: 'mahindra-auto',
    name: 'Mahindra Auto',
    type: 'brand',
    category: 'cars',
    tagline: 'Explore the Impossible • India’s Leading SUV Brand',
    logo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop',
    coverImg: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1600&auto=format&fit=crop',
    rating: 4.9,
    reviewsCount: 1420,
    isVerified: true,
    verificationBadge: 'Official OEM Manufacturer',
    headquarters: 'Mumbai, Maharashtra',
    established: 1945,
    description: 'Mahindra & Mahindra is India’s premier utility vehicle manufacturer, celebrated for rugged authentic SUVs engineered for adventure and luxury, including the Thar Roxx, Scorpio-N, and XUV700.',
    modelsCount: 8,
    activeBulkPools: 3,
    dealershipsCount: 420,
    models: [
      { id: 'thar-roxx', name: 'Mahindra Thar Roxx 4x4', price: '₹12.99L - 20.49L', img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=600&auto=format&fit=crop', tag: 'NEW LAUNCH' },
      { id: 'xuv700', name: 'Mahindra XUV700 AX7L', price: '₹13.99L - 26.99L', img: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=600&auto=format&fit=crop', tag: 'PREMIUM SUV' },
      { id: 'scorpio-n', name: 'Mahindra Scorpio-N', price: '₹13.60L - 24.54L', img: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=600&auto=format&fit=crop', tag: 'D-SEGMENT' }
    ],
    dealers: [
      { id: 'sireesh-auto', name: 'Sireesh Auto Authorized Dealer', city: 'Pune West & Baner', rating: 4.9, openDeals: 2 },
      { id: 'automotive-mahindra', name: 'Automotive Mahindra Flagship', city: 'Mumbai Central', rating: 4.8, openDeals: 1 }
    ],
    communityClub: { name: 'Thar 4x4 Off-Roaders Club', members: '12.4k Members' }
  },
  {
    id: 'tata-ev',
    name: 'Tata Passenger Electric Mobility (TPEM)',
    type: 'brand',
    category: 'ev',
    tagline: 'Leading India’s EV Revolution • Born Electric',
    logo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=80&w=200&auto=format&fit=crop',
    coverImg: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=1600&auto=format&fit=crop',
    rating: 4.8,
    reviewsCount: 2850,
    isVerified: true,
    verificationBadge: 'Official EV OEM',
    headquarters: 'Pune & Mumbai',
    established: 1945,
    description: 'Tata Motors Electric Mobility commands over 70% of India’s electric passenger market, pioneering sustainable mobility with the Curvv EV, Nexon EV, and Punch EV.',
    modelsCount: 6,
    activeBulkPools: 4,
    dealershipsCount: 380,
    models: [
      { id: 'curvv-ev', name: 'Tata Curvv EV (585 km Range)', price: '₹17.49L - 21.99L', img: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=600&auto=format&fit=crop', tag: 'SUV COUPE' },
      { id: 'nexon-ev', name: 'Tata Nexon.ev Long Range', price: '₹14.49L - 19.29L', img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=600&auto=format&fit=crop', tag: 'BESTSELLER EV' }
    ],
    dealers: [
      { id: 'garve-tata', name: 'Garve Tata EV Hub', city: 'Hinjewadi & Wakad, Pune', rating: 4.8, openDeals: 2 }
    ],
    communityClub: { name: 'EV Innovators & Owners India', members: '28.1k Members' }
  },
  {
    id: 'royal-enfield',
    name: 'Royal Enfield',
    type: 'brand',
    category: 'bikes',
    tagline: 'Pure Motorcycling since 1901 • Made Like a Gun',
    logo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop',
    coverImg: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1600&auto=format&fit=crop',
    rating: 4.9,
    reviewsCount: 4200,
    isVerified: true,
    verificationBadge: 'Official Brand Manufacturer',
    headquarters: 'Chennai, Tamil Nadu',
    established: 1901,
    description: 'The oldest global motorcycle brand in continuous production. Creators of modern classics, roadsters, and adventure tourers including the Hunter 350, Classic 350, and Himalayan 450.',
    modelsCount: 9,
    activeBulkPools: 5,
    dealershipsCount: 1100,
    models: [
      { id: 'hunter-350', name: 'Royal Enfield Hunter 350', price: '₹1.50L - 1.75L', img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600&auto=format&fit=crop', tag: 'URBAN ROADSTER' },
      { id: 'classic-350', name: 'Royal Enfield Classic 350', price: '₹1.93L - 2.25L', img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600&auto=format&fit=crop', tag: 'LEGEND' }
    ],
    dealers: [
      { id: 'kings-auto', name: 'Kings Auto Royal Enfield Store', city: 'Baner & Shivajinagar, Pune', rating: 4.9, openDeals: 2 }
    ],
    communityClub: { name: 'Royal Enfield Brotherhood Pune', members: '19.8k Members' }
  }
];

export const mockDealers = [
  {
    id: 'sireesh-auto',
    name: 'Sireesh Auto Authorized Mahindra Dealer',
    type: 'dealer',
    brandName: 'Mahindra Auto',
    brandId: 'mahindra-auto',
    category: 'cars',
    tagline: 'Pune & Western Maharashtra Premier 3S Facility',
    logo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop',
    coverImg: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1600&auto=format&fit=crop',
    rating: 4.9,
    reviewsCount: 520,
    isVerified: true,
    verificationBadge: 'Authorized 3S Dealership',
    reraOrLicense: 'MHDLR-PUN-2023-4491',
    address: 'Survey No. 45, Baner Highway Junction, Baner, Pune, Maharashtra 411045',
    city: 'Pune',
    state: 'Maharashtra',
    timings: 'Mon - Sun: 09:30 AM - 08:00 PM',
    phone: '+91 20 6790 8800',
    email: 'sales@sireeshauto.com',
    facilities: [
      'Doorstep Test Drives with GPS Fleet',
      'Dedicated RealSocial Bulk Buy VIP Desk',
      'In-House Finance & Insurance Hub',
      'Advanced 24-Bay Workshop & Paint Booth',
      'Instant Vehicle Exchange Valuation'
    ],
    inventory: [
      { id: 'thar-roxx', name: 'Mahindra Thar Roxx 4x4 (AX7L & AX3L)', price: '₹12.99L - 20.49L', readyStock: '4 Units Ready Stock', img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=600&auto=format&fit=crop' },
      { id: 'xuv700', name: 'Mahindra XUV700 AX7L Diesel AT', price: '₹19.99L - 26.99L', readyStock: '2 Units in Transit', img: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=600&auto=format&fit=crop' }
    ],
    activeDeals: [
      {
        id: 'deal-thar-roxx',
        title: 'Thar Roxx 4x4 Festive Pool',
        savings: '₹1,64,000 off on-road',
        buyersJoined: 11,
        buyersNeeded: 15,
        daysLeft: 4
      }
    ],
    recentReviews: [
      {
        author: 'Sanjay P.',
        rating: 5,
        date: '3 days ago',
        comment: 'Booked via the RealSocial Thar Roxx Bulk Pool. Got car delivery within 10 days with zero waiting hassle and all promised discounts!'
      },
      {
        author: 'Nitin Gore',
        rating: 5,
        date: '1 week ago',
        comment: 'Super fast doorstep test drive. The sales advisor brought the automatic 4x4 right to my office in Hinjewadi.'
      }
    ]
  },
  {
    id: 'kings-auto',
    name: 'Kings Auto Royal Enfield Store',
    type: 'dealer',
    brandName: 'Royal Enfield',
    brandId: 'royal-enfield',
    category: 'bikes',
    tagline: 'Exclusive Vintage & Modern Roadster Lounge',
    logo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop',
    coverImg: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1600&auto=format&fit=crop',
    rating: 4.9,
    reviewsCount: 880,
    isVerified: true,
    verificationBadge: 'Authorized Brand Flagship',
    reraOrLicense: 'REDLR-PUN-0912',
    address: 'Shop 10-14, Westend High Street, Aundh-Baner Link Road, Pune 411007',
    city: 'Pune',
    state: 'Maharashtra',
    timings: 'Mon - Sun: 10:00 AM - 08:30 PM',
    phone: '+91 20 4455 1200',
    email: 'contact@kingsautore.in',
    facilities: [
      'Custom Apparel & Riding Gear Studio',
      'Express 90-Minute Quick Service Bay',
      'Weekend Breakfast Ride Organizers',
      'Test Ride Fleet for All Models',
      'Exclusive Bulk Buy Allocation Partner'
    ],
    inventory: [
      { id: 'hunter-350', name: 'Royal Enfield Hunter 350 Dapper Ash & Rebel Red', price: '₹1.50L - 1.75L', readyStock: 'Immediate Delivery (12 Units)', img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600&auto=format&fit=crop' }
    ],
    activeDeals: [
      {
        id: 'deal-hunter-350',
        title: 'Hunter 350 Pune Riders Collective',
        savings: '₹18,500 off on-road',
        buyersJoined: 17,
        buyersNeeded: 20,
        daysLeft: 2
      }
    ],
    recentReviews: [
      {
        author: 'Prateek Deshmukh',
        rating: 5,
        date: '2 days ago',
        comment: 'Great showroom ambiance. The group buying pricing was verified and honored without any pushy sales tactics.'
      }
    ]
  },
  {
    id: 'garve-tata',
    name: 'Garve Tata EV Hub',
    type: 'dealer',
    brandName: 'Tata Passenger Electric Mobility',
    brandId: 'tata-ev',
    category: 'ev',
    tagline: 'Dedicated Electric Vehicle Experience & Supercharger Centre',
    logo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=80&w=200&auto=format&fit=crop',
    coverImg: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=1600&auto=format&fit=crop',
    rating: 4.8,
    reviewsCount: 390,
    isVerified: true,
    verificationBadge: 'Tata Authorized EV Hub',
    reraOrLicense: 'TATADLR-EV-2024-81',
    address: 'Near Bhumkar Chowk, Mumbai-Bangalore Highway, Wakad, Pune 411057',
    city: 'Pune',
    state: 'Maharashtra',
    timings: 'Mon - Sun: 09:00 AM - 08:30 PM',
    phone: '+91 20 8899 4433',
    email: 'evsales@garvetata.com',
    facilities: [
      'Dual 60kW DC Fast Chargers (Open 24/7)',
      'Home Wallbox Installation Support',
      'EV Battery Health Check Lab',
      'Doorstep Curvv EV Test Rides',
      'Corporate Green Fleet Partner'
    ],
    inventory: [
      { id: 'curvv-ev', name: 'Tata Curvv EV 55 kWh (Empowered+ & Accomplished)', price: '₹17.49L - 21.99L', readyStock: '7 Units Allocated', img: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=600&auto=format&fit=crop' }
    ],
    activeDeals: [
      {
        id: 'deal-curvv-ev',
        title: 'Curvv EV Corporate Pool',
        savings: '₹1,89,000 value',
        buyersJoined: 7,
        buyersNeeded: 10,
        daysLeft: 5
      }
    ],
    recentReviews: [
      {
        author: 'Ramesh Sen',
        rating: 5,
        date: '5 days ago',
        comment: 'Super knowledgeable staff regarding EV subsidies and home wallbox installation. 5 stars.'
      }
    ]
  }
];
