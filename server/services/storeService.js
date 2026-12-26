const { pool } = require('../config/db');

const CACHE_TTL_HOURS = 24;

/**
 * Curated multi-angle / multi-variant fallback photography URLs keyed by category.
 * Each category has 6 distinct Unsplash photos so every pin's gallery looks varied & editorial.
 */
const CATEGORY_IMAGE_MAP = {
  fashion: [
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=800&q=80',
  ],
  elektronik: [
    'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80',
  ],
  beauty: [
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
  ],
  hobi: [
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
  ],
  lainnya: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80',
  ],
};

const KEYWORD_GALLERY_MAP = [
  {
    regex: /bag|tas|gabine|charles|keith|tote|sling|coach/,
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    regex: /keychron|keyboard|mechanical/,
    images: [
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1541140532154-b024d705b90a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=75',
    ],
  },
  {
    regex: /headphone|sony|audio|earphone|airpods|xm5|xm4/,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1577174881658-0f30ed549adc?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    regex: /shoe|sneaker|sepatu|nike|adidas|samba|nb|balance/,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    regex: /camera|kamera|fujifilm|ricoh/,
    images: [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1495707902641-75cac588d2e9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    regex: /watch|jam|seiko|casio/,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    regex: /serum|skincare|cream|toner|beauty|lip|laneige|parfum|perfume/,
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
    ],
  },
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function detectCategoryFromQuery(query) {
  const q = query.toLowerCase();
  if (/bag|tas|sepatu|sneaker|shoe|baju|dress|jacket|jaket|charles|keith|uniqlo|zara|nike|adidas|watch|jam|tote|sling/.test(q)) {
    return 'fashion';
  }
  if (/keychron|keyboard|headphone|earphone|airpods|sony|iphone|ipad|macbook|laptop|mouse|camera|monitor|gadget|speaker/.test(q)) {
    return 'elektronik';
  }
  if (/serum|skincare|parfum|perfume|lipstick|lip|cream|makeup|cushion|dior|laneige|somethinc|beauty|toner/.test(q)) {
    return 'beauty';
  }
  if (/lego|buku|book|kamera|camera|gitar|guitar|game|ps5|nintendo|switch|figure|gunpla|kopi|coffee|mat/.test(q)) {
    return 'hobi';
  }
  return 'lainnya';
}

function estimateBasePrice(query, category) {
  const q = query.toLowerCase();
  if (/macbook|laptop|iphone|camera|sony a7|ipad/.test(q)) return 14500000;
  if (/ps5|nintendo|monitor|airpods max/.test(q)) return 6500000;
  if (/keychron|keyboard|headphone|sony wh|earphone|nike|adidas|sneaker/.test(q)) return 1550000;
  if (/charles|keith|gabine|bag|tas|coach|fossil/.test(q)) return 1299000;
  if (/lego|perfume|parfum|dior/.test(q)) return 1150000;

  const defaults = {
    fashion: 650000,
    elektronik: 1250000,
    beauty: 285000,
    hobi: 520000,
    lainnya: 350000,
  };
  return defaults[category] || 350000;
}

function pickGalleryImages(query) {
  const q = query.toLowerCase();
  const matched = KEYWORD_GALLERY_MAP.find((entry) => entry.regex.test(q));
  if (matched) {
    return matched.images;
  }
  const category = detectCategoryFromQuery(query);
  return CATEGORY_IMAGE_MAP[category] || CATEGORY_IMAGE_MAP.lainnya;
}

/**
 * Compute budget match classification:
 * - "under_budget": price <= budget (or no budget provided and price > 0)
 * - "near_budget": budget < price <= budget * 1.15
 * - "over_budget": price > budget * 1.15
 */
function computeBudgetMatch(price, budget) {
  const numericPrice = Number(price) || 0;
  const numericBudget = Number(budget) || 0;

  if (numericBudget <= 0) return 'under_budget';
  if (numericPrice <= 0) return 'near_budget';
  if (numericPrice <= numericBudget) return 'under_budget';
  if (numericPrice <= numericBudget * 1.15) return 'near_budget';
  return 'over_budget';
}

const BUDGET_SORT_RANK = {
  under_budget: 0,
  near_budget: 1,
  over_budget: 2,
};

function enrichAndSortOnlineStores(stores, budget) {
  const normalized = stores.map((item) => {
    const price = Number(item.price) || 0;
    return {
      ...item,
      price,
      currency: item.currency || 'IDR',
      availability: item.availability || 'Tersedia Online',
      budgetMatch: computeBudgetMatch(price, budget),
    };
  });

  if (Number(budget) > 0) {
    normalized.sort((a, b) => {
      const rankDiff = (BUDGET_SORT_RANK[a.budgetMatch] ?? 3) - (BUDGET_SORT_RANK[b.budgetMatch] ?? 3);
      if (rankDiff !== 0) return rankDiff;
      return (a.price || Number.MAX_SAFE_INTEGER) - (b.price || Number.MAX_SAFE_INTEGER);
    });
  }

  return normalized;
}

function buildUniqueGallery(onlineStores, fallbackImages = []) {
  const seen = new Set();
  const gallery = [];

  for (const item of onlineStores) {
    const url = (item.thumbnail || '').trim();
    if (url && !seen.has(url)) {
      seen.add(url);
      gallery.push(url);
    }
  }

  if (gallery.length === 0) {
    for (const url of fallbackImages) {
      if (url && !seen.has(url)) {
        seen.add(url);
        gallery.push(url);
      }
    }
  }

  return gallery;
}

function buildMockStores(query, lat, lng, budget = null) {
  const cleanQuery = query.trim();
  const encodedQuery = encodeURIComponent(cleanQuery);
  const category = detectCategoryFromQuery(cleanQuery);
  const seed = hashString(cleanQuery.toLowerCase());
  const estimatedPrice = estimateBasePrice(cleanQuery, category);
  const targetBudget = Number(budget) > 0 ? Number(budget) : estimatedPrice;

  const roundPrice = (p) => Math.max(15000, Math.round(p / 1000) * 1000);
  const brandPrefix = cleanQuery.split(/\s+/).slice(0, 2).join(' ');
  const galleryPool = pickGalleryImages(cleanQuery);

  const variantSpecs = [
    {
      suffix: 'Essential Edition',
      storeName: 'Tokopedia',
      seller: `${brandPrefix} Official Store`,
      factor: 0.78 + (seed % 4) * 0.01,
      badge: 'Best Value',
      shipping: 'Bebas Ongkir',
      rating: 4.9,
      availability: 'Tersedia Online',
      url: `https://www.tokopedia.com/search?st=product&q=${encodedQuery}`,
    },
    {
      suffix: 'Classic Series',
      storeName: 'Shopee Mall',
      seller: `${brandPrefix} Mall`,
      factor: 0.89 + (seed % 4) * 0.01,
      badge: 'Flash Deal',
      shipping: 'Gratis Ongkir Xtra',
      rating: 4.8,
      availability: 'Tersedia Online',
      url: `https://shopee.co.id/search?keyword=${encodedQuery}`,
    },
    {
      suffix: 'Standard Curated',
      storeName: 'Official Brand Store',
      seller: `${brandPrefix} Indonesia`,
      factor: 0.96 + (seed % 3) * 0.01,
      badge: '100% Original',
      shipping: 'Same Day / Next Day',
      rating: 5.0,
      availability: 'Tersedia Online',
      url: `https://www.google.com/search?q=${encodedQuery}+official+store+indonesia`,
    },
    {
      suffix: 'Signature Variant',
      storeName: 'Zalora',
      seller: `${brandPrefix} Curated Select`,
      factor: 1.0,
      badge: 'Pilihan Editor',
      shipping: '30 Hari Retur',
      rating: 4.9,
      availability: 'Tersedia Online',
      url: `https://www.zalora.co.id/search?q=${encodedQuery}`,
    },
    {
      suffix: 'Limited Finish',
      storeName: 'Blibli',
      seller: `${brandPrefix} Authorized`,
      factor: 1.11 + (seed % 3) * 0.01,
      badge: 'Stok Terbatas',
      shipping: '2 Jam Sampai',
      rating: 4.8,
      availability: 'Stok Terbatas',
      url: `https://www.blibli.com/cari/${encodedQuery}`,
    },
    {
      suffix: 'Global Import Set',
      storeName: 'Amazon',
      seller: 'Amazon Global Shipping',
      factor: 1.24 + (seed % 4) * 0.02,
      badge: 'Global Import',
      shipping: 'Estimasi 7–12 hari',
      rating: 4.7,
      availability: seed % 4 === 0 ? 'Stok Terbatas' : 'Tersedia Online',
      url: `https://www.amazon.com/s?k=${encodedQuery}`,
    },
  ];

  const rawOnlineStores = variantSpecs.map((spec, idx) => {
    const thumb = galleryPool[(idx + (seed % galleryPool.length)) % galleryPool.length];
    return {
      title: `${cleanQuery} — ${spec.suffix}`,
      thumbnail: thumb,
      storeName: spec.storeName,
      seller: spec.seller,
      price: roundPrice(targetBudget * spec.factor),
      currency: 'IDR',
      availability: spec.availability,
      badge: spec.badge,
      shipping: spec.shipping,
      rating: spec.rating,
      url: spec.url,
    };
  });

  const onlineStores = enrichAndSortOnlineStores(rawOnlineStores, Number(budget) > 0 ? Number(budget) : targetBudget);
  const galleryImages = buildUniqueGallery(onlineStores, galleryPool);

  const hasCoords =
    lat !== undefined &&
    lng !== undefined &&
    lat !== '' &&
    lng !== '' &&
    Number.isFinite(Number(lat)) &&
    Number.isFinite(Number(lng));

  const malls = [
    {
      branchName: `${brandPrefix} — Grand Indonesia`,
      address: 'Grand Indonesia West Mall Lt. 2, Jl. M.H. Thamrin No.1, Jakarta Pusat',
      isOpenNow: true,
      availabilityNote: 'Buka • Tutup 22:00 — Stok tersedia (3 unit)',
      distance: hasCoords ? 'Dekat lokasi Anda' : 'Jakarta Pusat',
    },
    {
      branchName: `${brandPrefix} — Plaza Senayan`,
      address: 'Plaza Senayan Lt. 1 Unit 124B, Jl. Asia Afrika No.8, Jakarta Pusat',
      isOpenNow: true,
      availabilityNote: 'Buka • Tutup 22:00 — Bisa reserve via toko',
      distance: hasCoords ? 'Dekat lokasi Anda' : 'Jakarta Pusat',
    },
    {
      branchName: `${brandPrefix} — Pondok Indah Mall 3`,
      address: 'Pondok Indah Mall 3 GF, Jl. Metro Pondok Indah, Jakarta Selatan',
      isOpenNow: seed % 3 !== 0,
      availabilityNote:
        seed % 3 !== 0
          ? 'Buka • Tutup 22:00 — Stok terbatas (1–2 unit)'
          : 'Tutup • Buka 10:00 — Cek stok sebelum berkunjung',
      distance: hasCoords ? 'Dekat lokasi Anda' : 'Jakarta Selatan',
    },
  ];

  const offlineStores = malls.map((m) => {
    const mapQuery = hasCoords
      ? `${cleanQuery} ${m.branchName} near ${lat},${lng}`
      : `${cleanQuery} ${m.address}`;
    return {
      ...m,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        mapQuery
      )}`,
    };
  });

  return {
    source: 'mock',
    query: cleanQuery,
    budget: Number(budget) > 0 ? Number(budget) : null,
    imageUrl: galleryImages[0] || galleryPool[0],
    galleryImages,
    suggestedPrice: roundPrice(targetBudget),
    categorySuggestion: category.charAt(0).toUpperCase() + category.slice(1),
    onlineStores,
    offlineStores,
  };
}

/**
 * Fetch Online Stores from SerpApi Google Shopping engine.
 */
async function fetchSerpApiOnlineStores(query, apiKey, budget = null) {
  const params = new URLSearchParams({
    engine: 'google_shopping',
    q: query,
    gl: 'id',
    hl: 'id',
    api_key: apiKey,
  });

  const url = `https://serpapi.com/search.json?${params.toString()}`;
  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.error) {
    const msg = data.error || `SerpApi google_shopping error (HTTP ${response.status})`;
    const err = new Error(msg);
    err.statusCode = response.status || 502;
    throw err;
  }

  const shoppingResults = Array.isArray(data.shopping_results)
    ? data.shopping_results
    : [];

  const fallbackPool = pickGalleryImages(query);

  const rawItems = shoppingResults.slice(0, 6).map((item, idx) => ({
    title: item.title || query,
    thumbnail: item.thumbnail || fallbackPool[idx % fallbackPool.length],
    storeName: item.source || 'Online Store',
    seller: item.source || 'Verified Seller',
    price: Number(item.extracted_price) || 0,
    currency: 'IDR',
    availability: item.delivery ? 'Tersedia Online' : 'Cek Ketersediaan',
    shipping: item.delivery || '',
    rating: item.rating ? Number(item.rating) : undefined,
    url: item.product_link || item.link || `https://www.google.com/search?q=${encodeURIComponent(query)}`,
  }));

  const onlineStores = enrichAndSortOnlineStores(rawItems, budget);
  const galleryImages = buildUniqueGallery(onlineStores, fallbackPool);

  return {
    imageUrl: galleryImages[0] || '',
    galleryImages,
    onlineStores,
  };
}

/**
 * Fetch Offline Stores from SerpApi Google Maps engine.
 */
async function fetchSerpApiOfflineStores(query, lat, lng, apiKey) {
  const params = new URLSearchParams({
    engine: 'google_maps',
    type: 'search',
    q: `${query} store`,
    hl: 'id',
    api_key: apiKey,
  });

  const hasCoords =
    lat !== undefined &&
    lng !== undefined &&
    lat !== '' &&
    lng !== '' &&
    Number.isFinite(Number(lat)) &&
    Number.isFinite(Number(lng));

  if (hasCoords) {
    params.set('ll', `@${lat},${lng},13z`);
  }

  const url = `https://serpapi.com/search.json?${params.toString()}`;
  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.error) {
    const msg = data.error || `SerpApi google_maps error (HTTP ${response.status})`;
    const err = new Error(msg);
    err.statusCode = response.status || 502;
    throw err;
  }

  const localResults = Array.isArray(data.local_results) ? data.local_results : [];

  return localResults.slice(0, 5).map((place) => {
    const openState = place.open_state || '';
    const isOpenNow = openState
      ? !openState.toLowerCase().includes('tutup') &&
        !openState.toLowerCase().includes('closed')
      : true;

    const mapsUrl = place.gps_coordinates
      ? `https://www.google.com/maps/search/?api=1&query=${place.gps_coordinates.latitude},${place.gps_coordinates.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.title)}`;

    return {
      branchName: place.title,
      address: place.address || 'Lihat di Maps',
      isOpenNow,
      availabilityNote: openState || 'Cek stok langsung di gerai',
      mapsUrl,
    };
  });
}

function parseJsonColumn(value, fallback = []) {
  if (!value) return fallback;
  if (Array.isArray(value) || typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

async function readCache(queryKey, locationKey) {
  try {
    const [rows] = await pool.execute(
      `SELECT online_results, offline_results, expires_at
       FROM store_search_cache
       WHERE query_key = ? AND location_key = ? AND expires_at > NOW()
       LIMIT 1`,
      [queryKey, locationKey]
    );

    if (rows.length === 0) return null;

    return {
      onlineStores: parseJsonColumn(rows[0].online_results, []),
      offlineStores: parseJsonColumn(rows[0].offline_results, []),
      expiresAt: rows[0].expires_at,
    };
  } catch {
    return null;
  }
}

async function writeCache(queryKey, locationKey, onlineStores, offlineStores) {
  try {
    await pool.execute(
      `INSERT INTO store_search_cache
         (query_key, location_key, online_results, offline_results, expires_at)
       VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))
       ON DUPLICATE KEY UPDATE
         online_results = VALUES(online_results),
         offline_results = VALUES(offline_results),
         expires_at = VALUES(expires_at),
         created_at = CURRENT_TIMESTAMP`,
      [
        queryKey,
        locationKey,
        JSON.stringify(onlineStores),
        JSON.stringify(offlineStores),
        CACHE_TTL_HOURS,
      ]
    );
  } catch {
    // Gracefully ignore cache write errors when DB is offline
  }
}

async function searchStores({ query, lat, lng, budget = null, refresh = false }) {
  const cleanQuery = (query || '').trim();
  if (!cleanQuery) {
    const err = new Error('Parameter pencarian "q" wajib diisi.');
    err.statusCode = 400;
    throw err;
  }

  const parsedBudget =
    budget !== null && budget !== undefined && Number.isFinite(Number(budget)) && Number(budget) > 0
      ? Number(budget)
      : null;

  const queryKey = cleanQuery.toLowerCase().slice(0, 255);
  const hasCoords =
    lat !== undefined &&
    lng !== undefined &&
    lat !== '' &&
    lng !== '' &&
    Number.isFinite(Number(lat)) &&
    Number.isFinite(Number(lng));
  const locationKey = hasCoords
    ? `${Number(lat).toFixed(2)},${Number(lng).toFixed(2)}`
    : 'indonesia';

  const useMock =
    String(process.env.USE_MOCK_DATA ?? 'true').toLowerCase() !== 'false';

  // Safe development mode: return varied mock recommendations matched to user's budget
  if (useMock) {
    return buildMockStores(cleanQuery, lat, lng, parsedBudget);
  }

  // Live mode: check 24-hour MySQL cache first (unless refresh is explicitly requested)
  if (!refresh) {
    const cached = await readCache(queryKey, locationKey);
    if (cached) {
      const mockMeta = buildMockStores(cleanQuery, lat, lng, parsedBudget);
      const onlineStores = enrichAndSortOnlineStores(cached.onlineStores, parsedBudget);
      const galleryImages = buildUniqueGallery(onlineStores, mockMeta.galleryImages);
      return {
        source: 'cache',
        query: cleanQuery,
        budget: parsedBudget,
        imageUrl: galleryImages[0] || mockMeta.imageUrl,
        galleryImages,
        suggestedPrice: onlineStores[0]?.price || mockMeta.suggestedPrice,
        categorySuggestion: mockMeta.categorySuggestion,
        onlineStores,
        offlineStores: cached.offlineStores,
      };
    }
  }

  const apiKey = (process.env.SERPAPI_KEY || '').trim();
  if (!apiKey) {
    return {
      ...buildMockStores(cleanQuery, lat, lng, parsedBudget),
      warning:
        'SERPAPI_KEY belum diisi di server/.env. Menampilkan data mock sebagai fallback.',
    };
  }

  try {
    const [shoppingData, offlineStores] = await Promise.all([
      fetchSerpApiOnlineStores(cleanQuery, apiKey, parsedBudget),
      fetchSerpApiOfflineStores(cleanQuery, lat, lng, apiKey),
    ]);

    const mockMeta = buildMockStores(cleanQuery, lat, lng, parsedBudget);
    const onlineStores = shoppingData.onlineStores;
    const galleryImages = shoppingData.galleryImages.length
      ? shoppingData.galleryImages
      : mockMeta.galleryImages;
    const imageUrl = galleryImages[0] || mockMeta.imageUrl;

    await writeCache(queryKey, locationKey, onlineStores, offlineStores);

    return {
      source: 'live',
      query: cleanQuery,
      budget: parsedBudget,
      imageUrl,
      galleryImages,
      suggestedPrice: onlineStores[0]?.price || mockMeta.suggestedPrice,
      categorySuggestion: mockMeta.categorySuggestion,
      onlineStores,
      offlineStores,
    };
  } catch (err) {
    console.warn('[SerpApi Fallback]', err.message);
    return {
      ...buildMockStores(cleanQuery, lat, lng, parsedBudget),
      warning: `SerpApi gagal (${err.message}). Menampilkan data mock sebagai fallback.`,
    };
  }
}

module.exports = {
  searchStores,
  fetchSerpApiOnlineStores,
  fetchSerpApiOfflineStores,
  parseJsonColumn,
  computeBudgetMatch,
};
