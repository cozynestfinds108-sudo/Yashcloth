import type { Category, Language, OrderStatus, PriceTier } from '../types/store';

export const STORE_INFO = {
  nameEn: 'Yash Cloth House',
  nameHi: 'यश क्लॉथ हाउस',
  addressEn: 'Front of Vaishali Colony, Sugar Factory Road, Kashipur, Uttarakhand 244713, India',
  addressHi: 'वैशाली कॉलोनी के सामने, शुगर फैक्ट्री रोड, काशीपुर, उत्तराखंड 244713, भारत',
  phones: ['9897676469', '6397610587', '7302451931'],
  whatsappPrimary: '919897676469',
};

export const CATEGORY_LABELS: Record<Category | 'All', { en: string; hi: string }> = {
  All: { en: 'All Collections', hi: 'सभी संग्रह' },
  Women: { en: 'Women', hi: 'महिलाएं' },
  Men: { en: 'Men', hi: 'पुरुष' },
  Kids: { en: 'Kids', hi: 'बच्चे' },
  'Cotton Fabric': { en: 'Cotton Fabric', hi: 'सूती कपड़ा' },
  Accessories: { en: 'Accessories', hi: 'एक्सेसरीज़' },
  'Home Textile': { en: 'Home Textile', hi: 'होम टेक्सटाइल' },
};

export const PRICE_TIER_LABELS: Record<PriceTier, { en: string; hi: string }> = {
  all: { en: 'All Prices', hi: 'सभी कीमतें' },
  'under-199': { en: 'Under ₹199', hi: '₹199 से कम' },
  'under-350': { en: 'Under ₹350', hi: '₹350 से कम' },
  'under-550': { en: 'Under ₹550', hi: '₹550 से कम' },
  '750-2500': { en: '₹750–₹2500', hi: '₹750–₹2500' },
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, { en: string; hi: string }> = {
  Pending: { en: 'Pending', hi: 'लंबित' },
  Confirmed: { en: 'Confirmed', hi: 'पुष्ट' },
  Packed: { en: 'Packed', hi: 'पैक किया गया' },
  Shipped: { en: 'Shipped', hi: 'भेजा गया' },
  Delivered: { en: 'Delivered', hi: 'डिलीवर हुआ' },
  Cancelled: { en: 'Cancelled', hi: 'रद्द' },
};

export const COPY: Record<
  Language,
  {
    navHome: string;
    navShop: string;
    navOrders: string;
    navAdmin: string;
    bag: string;
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCta: string;
    heroSecondary: string;
    storeLocationLabel: string;
    searchPlaceholder: string;
    sortLabel: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortNewest: string;
    priceRangeTitle: string;
    showingProducts: string;
    noProductsTitle: string;
    noProductsBody: string;
    resetFilters: string;
    inStock: string;
    outOfStock: string;
    addToBag: string;
    addedToBag: string;
    viewDetails: string;
    selectSize: string;
    selectColor: string;
    quantity: string;
    fabricLabel: string;
    backToCatalog: string;
    whatsappInquiry: string;
    relatedItems: string;
    craftTitle: string;
    craftBody: string;
    cartTitle: string;
    emptyCartTitle: string;
    emptyCartBody: string;
    browseCollection: string;
    subtotal: string;
    deliveryNote: string;
    checkoutTitle: string;
    fullName: string;
    phoneLabel: string;
    addressLabel: string;
    pincodeLabel: string;
    paymentMethodLabel: string;
    codOption: string;
    pickupOption: string;
    placeOrderBtn: string;
    orderCreatedTitle: string;
    orderCreatedBody: string;
    openWhatsappBtn: string;
    copyOrderBtn: string;
    copied: string;
    signInPrompt: string;
    signInGoogle: string;
    signOut: string;
    myOrdersTitle: string;
    noOrdersYet: string;
    cancelOrder: string;
    visitStore: string;
    callUs: string;
  }
> = {
  en: {
    navHome: 'Home',
    navShop: 'Catalog',
    navOrders: 'My Orders',
    navAdmin: 'Admin',
    bag: 'Bag',
    heroKicker: 'Kashipur · Pure Handloom & Everyday Apparel',
    heroTitle: 'Crafted Indian Textiles for Every Generation',
    heroSubtitle:
      'Pure breathable cottons, tailored festive kurtas, everyday womenswear, and Jaipur block-printed home textiles — curated honestly in Kashipur.',
    heroCta: 'Shop Collection',
    heroSecondary: 'Under ₹550 Picks',
    storeLocationLabel: 'Kashipur Showroom',
    searchPlaceholder: 'Search kurtis, cotton fabric, bedsheets...',
    sortLabel: 'Sort by',
    sortFeatured: 'Featured',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    sortNewest: 'Newest',
    priceRangeTitle: 'Price Collections',
    showingProducts: 'Showing',
    noProductsTitle: 'No matching garments found',
    noProductsBody: 'Try clearing your search query or switching category and price filters.',
    resetFilters: 'Reset Filters',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
    addToBag: 'Add to Bag',
    addedToBag: 'Added to Bag',
    viewDetails: 'View Details',
    selectSize: 'Select Size / Cut',
    selectColor: 'Select Colour',
    quantity: 'Quantity',
    fabricLabel: 'Fabric & Craft',
    backToCatalog: 'Back to Catalog',
    whatsappInquiry: 'Ask on WhatsApp',
    relatedItems: 'More in this Collection',
    craftTitle: 'Honest Looms, Fair Kashipur Pricing',
    craftBody:
      'From ₹149 pure cotton accessories to ₹2,500 festive ensembles, every bolt and garment at Yash Cloth House is hand-checked for thread count, colourfast dye, and lasting comfort.',
    cartTitle: 'Shopping Bag',
    emptyCartTitle: 'Your bag is currently empty',
    emptyCartBody: 'Explore pure cotton fabrics, ethnic wear, and home textiles starting under ₹199.',
    browseCollection: 'Browse Collection',
    subtotal: 'Subtotal',
    deliveryNote: 'Pay via Cash on Delivery (WhatsApp confirmed) or collect at our Kashipur store.',
    checkoutTitle: 'Delivery & WhatsApp Order',
    fullName: 'Full Name',
    phoneLabel: '10-Digit Mobile Number',
    addressLabel: 'House / Street / Locality',
    pincodeLabel: '6-Digit Pincode',
    paymentMethodLabel: 'Order Mode',
    codOption: 'WhatsApp Cash on Delivery',
    pickupOption: 'Kashipur Store Pickup',
    placeOrderBtn: 'Confirm & Generate WhatsApp Order',
    orderCreatedTitle: 'Order Ready for WhatsApp Confirmation',
    orderCreatedBody: 'Tap below to send your itemized order directly to Yash Cloth House on WhatsApp.',
    openWhatsappBtn: 'Send Order on WhatsApp',
    copyOrderBtn: 'Copy Order Text',
    copied: 'Copied',
    signInPrompt: 'Sign in with Google to save orders to your account and track status.',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign Out',
    myOrdersTitle: 'Your Orders',
    noOrdersYet: 'You have not placed any cloud-synced orders yet.',
    cancelOrder: 'Cancel Order',
    visitStore: 'Visit Our Store',
    callUs: 'Store Contact',
  },
  hi: {
    navHome: 'होम',
    navShop: 'संग्रह',
    navOrders: 'मेरे ऑर्डर',
    navAdmin: 'एडमिन',
    bag: 'बैग',
    heroKicker: 'काशीपुर · शुद्ध हैंडलूम और दैनिक परिधान',
    heroTitle: 'हर पीढ़ी के लिए बेहतरीन भारतीय वस्त्र',
    heroSubtitle:
      'शुद्ध सूती कपड़े, उत्सव के कुर्ते, महिलाओं के परिधान और जयपुर ब्लॉक-प्रिंट होम टेक्सटाइल — काशीपुर के भरोसेमंद शोरूम से।',
    heroCta: 'संग्रह देखें',
    heroSecondary: '₹550 से कम',
    storeLocationLabel: 'काशीपुर शोरूम',
    searchPlaceholder: 'कुर्ती, सूती कपड़ा, बेडशीट खोजें...',
    sortLabel: 'क्रम',
    sortFeatured: 'लोकप्रिय',
    sortPriceAsc: 'कीमत: कम से अधिक',
    sortPriceDesc: 'कीमत: अधिक से कम',
    sortNewest: 'नवीनतम',
    priceRangeTitle: 'कीमत के अनुसार संग्रह',
    showingProducts: 'उपलब्ध उत्पाद:',
    noProductsTitle: 'कोई मिलता-जुलता उत्पाद नहीं मिला',
    noProductsBody: 'कृपया खोज शब्द बदलें या श्रेणी और कीमत के फ़िल्टर रीसेट करें।',
    resetFilters: 'फ़िल्टर रीसेट करें',
    inStock: 'स्टॉक में उपलब्ध',
    outOfStock: 'स्टॉक समाप्त',
    addToBag: 'बैग में जोड़ें',
    addedToBag: 'बैग में जोड़ा गया',
    viewDetails: 'विवरण देखें',
    selectSize: 'साइज़ / कट चुनें',
    selectColor: 'रंग चुनें',
    quantity: 'मात्रा',
    fabricLabel: 'कपड़ा और बुनाई',
    backToCatalog: 'संग्रह पर वापस जाएं',
    whatsappInquiry: 'व्हाट्सएप पर पूछें',
    relatedItems: 'इस श्रेणी में और देखें',
    craftTitle: 'शुद्ध बुनाई, उचित काशीपुर मूल्य',
    craftBody:
      '₹149 के शुद्ध सूती रूमाल से लेकर ₹2,500 तक के उत्सव परिधानों तक, यश क्लॉथ हाउस में हर कपड़ा गुणवत्ता और पक्के रंग की जांच के बाद रखा जाता है।',
    cartTitle: 'शॉपिंग बैग',
    emptyCartTitle: 'आपका बैग अभी खाली है',
    emptyCartBody: '₹199 से शुरू होने वाले शुद्ध सूती कपड़े, एथनिक वियर और होम टेक्सटाइल देखें।',
    browseCollection: 'संग्रह देखें',
    subtotal: 'कुल योग',
    deliveryNote: 'व्हाट्सएप पुष्टि के साथ कैश ऑन डिलीवरी या काशीपुर स्टोर से पिकअप उपलब्ध है।',
    checkoutTitle: 'डिलीवरी और व्हाट्सएप ऑर्डर',
    fullName: 'पूरा नाम',
    phoneLabel: '10 अंकों का मोबाइल नंबर',
    addressLabel: 'मकान / गली / मोहल्ला पता',
    pincodeLabel: '6 अंकों का पिनकोड',
    paymentMethodLabel: 'ऑर्डर का तरीका',
    codOption: 'व्हाट्सएप कैश ऑन डिलीवरी',
    pickupOption: 'काशीपुर स्टोर पिकअप',
    placeOrderBtn: 'ऑर्डर कन्फर्म करें व व्हाट्सएप भेजें',
    orderCreatedTitle: 'व्हाट्सएप पुष्टि के लिए ऑर्डर तैयार है',
    orderCreatedBody: 'अपना पूरा ऑर्डर यश क्लॉथ हाउस को व्हाट्सएप पर भेजने के लिए नीचे क्लिक करें।',
    openWhatsappBtn: 'व्हाट्सएप पर ऑर्डर भेजें',
    copyOrderBtn: 'ऑर्डर विवरण कॉपी करें',
    copied: 'कॉपी हो गया',
    signInPrompt: 'ऑर्डर सेव करने और स्थिति ट्रैक करने के लिए Google से साइन इन करें।',
    signInGoogle: 'Google से साइन इन करें',
    signOut: 'साइन आउट',
    myOrdersTitle: 'आपके ऑर्डर',
    noOrdersYet: 'अभी तक कोई क्लाउड-सिंक ऑर्डर नहीं है।',
    cancelOrder: 'ऑर्डर रद्द करें',
    visitStore: 'हमारा शोरूम',
    callUs: 'संपर्क नंबर',
  },
};
