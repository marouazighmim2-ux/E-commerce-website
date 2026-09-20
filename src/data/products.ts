export type CategoryKey =
    | 'phones'
    | 'laptops'
    | 'tablets'
    | 'audio'
    | 'monitors'
    | 'chargers'
    | 'cables'
    | 'cases'
    | 'smartwatches'
    | 'gaming'
    | 'spare-parts';

export interface Category {
    key: CategoryKey;
    name: string;
    icon:
        | 'Smartphone'
        | 'Laptop'
        | 'Tablet'
        | 'Headphones'
        | 'Monitor'
        | 'Cable'
        | 'BatteryCharging'
        | 'ShoppingBag'
        | 'Watch'
        | 'Gamepad2'
        | 'Wrench';
    image: string;
}

// Single source of truth for categories — used by the Navbar shortcuts AND the Shop
// page filter, so a category always maps to the exact same set of products.
export const categories: Category[] = [
    {
        key: 'phones',
        name: 'Phones',
        icon: 'Smartphone',
        image: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'laptops',
        name: 'Laptops',
        icon: 'Laptop',
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'tablets',
        name: 'Tablets',
        icon: 'Tablet',
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'audio',
        name: 'Audio',
        icon: 'Headphones',
        image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'monitors',
        name: 'Monitors',
        icon: 'Monitor',
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'chargers',
        name: 'Chargers',
        icon: 'BatteryCharging',
        image: 'https://images.unsplash.com/photo-1625695287693-02cda5421711?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'cables',
        name: 'Cables',
        icon: 'Cable',
        image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'cases',
        name: 'Cases',
        icon: 'ShoppingBag',
        image: 'https://images.unsplash.com/photo-1601593346740-925612772716?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'smartwatches',
        name: 'ساعات ذكية',
        icon: 'Watch',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'gaming',
        name: 'Gaming',
        icon: 'Gamepad2',
        image: 'https://images.unsplash.com/photo-1592840062661-a5a7f78e2056?q=80&w=600&auto=format&fit=crop',
    },
    {
        key: 'spare-parts',
        name: 'Spare Parts',
        icon: 'Wrench',
        image: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?q=80&w=600&auto=format&fit=crop',
    },
];

export interface Product {
    id: string | number;
    source?: 'local' | 'api';
    name: string;
    slug: string;

    price: number;
    originalPrice?: number;

    image: string;
    images?: string[];

    category: CategoryKey;

    brand: string;
    model?: string;
    sku: string;

    stock: number;

    description: string;

    specifications?: Record<string, string>;

    rating?: number;
    reviewCount?: number;

    badge?: string;
    condition?: string;
    warranty?: string;
    shipping?: string;
    returnPolicy?: string;
    isDeal?: boolean;
    isFeatured?: boolean;
}

// Full catalogue used by the Shop page. Every product carries exactly ONE
// category key from the list above — this is what fixes the mixing issue
// (previously "Phones" had no matching products, so filtering fell back to
// showing everything).
export const shopProducts: Product[] = [
    // ==================== PHONES ====================
    {
        id: 1,
        name: 'Samsung Galaxy A55',
        slug: 'samsung-galaxy-a55',
        price: 349990,
        category: 'phones',
        brand: 'Samsung',
        model: 'Galaxy A55',
        sku: 'SAM-A55-256',
        stock: 15,
        image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=1200&auto=format&fit=crop',
        description: 'Samsung Galaxy A55 smartphone with a modern display and powerful performance.',
        specifications: {
            storage: '256GB',
            ram: '8GB',
            display: '6.6 inch',
            battery: '5000mAh',
        },
        rating: 4.7,
        reviewCount: 28,
    },

    // ==================== LAPTOPS ====================
    {
        id: 2,
        name: 'Lenovo IdeaPad Slim 3 15.6"',
        slug: 'lenovo-ideapad-slim-3-15-6',
        price: 389990,
        originalPrice: 629990,
        category: 'laptops',
        brand: 'Lenovo',
        model: 'IdeaPad Slim 3',
        sku: 'LEN-IPS3-15',
        stock: 12,
        image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=1200&auto=format&fit=crop',
        description: 'Lenovo IdeaPad Slim 3 laptop with a 15.6-inch display, great for everyday use.',
        specifications: {
            storage: '256GB SSD',
            ram: '8GB',
            display: '15.6 inch',
            processor: 'Intel Core i5',
        },
        rating: 4.4,
        reviewCount: 56,
    },
    {
        id: 3,
        name: 'Dell 16S 16" 2K Touchscreen Laptop',
        slug: 'dell-16s-16-2k-touchscreen-laptop',
        price: 899990,
        originalPrice: 1549990,
        category: 'laptops',
        brand: 'Dell',
        model: '16S',
        sku: 'DEL-16S-2K',
        stock: 7,
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=1200&auto=format&fit=crop',
        description: 'Dell 16S laptop with a stunning 16-inch 2K touchscreen display, premium performance.',
        specifications: {
            storage: '512GB SSD',
            ram: '16GB',
            display: '16 inch 2K Touchscreen',
            processor: 'Intel Core i7',
        },
        rating: 4.8,
        reviewCount: 41,
    },

    // ==================== TABLETS ====================
    {
        id: 4,
        name: 'Samsung Galaxy Tab S9',
        slug: 'samsung-galaxy-tab-s9',
        price: 699990,
        originalPrice: 799990,
        category: 'tablets',
        brand: 'Samsung',
        model: 'Galaxy Tab S9',
        sku: 'SAM-TABS9-128',
        stock: 10,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=1200&auto=format&fit=crop',
        description: 'Samsung Galaxy Tab S9 with a stunning display and powerful performance for work and play.',
        specifications: {
            storage: '128GB',
            ram: '8GB',
            display: '11 inch OLED',
            battery: '8400mAh',
        },
        rating: 4.6,
        reviewCount: 34,
    },
    {
        id: 5,
        name: 'Apple iPad Air 5th Gen',
        slug: 'apple-ipad-air-5th-gen',
        price: 559990,
        originalPrice: 649990,
        category: 'tablets',
        brand: 'Apple',
        model: 'iPad Air 5th Gen',
        sku: 'APL-IPA5-64',
        stock: 8,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=1200&auto=format&fit=crop',
        description: 'Apple iPad Air 5th Gen with M1 chip, perfect for creativity and productivity.',
        specifications: {
            storage: '64GB',
            ram: '8GB',
            display: '10.9 inch Liquid Retina',
            battery: '28.6Wh',
        },
        rating: 4.8,
        reviewCount: 52,
    },

    // ==================== AUDIO ====================
    {
        id: 6,
        name: 'Wireless Earbuds Pro',
        slug: 'wireless-earbuds-pro',
        price: 89990,
        category: 'audio',
        brand: 'Generic',
        model: 'Earbuds Pro',
        sku: 'GEN-WEP-01',
        stock: 30,
        image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=1200&auto=format&fit=crop',
        description: 'High-quality wireless earbuds with noise cancellation and long battery life.',
        specifications: {
            battery: '6 hours',
            chargingCase: '24 hours',
            noiseCancellation: 'Active',
        },
        rating: 4.5,
        reviewCount: 88,
    },
    {
        id: 7,
        name: 'Gaming Headset X',
        slug: 'gaming-headset-x',
        price: 59990,
        category: 'audio',
        brand: 'Generic',
        model: 'Headset X',
        sku: 'GEN-GHX-01',
        stock: 25,
        image: 'https://images.unsplash.com/photo-1599669454699-24889362302a?q=80&w=1200&auto=format&fit=crop',
        description: 'Comfortable gaming headset with immersive sound and built-in microphone.',
        specifications: {
            frequency: '20Hz - 20kHz',
            impedance: '32 Ohms',
            connectivity: '3.5mm + USB',
        },
        rating: 4.3,
        reviewCount: 67,
    },
    {
        id: 8,
        name: 'Sony WH-1000XM5',
        slug: 'sony-wh-1000xm5',
        price: 349990,
        originalPrice: 399990,
        category: 'audio',
        brand: 'Sony',
        model: 'WH-1000XM5',
        sku: 'SNY-WH5-01',
        stock: 14,
        image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=1200&auto=format&fit=crop',
        description: 'Sony WH-1000XM5 premium noise-canceling headphones with exceptional sound quality.',
        specifications: {
            battery: '30 hours',
            noiseCancellation: 'Industry-leading',
            connectivity: 'Bluetooth 5.2',
        },
        rating: 4.9,
        reviewCount: 112,
    },

    // ==================== MONITORS ====================
    {
        id: 9,
        name: '27" 2K IPS Monitor',
        slug: '27-2k-ips-monitor',
        price: 219990,
        category: 'monitors',
        brand: 'Generic',
        model: '27" 2K IPS',
        sku: 'GEN-27-2K-IPS',
        stock: 14,
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=1200&auto=format&fit=crop',
        description: '27-inch 2K IPS monitor with vibrant colors and wide viewing angles.',
        specifications: {
            resolution: '2560x1440',
            refreshRate: '60Hz',
            panel: 'IPS',
        },
        rating: 4.6,
        reviewCount: 39,
    },
    {
        id: 10,
        name: '24" Curved Gaming Monitor',
        slug: '24-curved-gaming-monitor',
        price: 179990,
        originalPrice: 229990,
        category: 'monitors',
        brand: 'Generic',
        model: '24" Curved',
        sku: 'GEN-24-CURVED',
        stock: 18,
        image: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?q=80&w=1200&auto=format&fit=crop',
        description: '24-inch curved gaming monitor with high refresh rate for smooth gameplay.',
        specifications: {
            resolution: '1920x1080',
            refreshRate: '144Hz',
            panel: 'VA',
        },
        rating: 4.4,
        reviewCount: 52,
    },
    {
        id: 11,
        name: '32" 4K HDR Monitor',
        slug: '32-4k-hdr-monitor',
        price: 499990,
        originalPrice: 649990,
        category: 'monitors',
        brand: 'Generic',
        model: '32" 4K HDR',
        sku: 'GEN-32-4K-HDR',
        stock: 6,
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=1200&auto=format&fit=crop',
        description: '32-inch 4K HDR monitor with stunning color accuracy and sharp detail.',
        specifications: {
            resolution: '3840x2160',
            refreshRate: '60Hz',
            panel: 'IPS',
            hdr: 'HDR10',
        },
        rating: 4.7,
        reviewCount: 28,
    },

    // ==================== CHARGERS ====================
    {
        id: 12,
        name: 'USB-C Fast Charger 65W',
        slug: 'usb-c-fast-charger-65w',
        price: 29990,
        category: 'chargers',
        brand: 'Generic',
        model: '65W USB-C',
        sku: 'GEN-65W-USBC',
        stock: 22,
        image: 'https://images.unsplash.com/photo-1625695287693-02cda5421711?q=80&w=1200&auto=format&fit=crop',
        description: '65W USB-C fast charger, compatible with laptops, tablets, and smartphones.',
        specifications: {
            power: '65W',
            ports: '1x USB-C',
            compatibility: 'Laptops, Tablets, Phones',
        },
        rating: 4.5,
        reviewCount: 74,
    },
    {
        id: 13,
        name: 'GaN 100W 4-Port USB-C Charger',
        slug: 'gan-100w-4-port-usb-c-charger',
        price: 59990,
        originalPrice: 79990,
        category: 'chargers',
        brand: 'Generic',
        model: '100W GaN',
        sku: 'GEN-100W-GAN',
        stock: 15,
        image: 'https://images.unsplash.com/photo-1625695287693-02cda5421711?q=80&w=1200&auto=format&fit=crop',
        description: 'Gallium Nitride 100W charger with 4 ports for charging multiple devices simultaneously.',
        specifications: {
            power: '100W',
            ports: '2x USB-C, 2x USB-A',
            technology: 'GaN',
        },
        rating: 4.8,
        reviewCount: 45,
    },
    {
        id: 14,
        name: 'MagSafe 3-in-1 Charger Stand',
        slug: 'magsafe-3-in-1-charger-stand',
        price: 89990,
        category: 'chargers',
        brand: 'Apple',
        model: 'MagSafe Stand',
        sku: 'APL-MS3-01',
        stock: 9,
        image: 'https://images.unsplash.com/photo-1625695287693-02cda5421711?q=80&w=1200&auto=format&fit=crop',
        description: '3-in-1 MagSafe charger stand for iPhone, Apple Watch, and AirPods.',
        specifications: {
            power: '15W',
            ports: 'MagSafe + 2x USB-C',
            compatibility: 'iPhone, Apple Watch, AirPods',
        },
        rating: 4.6,
        reviewCount: 38,
    },

    // ==================== CABLES ====================
    {
        id: 15,
        name: 'USB-C to USB-C Cable 2m',
        slug: 'usb-c-to-usb-c-cable-2m',
        price: 12990,
        category: 'cables',
        brand: 'Generic',
        model: 'USB-C 2m',
        sku: 'GEN-USBCC-2M',
        stock: 50,
        image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?q=80&w=1200&auto=format&fit=crop',
        description: 'Durable USB-C to USB-C cable, 2 meters long, supports fast charging and data transfer.',
        specifications: {
            length: '2m',
            transferSpeed: '480Mbps',
            chargingPower: '100W',
        },
        rating: 4.1,
        reviewCount: 103,
    },
    {
        id: 16,
        name: 'Lightning Fast-Charge Cable',
        slug: 'lightning-fast-charge-cable',
        price: 9990,
        category: 'cables',
        brand: 'Apple',
        model: 'Lightning Cable',
        sku: 'APL-LT-FC',
        stock: 40,
        image: 'https://images.unsplash.com/photo-1601524909162-ae8725290836?q=80&w=1200&auto=format&fit=crop',
        description: 'Official Lightning fast-charge cable for iPhone and iPad devices.',
        specifications: {
            length: '1m',
            compatibility: 'iPhone, iPad',
            chargingPower: '20W',
        },
        rating: 4.3,
        reviewCount: 85,
    },
    {
        id: 17,
        name: 'USB-C to Lightning Braided Cable 3m',
        slug: 'usb-c-to-lightning-braided-cable-3m',
        price: 19990,
        category: 'cables',
        brand: 'Apple',
        model: 'Braided Lightning',
        sku: 'APL-LT-BR-3M',
        stock: 25,
        image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?q=80&w=1200&auto=format&fit=crop',
        description: 'Durable braided USB-C to Lightning cable, 3 meters long, fast charging compatible.',
        specifications: {
            length: '3m',
            compatibility: 'iPhone, iPad',
            chargingPower: '20W',
            material: 'Braided',
        },
        rating: 4.4,
        reviewCount: 61,
    },

    // ==================== CASES ====================
    {
        id: 18,
        name: 'AirPods Pro Case',
        slug: 'airpods-pro-case',
        price: 19990,
        category: 'cases',
        brand: 'Apple',
        model: 'AirPods Pro Case',
        sku: 'APL-APP-CASE',
        stock: 35,
        image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=1200&auto=format&fit=crop',
        description: 'Protective silicone case for AirPods Pro, lightweight and durable.',
        specifications: {
            material: 'Silicone',
            color: 'White',
            compatibility: 'AirPods Pro',
        },
        rating: 4.2,
        reviewCount: 63,
    },
    {
        id: 19,
        name: 'iPhone 15 Pro MagSafe Case',
        slug: 'iphone-15-pro-magsafe-case',
        price: 39990,
        originalPrice: 49990,
        category: 'cases',
        brand: 'Apple',
        model: 'MagSafe Case',
        sku: 'APL-15P-MSC',
        stock: 20,
        image: 'https://images.unsplash.com/photo-1601593346740-925612772716?q=80&w=1200&auto=format&fit=crop',
        description: 'Official Apple MagSafe case for iPhone 15 Pro with built-in magnets.',
        specifications: {
            material: 'Silicone',
            compatibility: 'iPhone 15 Pro',
            magsafe: 'Yes',
        },
        rating: 4.5,
        reviewCount: 42,
    },
    {
        id: 20,
        name: 'Samsung Galaxy S24 Ultra Rugged Case',
        slug: 'samsung-galaxy-s24-ultra-rugged-case',
        price: 29990,
        category: 'cases',
        brand: 'Samsung',
        model: 'Rugged Case',
        sku: 'SAM-S24U-RC',
        stock: 18,
        image: 'https://images.unsplash.com/photo-1601593346740-925612772716?q=80&w=1200&auto=format&fit=crop',
        description: 'Rugged protective case for Samsung Galaxy S24 Ultra with drop protection.',
        specifications: {
            material: 'Polycarbonate',
            compatibility: 'Galaxy S24 Ultra',
            protection: 'Military-grade',
        },
        rating: 4.6,
        reviewCount: 29,
    },

    // ==================== SMARTWATCHES ====================
    {
        id: 21,
        name: 'Smart Watch Series 8',
        slug: 'smart-watch-series-8',
        price: 249990,
        originalPrice: 299990,
        category: 'smartwatches',
        brand: 'Apple',
        model: 'Watch Series 8',
        sku: 'APL-WS8-01',
        stock: 11,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop',
        description: 'Apple Watch Series 8 with advanced health features and stunning display.',
        specifications: {
            storage: '32GB',
            ram: '1GB',
            display: '1.9 inch OLED',
            battery: '18 hours',
        },
        rating: 4.9,
        reviewCount: 120,
    },
    {
        id: 22,
        name: 'Fitness Band Pro',
        slug: 'fitness-band-pro',
        price: 39990,
        category: 'smartwatches',
        brand: 'Generic',
        model: 'Fitness Band Pro',
        sku: 'GEN-FBP-01',
        stock: 28,
        image: 'https://images.unsplash.com/photo-1557935728-e6d1eaabe558?q=80&w=1200&auto=format&fit=crop',
        description: 'Fitness band with heart rate monitor, step counter, and sleep tracking.',
        specifications: {
            display: '1.1 inch AMOLED',
            battery: '7 days',
            sensors: 'Heart Rate, SpO2, GPS',
        },
        rating: 4.0,
        reviewCount: 47,
    },
    {
        id: 23,
        name: 'Samsung Galaxy Watch 6',
        slug: 'samsung-galaxy-watch-6',
        price: 329990,
        originalPrice: 379990,
        category: 'smartwatches',
        brand: 'Samsung',
        model: 'Galaxy Watch 6',
        sku: 'SAM-GW6-01',
        stock: 9,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop',
        description: 'Samsung Galaxy Watch 6 with comprehensive health tracking and premium design.',
        specifications: {
            display: '1.5 inch AMOLED',
            battery: '40 hours',
            sensors: 'Heart Rate, SpO2, ECG, GPS',
        },
        rating: 4.7,
        reviewCount: 85,
    },

    // ==================== GAMING ====================
    {
        id: 24,
        name: 'Xbox Elite Series 2 Controller',
        slug: 'xbox-elite-series-2-controller',
        price: 123490,
        originalPrice: 149990,
        category: 'gaming',
        brand: 'Microsoft',
        model: 'Elite Series 2',
        sku: 'MS-XBOX-ES2',
        stock: 9,
        image: 'https://images.unsplash.com/photo-1592840062661-a5a7f78e2056?q=80&w=1200&auto=format&fit=crop',
        description: 'Premium Xbox Elite Series 2 controller with adjustable tension sticks and interchangeable components.',
        specifications: {
            connectivity: 'Bluetooth, USB-C',
            battery: '40 hours',
            features: 'Adjustable Tension, Paddles, Trigger Locks',
        },
        rating: 4.7,
        reviewCount: 98,
    },
    {
        id: 25,
        name: 'Gaming Mouse',
        slug: 'gaming-mouse',
        price: 59990,
        category: 'gaming',
        brand: 'Generic',
        model: 'Gaming Mouse',
        sku: 'GEN-GM-01',
        stock: 17,
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?q=80&w=1200&auto=format&fit=crop',
        description: 'High-precision gaming mouse with customizable RGB lighting and programmable buttons.',
        specifications: {
            dpi: 'Up to 16,000',
            buttons: '6 Programmable',
            lighting: 'RGB',
        },
        rating: 4.6,
        reviewCount: 92,
    },
    {
        id: 26,
        name: 'PS5 DualSense Wireless Controller',
        slug: 'ps5-dualsense-wireless-controller',
        price: 69990,
        originalPrice: 79990,
        category: 'gaming',
        brand: 'Sony',
        model: 'DualSense',
        sku: 'SNY-PS5-DS',
        stock: 13,
        image: 'https://images.unsplash.com/photo-1592840062661-a5a7f78e2056?q=80&w=1200&auto=format&fit=crop',
        description: 'PlayStation 5 DualSense wireless controller with haptic feedback and adaptive triggers.',
        specifications: {
            connectivity: 'Bluetooth, USB-C',
            battery: '12 hours',
            features: 'Haptic Feedback, Adaptive Triggers',
        },
        rating: 4.8,
        reviewCount: 103,
    },

    // ==================== SPARE PARTS ====================
    {
        id: 27,
        name: 'iPhone 13 Pro Max Screen',
        slug: 'iphone-13-pro-max-screen',
        price: 129990,
        originalPrice: 159990,
        category: 'spare-parts',
        brand: 'Apple',
        model: 'iPhone 13 Pro Max',
        sku: 'APL-13PM-SCR',
        stock: 10,
        image: 'https://images.unsplash.com/photo-1605236453806-6ff36a865379?q=80&w=1200&auto=format&fit=crop',
        description: 'Replacement OLED screen for iPhone 13 Pro Max with True Tone support.',
        specifications: {
            compatibility: 'iPhone 13 Pro Max',
            type: 'Replacement Screen',
            technology: 'OLED',
            trueTone: 'Yes',
        },
        rating: 4.5,
        reviewCount: 32,
    },
    {
        id: 28,
        name: 'Samsung Galaxy S22 Battery',
        slug: 'samsung-galaxy-s22-battery',
        price: 49990,
        category: 'spare-parts',
        brand: 'Samsung',
        model: 'Galaxy S22',
        sku: 'SAM-S22-BAT',
        stock: 12,
        image: 'https://images.unsplash.com/photo-1609692814858-f7cd2f0afa4f?q=80&w=1200&auto=format&fit=crop',
        description: 'Original replacement battery for Samsung Galaxy S22 with high capacity and reliability.',
        specifications: {
            compatibility: 'Samsung Galaxy S22',
            type: 'Replacement Battery',
            capacity: '3700mAh',
        },
        rating: 4.3,
        reviewCount: 18,
    },
    {
        id: 29,
        name: 'MacBook Air M1 Screen',
        slug: 'macbook-air-m1-screen',
        price: 299990,
        category: 'spare-parts',
        brand: 'Apple',
        model: 'MacBook Air M1',
        sku: 'APL-MBA-M1-SCR',
        stock: 5,
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca4?q=80&w=1200&auto=format&fit=crop',
        description: 'Replacement Retina screen for MacBook Air M1 with full resolution and True Tone.',
        specifications: {
            compatibility: 'MacBook Air M1',
            type: 'Replacement Screen',
            resolution: '2560x1600',
            trueTone: 'Yes',
        },
        rating: 4.6,
        reviewCount: 14,
    },
    {
        id: 30,
        name: 'iPhone 14 Pro Battery',
        slug: 'iphone-14-pro-battery',
        price: 69990,
        originalPrice: 89990,
        category: 'spare-parts',
        brand: 'Apple',
        model: 'iPhone 14 Pro',
        sku: 'APL-14P-BAT',
        stock: 8,
        image: 'https://images.unsplash.com/photo-1609692814858-f7cd2f0afa4f?q=80&w=1200&auto=format&fit=crop',
        description: 'Original replacement battery for iPhone 14 Pro with high performance and durability.',
        specifications: {
            compatibility: 'iPhone 14 Pro',
            type: 'Replacement Battery',
            capacity: '3200mAh',
        },
        rating: 4.4,
        reviewCount: 11,
    },
    {
        id: 31,
        name: 'Dell XPS 15 Charging Port',
        slug: 'dell-xps-15-charging-port',
        price: 34990,
        category: 'spare-parts',
        brand: 'Dell',
        model: 'XPS 15',
        sku: 'DEL-XPS15-PORT',
        stock: 6,
        image: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?q=80&w=1200&auto=format&fit=crop',
        description: 'Replacement USB-C charging port for Dell XPS 15 laptop.',
        specifications: {
            compatibility: 'Dell XPS 15',
            type: 'Replacement Port',
            connection: 'USB-C',
        },
        rating: 4.2,
        reviewCount: 7,
    },
];

// Curated subset used by the homepage "Deal of the Day" strip (own IDs so they
// never collide with the Shop catalogue, even when featuring similar items).
const dealCatalog: Product[] = [
    {
        id: 101,
        name: 'Lenovo Yoga 7i 2-in-1 14" 2K OLED Touchscreen',
        slug: 'lenovo-yoga-7i-14-2k-oled-touchscreen',
        price: 799990,
        originalPrice: 1299990,
        category: 'laptops',
        brand: 'Lenovo',
        model: 'Yoga 7i',
        sku: 'LEN-YOGA7I-14',
        stock: 5,
        image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=1200&auto=format&fit=crop',
        description: 'Lenovo Yoga 7i 2-in-1 laptop with a stunning 14-inch 2K OLED touchscreen display.',
        specifications: {
            storage: '512GB SSD',
            ram: '16GB',
            display: '14 inch 2K OLED Touchscreen',
        },
        rating: 4.7,
        reviewCount: 42,
    },
    {
        id: 102,
        name: 'MSI Aegis Z2 Gaming Desktop - Ryzen R7',
        slug: 'msi-aegis-z2-gaming-desktop-ryzen-r7',
        price: 1379990,
        originalPrice: 1749990,
        category: 'laptops',
        brand: 'MSI',
        model: 'Aegis Z2',
        sku: 'MSI-AEGIS-Z2',
        stock: 3,
        image: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?q=80&w=1200&auto=format&fit=crop',
        description: 'MSI Aegis Z2 gaming desktop with AMD Ryzen R7 processor and powerful graphics.',
        specifications: {
            storage: '1TB SSD',
            ram: '32GB',
            processor: 'AMD Ryzen R7',
            graphics: 'RTX 4070',
        },
        rating: 4.9,
        reviewCount: 28,
    },
    {
        id: 103,
        name: 'Dell 16S 16" 2K Touchscreen Laptop',
        slug: 'dell-16s-16-2k-touchscreen-laptop',
        price: 899990,
        originalPrice: 1549990,
        category: 'laptops',
        brand: 'Dell',
        model: '16S',
        sku: 'DEL-16S-2K',
        stock: 7,
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=1200&auto=format&fit=crop',
        description: 'Dell 16S laptop with a stunning 16-inch 2K touchscreen display, premium performance.',
        specifications: {
            storage: '512GB SSD',
            ram: '16GB',
            display: '16 inch 2K Touchscreen',
        },
        rating: 4.8,
        reviewCount: 41,
    },
    {
        id: 104,
        name: 'Xbox Elite Series 2 Controller',
        slug: 'xbox-elite-series-2-controller',
        price: 123490,
        originalPrice: 149990,
        category: 'gaming',
        brand: 'Microsoft',
        model: 'Elite Series 2',
        sku: 'MS-XBOX-ES2',
        stock: 9,
        image: 'https://images.unsplash.com/photo-1592840062661-a5a7f78e2056?q=80&w=1200&auto=format&fit=crop',
        description: 'Premium Xbox Elite Series 2 controller with adjustable tension sticks and interchangeable components.',
        specifications: {
            connectivity: 'Bluetooth, USB-C',
            battery: '40 hours',
            features: 'Adjustable Tension, Paddles, Trigger Locks',
        },
        rating: 4.7,
        reviewCount: 98,
    },
    {
        id: 105,
        name: 'Lenovo IdeaPad Slim 3 15.6"',
        slug: 'lenovo-ideapad-slim-3-15-6',
        price: 389990,
        originalPrice: 629990,
        category: 'laptops',
        brand: 'Lenovo',
        model: 'IdeaPad Slim 3',
        sku: 'LEN-IPS3-15',
        stock: 12,
        image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=1200&auto=format&fit=crop',
        description: 'Lenovo IdeaPad Slim 3 laptop with a 15.6-inch display, great for everyday use.',
        specifications: {
            storage: '256GB SSD',
            ram: '8GB',
            display: '15.6 inch',
        },
        rating: 4.4,
        reviewCount: 56,
    },
    {
        id: 106,
        name: 'Lenovo Yoga 7a 2-in-1 16" 2K LCD Touchscreen',
        slug: 'lenovo-yoga-7a-16-2k-lcd-touchscreen',
        price: 699990,
        originalPrice: 1249990,
        category: 'laptops',
        brand: 'Lenovo',
        model: 'Yoga 7a',
        sku: 'LEN-YOGA7A-16',
        stock: 4,
        image: 'https://images.unsplash.com/photo-1523475496153-3d6ccf4daed4?q=80&w=1200&auto=format&fit=crop',
        description: 'Lenovo Yoga 7a 2-in-1 laptop with 16-inch 2K LCD touchscreen display and versatile design.',
        specifications: {
            storage: '512GB SSD',
            ram: '16GB',
            display: '16 inch 2K LCD Touchscreen',
            badge: '60th Anniversary Deal',
        },
        rating: 4.6,
        reviewCount: 23,
    },
];

const shopSkus = new Set(shopProducts.map((product) => product.sku));
const uniqueDealProducts: Product[] = [
    ...dealCatalog.filter((product) => !shopSkus.has(product.sku)),
].map((product) => ({ ...product, isDeal: true }));

export const products: Product[] = [...shopProducts, ...uniqueDealProducts];
export const dealProducts: Product[] = products.filter((product) => product.isDeal);