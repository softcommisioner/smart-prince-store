import {
  BankAccount,
  MobileMoneyAccount,
  Order,
  PaymentDetails,
  Product,
  StoreInfo,
} from "../types/store.js";

export const STORE_INFO: StoreInfo = {
  name: "PRINCE ONLINE STORE",
  phone: "+250793863781",
  whatsappUrl: "https://wa.me/250793863781",
  email: "kigalisecuritycameras@gmail.com",
  address: "KG 161 ST, KG 153 St, Kigali, Rwanda",
};

export const STORE_BUSINESS_NAME = "KIGALI SECURITY CAMERAS LTD";
export const STORE_BUSINESS_TAGLINE = "SECURE TODAY, PROTECT TOMORROW.";
export const STORE_PAYMENT_PHONE = "+250 793 863 781";
export const STORE_PAYMENT_EMAIL = "kigalisecuritycameras@gmail.com";

export const DEFAULT_STORE_BANK_ACCOUNTS: BankAccount[] = [
  {
    bankName: "Bank of Kigali (BK)",
    accountNumber: "100165474982",
    accountName: "HIRWA PETER PRINCE",
  },
  {
    bankName: "Bank of Africa (BOA)",
    accountNumber: "01434500008",
    accountName: "HIRWA PETER PRINCE",
  },
  {
    bankName: "Equity Bank",
    accountNumber: "4015101172755",
    accountName: "HIRWA PETER PRINCE",
  },
];

export const DEFAULT_STORE_MOBILE_MONEY: MobileMoneyAccount | null = {
  provider: "MTN MoMo",
  number: "+250793863781",
  accountName: "HIRWA PETER PRINCE",
};

export const DEFAULT_STORE_PAYMENT_DETAILS: PaymentDetails = {
  bankAccounts: DEFAULT_STORE_BANK_ACCOUNTS,
  mobileMoney: DEFAULT_STORE_MOBILE_MONEY,
};

export const BANK_NAME_OPTIONS = [
  "Bank of Kigali (BK)",
  "Bank of Africa (BOA)",
  "Equity Bank",
  "I&M Bank",
  "Ecobank",
  "GT Bank",
  "Bank of Commerce, Development and Investment (BCDI)",
  "Zigama Credit and Savings Bank",
  "Other Bank",
];

export const MOMO_PROVIDER_OPTIONS = ["MTN MoMo", "Airtel Money"];


export const HERO_IMAGE_PATH =
  "/src/assets/images/hero_electronics_showcase_1796506149406.jpg";

export const FREE_KIGALI_DELIVERY_THRESHOLD_FRW = 300000;
export const KIGALI_COURIER_FEE_FRW = 3000;
export const UPCOUNTRY_RWANDA_FEE_FRW = 7500;

export function formatFrw(amount: number): string {
  return `${Math.round(amount).toLocaleString("en-US")} FRW`;
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "sp-cam-sony-a7iv",
    sku: "SP-CAM-01",
    name: "Sony Alpha A7 IV Mirrorless + 50mm f/1.4 Kit",
    brand: "Sony",
    category: "Cameras",
    priceFrw: 3250000,
    stock: 4,
    featured: true,
    imageUrl: "/src/assets/images/product_sony_alpha_camera_1796506149641.jpg",
    visualPreset: "sony-camera",
    description:
      "33MP full-frame Exmor R CMOS sensor with 4K 60p 10-bit video recording, real-time Eye AF, and bundled 50mm prime lens. Ready for immediate pickup or same-day Kigali delivery. Also available for daily rental in Kigali.",
    specs: {
      Sensor: "33MP Full-Frame Exmor R",
      Video: "4K 60p 10-bit 4:2:2",
      Mount: "Sony E-Mount",
      Stabilization: "5-Axis In-Body (5.5 stops)",
      Included: "Body, 50mm f/1.4 Lens, Battery, Strap",
    },
    offerType: "both",
    rentalAvailable: true,
    rentalPricePerDayFrw: 85000,
    rentalDepositFrw: 200000,
  },
  {
    id: "sp-phn-titanium-16",
    sku: "SP-PHN-01",
    name: "iPhone 16 Pro Max Titanium 256GB",
    brand: "Apple",
    category: "Phones & Tablets",
    priceFrw: 1780000,
    stock: 7,
    featured: true,
    imageUrl: "/src/assets/images/product_flagship_smartphone_1796506150022.jpg",
    visualPreset: "flagship-phone",
    description:
      "Factory unlocked Grade-5 titanium flagship with 6.9-inch Super Retina XDR 120Hz display, 48MP triple Pro camera system, and USB-C fast charging. Sealed box in Kigali stock.",
    specs: {
      Display: '6.9" OLED ProMotion 120Hz',
      Storage: "256GB NVMe",
      Camera: "48MP Main + 48MP Ultra Wide + 5x Telephoto",
      Network: "5G / Dual eSIM + Physical SIM",
      Warranty: "12 Months Store & Official Support",
    },
  },
  {
    id: "sp-lap-probook-14",
    sku: "SP-LAP-01",
    name: "ProBook Aero 14 Aluminum Creator Ultrabook",
    brand: "HP / Intel",
    category: "Laptops & Computers",
    priceFrw: 1420000,
    stock: 5,
    featured: true,
    imageUrl: "/src/assets/images/product_ultrabook_laptop_1796506149932.jpg",
    visualPreset: "ultrabook",
    description:
      "CNC-machined silver aluminum chassis powered by Core Ultra 7 processor, 16GB LPDDR5X RAM, and 1TB PCIe Gen 4 SSD. Built for software engineers, students, and studios in Rwanda.",
    specs: {
      Processor: "Intel Core Ultra 7 155H (16-Core)",
      Memory: "16GB LPDDR5X",
      Storage: "1TB NVMe PCIe 4.0 SSD",
      Display: '14.0" 2.8K IPS Anti-Glare',
      Battery: "Up to 13 Hours + 65W USB-C",
    },
  },
  {
    id: "sp-sec-4k-duo",
    sku: "SP-SEC-01",
    name: "4K PoE Dual Turret & Bullet Security Camera Kit",
    brand: "Hikvision Pro",
    category: "Security Cameras",
    priceFrw: 385000,
    stock: 11,
    featured: true,
    imageUrl: "/src/assets/images/product_security_camera_1796506150502.jpg",
    visualPreset: "security-cctv",
    description:
      "Weatherproof IP67 8MP 4K outdoor surveillance pair with ColorVu night vision, smart human/vehicle motion alerts to your smartphone, and 2-way audio.",
    specs: {
      Resolution: "8MP 4K Ultra HD (3840 x 2160)",
      NightVision: "30m Full-Color + IR",
      Protection: "IP67 Weatherproof Metal",
      Power: "PoE (802.3af) or 12V DC",
      Storage: "MicroSD up to 512GB / NVR Ready",
    },
  },
  {
    id: "sp-prt-telephoto-kit",
    sku: "SP-PRT-01",
    name: "70-200mm f/2.8 Telephoto Lens + Mount Adapter & Battery",
    brand: "Canon / Sigma",
    category: "Camera Parts",
    priceFrw: 1190000,
    stock: 3,
    featured: true,
    imageUrl: "/src/assets/images/product_camera_lens_parts_1796506150420.jpg",
    visualPreset: "lens-parts",
    description:
      "Fast constant-aperture f/2.8 telephoto zoom lens bundled with precision electronic EF-to-mirrorless mount converter and high-capacity 2700mAh lithium battery.",
    specs: {
      FocalLength: "70-200mm Constant f/2.8",
      OpticalIS: "4-Stop Optical Stabilization",
      FilterSize: "77mm Front Thread",
      Adapter: "Auto-Focus Electronic Mount Ring",
      Battery: "2700mAh Li-Ion Backup Pack",
    },
  },
  {
    id: "sp-cam-nikon-z6iii",
    sku: "SP-CAM-02",
    name: "Nikon Z6 III Full-Frame Mirrorless Camera",
    brand: "Nikon",
    category: "Cameras",
    priceFrw: 2980000,
    stock: 3,
    featured: true,
    visualPreset: "nikon-camera",
    description:
      "Partially stacked 24.5MP CMOS sensor delivering 6K internal RAW video, blazing 20fps continuous shooting, and ultra-bright 5760k-dot EVF for weddings and commercial shoots.",
    specs: {
      Sensor: "24.5MP Partially Stacked CMOS",
      Video: "6K/60p N-RAW & 4K/120p",
      Autofocus: "299-Point Deep Learning Detection",
      CardSlots: "CFexpress Type B + SD UHS-II",
      Mount: "Nikon Z-Mount",
    },
  },
  {
    id: "sp-phn-tab-s9",
    sku: "SP-TAB-01",
    name: "Galaxy Tab S9 FE 5G + S-Pen 128GB",
    brand: "Samsung",
    category: "Phones & Tablets",
    priceFrw: 690000,
    stock: 6,
    visualPreset: "tablet",
    description:
      "10.9-inch 90Hz display tablet with included S-Pen stylus, IP68 water resistance, and 8000mAh all-day battery for creative sketching and field work.",
    specs: {
      Screen: '10.9" WUXGA+ 90Hz',
      Memory: "6GB RAM / 128GB + microSD",
      Stylus: "S-Pen Included in Box",
      Battery: "8000mAh 45W Fast Charge",
      Durability: "IP68 Water & Dust Resistant",
    },
  },
  {
    id: "sp-elc-anc-studio",
    sku: "SP-ELC-01",
    name: "WH-1000XM5 Wireless Noise-Canceling Headphones",
    brand: "Sony",
    category: "Electronics",
    priceFrw: 445000,
    stock: 9,
    visualPreset: "headphones",
    description:
      "Industry-leading dual-processor active noise cancellation, 8 beamforming microphones for clear calls, and 30-hour battery life with multipoint Bluetooth.",
    specs: {
      Battery: "30 Hours ANC On (USB-C PD)",
      Drivers: "30mm Precision Carbon Fiber",
      Microphones: "8-Mic AI Voice Isolation",
      Connectivity: "Bluetooth 5.2 + 3.5mm Aux",
      Case: "Collapsible Carry Case Included",
    },
  },
  {
    id: "sp-elc-qled-55",
    sku: "SP-ELC-02",
    name: '55" 4K QLED Google Smart TV (HDR10+)',
    brand: "TCL / Hisense",
    category: "Electronics",
    priceFrw: 760000,
    stock: 4,
    visualPreset: "smart-tv",
    description:
      "Quantum Dot 4K panel with Dolby Vision, 120Hz Game Accelerator, and built-in Google TV apps ready for home cinema and conference rooms in Kigali.",
    specs: {
      Panel: '55" 4K Quantum Dot QLED',
      Refresh: "60Hz Native / 120Hz VRR",
      Audio: "Dolby Atmos 30W Speakers",
      Ports: "3x HDMI 2.1, 2x USB, Optical",
      Platform: "Google TV + Chromecast Built-in",
    },
  },
  {
    id: "sp-acc-gan-65w",
    sku: "SP-ACC-01",
    name: "65W 3-Port GaN Fast Charger + Braided USB-C Cable",
    brand: "Anker",
    category: "Accessories",
    priceFrw: 48000,
    stock: 22,
    visualPreset: "gan-charger",
    description:
      "Compact Gallium Nitride wall charger capable of fast-charging a MacBook/Ultrabook, smartphone, and camera battery simultaneously with active thermal protection.",
    specs: {
      Output: "65W Max Power Delivery 3.0",
      Ports: "2x USB-C + 1x USB-A",
      Cable: "2m 100W Braided USB-C Included",
      Plug: "UK / Rwanda Type-G Wall Plug",
      Protection: "Over-Voltage & Surge Guard",
    },
  },
  {
    id: "sp-acc-ssd-2tb",
    sku: "SP-ACC-02",
    name: "T7 Shield 2TB Rugged Portable NVMe SSD",
    brand: "Samsung",
    category: "Accessories",
    priceFrw: 245000,
    stock: 10,
    visualPreset: "nvme-ssd",
    description:
      "1050MB/s external USB 3.2 Gen 2 solid-state drive built for photographers and videographers editing 4K RAW footage on location.",
    specs: {
      Capacity: "2TB NVMe Flash",
      ReadSpeed: "Up to 1,050 MB/s",
      Protection: "IP65 Dust/Water + 3m Drop Rated",
      Interface: "USB-C 3.2 Gen 2 (10Gbps)",
      Compatibility: "Windows, macOS, Android, iPhone ProRes",
    },
  },
  {
    id: "sp-sec-solar-ptz",
    sku: "SP-SEC-02",
    name: "Solar 4G LTE Outdoor PTZ Security Camera",
    brand: "Ezviz / Reolink",
    category: "Security Cameras",
    priceFrw: 295000,
    stock: 8,
    visualPreset: "solar-ptz",
    description:
      "Wire-free 2K Pan-Tilt-Zoom security camera powered by a 6W monocrystalline solar panel and MTN/Airtel 4G SIM card—ideal for farms, sites, and gates without Wi-Fi.",
    specs: {
      Connectivity: "4G LTE SIM (MTN & Airtel Rwanda)",
      Resolution: "2K QHD 2560 x 1440",
      PanTilt: "355Â° Horizontal / 140Â° Vertical",
      Power: "10,400mAh Battery + 6W Solar Panel",
      Detection: "PIR Human Tracking + Siren",
    },
  },
  {
    id: "sp-gear-tripod-pro",
    sku: "SP-GEAR-01",
    name: "Pro Carbon Fiber Tripod with Fluid Head",
    brand: "Manfrotto Style",
    category: "Photography Accessories",
    priceFrw: 185000,
    stock: 8,
    featured: true,
    imageUrl: "/src/assets/images/product_camera_lens_parts_1796506150420.jpg",
    visualPreset: "lens-parts",
    description:
      "Stable carbon-fiber tripod with fluid video head, quick-release plate, and adjustable height. Ideal for cameras and smartphones. Available for rent or purchase.",
    specs: {
      Material: "Carbon Fiber / Aluminum",
      "Max Load": "8 kg",
      Height: "160 cm max",
      Head: "Fluid Pan/Tilt",
      Use: "Photo & Video",
    },
    offerType: "both",
    rentalAvailable: true,
    rentalPricePerDayFrw: 15000,
    rentalDepositFrw: 50000,
  },
  {
    id: "sp-gear-led-light",
    sku: "SP-GEAR-02",
    name: "LED Video Light Panel Kit (2-Pack)",
    brand: "Neewer",
    category: "Photography Accessories",
    priceFrw: 220000,
    stock: 6,
    imageUrl: "/src/assets/images/hero_electronics_showcase_1796506149406.jpg",
    visualPreset: "smart-tv",
    description:
      "Bi-color LED light panels with stands, diffusers, and brightness control. Perfect for studio, events, and content creation. Rent or buy in Kigali.",
    specs: {
      Type: "Bi-Color LED Panel",
      "Color Temp": "3200K-5600K",
      Power: "AC / Battery",
      Kit: "2 Panels, 2 Stands, Carry Bag",
    },
    offerType: "both",
    rentalAvailable: true,
    rentalPricePerDayFrw: 20000,
    rentalDepositFrw: 60000,
  },
  {
    id: "sp-gear-lens-85mm",
    sku: "SP-GEAR-03",
    name: "85mm f/1.8 Portrait Lens (Sony E-Mount)",
    brand: "Sony",
    category: "Photography Accessories",
    priceFrw: 650000,
    stock: 3,
    imageUrl: "/src/assets/images/product_camera_lens_parts_1796506150420.jpg",
    visualPreset: "lens-parts",
    description:
      "Sharp 85mm prime lens for portraits and events with beautiful background blur. Available to buy or rent from PRINCE ONLINE STORE.",
    specs: {
      Mount: "Sony E-Mount",
      Aperture: "f/1.8",
      "Focus": "Fast AF",
      Ideal: "Portraits / Events",
    },
    offerType: "both",
    rentalAvailable: true,
    rentalPricePerDayFrw: 35000,
    rentalDepositFrw: 150000,
  },
  {
    id: "sp-gear-gimbal",
    sku: "SP-GEAR-04",
    name: "3-Axis Handheld Gimbal Stabilizer",
    brand: "DJI RS Style",
    category: "Photography Accessories",
    priceFrw: 420000,
    stock: 4,
    imageUrl: "/src/assets/images/product_sony_alpha_camera_1796506149641.jpg",
    visualPreset: "sony-camera",
    description:
      "Smooth 3-axis gimbal for mirrorless cameras and phones. Great for weddings, reels, and professional video shoots. Rent or buy.",
    specs: {
      Axes: "3-Axis Stabilization",
      Payload: "Up to 3 kg",
      Battery: "Up to 10 hours",
      Modes: "Pan Follow / Lock / FPV",
    },
    offerType: "both",
    rentalAvailable: true,
    rentalPricePerDayFrw: 30000,
    rentalDepositFrw: 100000,
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "SP-1041",
    createdAt: "2026-12-05T09:15:00.000Z",
    customerName: "Jean Bosco Habimana",
    phone: "+250788412903",
    district: "Gasabo, Kigali",
    address: "Kacyiru, KG 548 St, Near Telecom House",
    deliveryZone: "kigali-courier",
    paymentMethod: "Mobile Money",
    deliveryFeeFrw: 0,
    subtotalFrw: 385000,
    totalFrw: 385000,
    status: "Out for Delivery",
    items: [
      {
        productId: "sp-sec-4k-duo",
        name: "4K PoE Dual Turret & Bullet Security Camera Kit",
        priceFrw: 385000,
        quantity: 1,
      },
    ],
  },
  {
    id: "SP-1042",
    createdAt: "2026-12-05T11:40:00.000Z",
    customerName: "Aline Uwimana",
    phone: "+250783229140",
    district: "Nyarugenge, Kigali",
    address: "KN 4 Ave, CHIC Complex Pickup / Courier",
    deliveryZone: "kigali-courier",
    paymentMethod: "Bank",
    deliveryFeeFrw: 3000,
    subtotalFrw: 293000,
    totalFrw: 296000,
    status: "Confirmed",
    items: [
      {
        productId: "sp-acc-ssd-2tb",
        name: "T7 Shield 2TB Rugged Portable NVMe SSD",
        priceFrw: 245000,
        quantity: 1,
      },
      {
        productId: "sp-acc-gan-65w",
        name: "65W 3-Port GaN Fast Charger + Braided USB-C Cable",
        priceFrw: 48000,
        quantity: 1,
      },
    ],
  },
];

