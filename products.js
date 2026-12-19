window.STORE_CONFIG = {
  brandName: "ITZMAFIA",
  tagline: "Official Streetwear Drops & Curated Finds",
  socials: {
    x: "https://x.com/itzmafiaok",
    telegram: "https://t.me/itzmafiaok"
  },
  // Paste your Cloudflare Turnstile Site Key here (leave as-is until Step 4)
  turnstileSiteKey: "YOUR_TURNSTILE_SITE_KEY",
  codFee: 0, // Set to 79 if you want to charge an extra COD fee
  promoCodes: {
    MAFIA10: { type: "percent", value: 10, label: "10% OFF" },
    MAFIA100: { type: "flat", value: 100, label: "₹100 OFF" }
  }
};

window.STORE_DATA = {
  merch: [
    {
      id: "ua30-bomber",
      name: "Unisex AOP Bomber Jacket",
      code: "UA30",
      price: 1199,
      mrp: 1799,
      tag: "All-Over Print • New Drop",
      description:
        "Full-bleed all-over printed unisex bomber jacket with ribbed collar, cuffs, and hem. Printed on demand and shipped pan-India.",
      images: [
        "/images/bomber-front.jpg",
        "/images/bomber-back.jpg"
      ],
      sizeChart: [
        { size: "XS", chest: "38", length: "25" },
        { size: "S", chest: "40", length: "26" },
        { size: "M", chest: "42", length: "27" },
        { size: "L", chest: "44", length: "28" },
        { size: "XL", chest: "46", length: "29" },
        { size: "XXL", chest: "48", length: "30" },
        { size: "3XL", chest: "50", length: "31" }
      ],
      // Replace with exact SKUs from Qikink -> My Products -> Product ID 65248080
      variants: {
        "Default AOP": {
          XS: "UA30-AOP-XS",
          S: "UA30-AOP-S",
          M: "UA30-AOP-M",
          L: "UA30-AOP-L",
          XL: "UA30-AOP-XL",
          XXL: "UA30-AOP-XXL",
          "3XL": "UA30-AOP-3XL"
        }
      }
    },
    {
      id: "uj31-varsity",
      name: "TriLayer Varsity Jacket",
      code: "UJ31",
      price: 1499,
      mrp: 2199,
      tag: "Glow-in-Dark Edition",
      description:
        "Heavyweight TriLayer cotton-blend varsity jacket featuring glow-in-the-dark vinyl print.",
      images: [
        "/images/varsity-front.jpg"
      ],
      sizeChart: [
        { size: "XS", chest: "38", length: "25.5" },
        { size: "S", chest: "40", length: "26.5" },
        { size: "M", chest: "42", length: "27.5" },
        { size: "L", chest: "44", length: "28.5" },
        { size: "XL", chest: "46", length: "29.5" }
      ],
      // Replace with exact SKUs from Qikink -> My Products -> Product ID 65247922
      variants: {
        "Bottle Green": {
          XS: "UJ31-BG-XS",
          S: "UJ31-BG-S",
          M: "UJ31-BG-M",
          L: "UJ31-BG-L",
          XL: "UJ31-BG-XL"
        },
        "Black": {
          XS: "UJ31-BK-XS",
          S: "UJ31-BK-S",
          M: "UJ31-BK-M",
          L: "UJ31-BK-L",
          XL: "UJ31-BK-XL"
        },
        "Lavender": {
          XS: "UJ31-LV-XS",
          S: "UJ31-LV-S",
          M: "UJ31-LV-M",
          L: "UJ31-LV-L",
          XL: "UJ31-LV-XL"
        }
      }
    }
  ],

  // Add or edit your Meesho Affiliate links anytime
  meesho: [
    {
      name: "Oversized Drop-Shoulder Tee",
      price: 349,
      category: "Streetwear",
      image: "https://placehold.co/600x750/141419/eaeaf2?text=Streetwear+Tee",
      url: "https://www.meesho.com/your-affiliate-link-1"
    },
    {
      name: "RGB LED Desk Strip Light",
      price: 279,
      category: "Tech",
      image: "https://placehold.co/600x750/141419/eaeaf2?text=RGB+Desk+Light",
      url: "https://www.meesho.com/your-affiliate-link-2"
    },
    {
      name: "Silver Cuban Link Chain",
      price: 199,
      category: "Accessories",
      image: "https://placehold.co/600x750/141419/eaeaf2?text=Cuban+Chain",
      url: "https://www.meesho.com/your-affiliate-link-3"
    },
    {
      name: "Minimalist Sunset Lamp",
      price: 329,
      category: "Room Decor",
      image: "https://placehold.co/600x750/141419/eaeaf2?text=Sunset+Lamp",
      url: "https://www.meesho.com/your-affiliate-link-4"
    }
  ]
};
