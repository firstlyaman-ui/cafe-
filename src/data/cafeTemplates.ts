import { CafeProfile, MenuItem } from '../types';

export interface CafePresetTemplate {
  id: string;
  name: string;
  tagline: string;
  categoryName: string;
  description: string;
  currencySymbol: string;
  currencyCode: string;
  taxRate: number;
  estimatedTableCount: number;
  cashPolicyNotice: string;
  topBannerMessage: string;
  menuItems: MenuItem[];
}

export const CAFE_PRESET_TEMPLATES: CafePresetTemplate[] = [
  {
    id: 'specialty-espresso-lab',
    name: 'Artisan Espresso & Roastery Lab',
    tagline: 'Single Origin Extraction, Nitro Cold Brew & Precision Pour-Over',
    categoryName: 'Specialty Coffee & Roastery',
    description: 'Perfect for modern third-wave coffee shops, single-origin roasteries, and minimalist espresso bars.',
    currencySymbol: '$',
    currencyCode: 'USD',
    taxRate: 0.08,
    estimatedTableCount: 10,
    cashPolicyNotice: 'Cash payment confirmed with 6-digit verification PIN at pickup counter.',
    topBannerMessage: 'DIRECT TRADE BEANS • LIVE ROASTING • CASH-AT-COUNTER PAYMENT',
    menuItems: [
      {
        id: 'dish-roast-1',
        name: 'Single Origin Ethiopian Pour-Over',
        category: 'Coffee & Drinks',
        description: 'Floral jasmine notes with bright bergamot and candied peach finish.',
        price: 5.50,
        prepTimeMinutes: 4,
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isSpecial: true,
        isVegetarian: true,
        isPopular: true,
        optionGroups: [
          {
            id: 'grp-pour-temp',
            name: 'Serving Style',
            required: true,
            options: [{ name: 'Hot Pour-Over (V60)', price: 0 }, { name: 'Japanese Flash-Chilled Iced', price: 0.50 }]
          },
          {
            id: 'grp-pour-beans',
            name: 'Bean Selection',
            required: true,
            options: [{ name: 'Yirgacheffe Washed', price: 0 }, { name: 'Sidama Natural Anaerobic', price: 1.00 }]
          }
        ]
      },
      {
        id: 'dish-roast-2',
        name: 'Oat Flat White with Cinnamon Dust',
        category: 'Coffee & Drinks',
        description: 'Velvety microfoam over a double ristretto shot with organic oat milk.',
        price: 4.75,
        prepTimeMinutes: 3,
        imageUrl: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
        isPopular: true,
        optionGroups: [
          {
            id: 'grp-milk-opt',
            name: 'Milk Preference',
            required: true,
            options: [{ name: 'Minor Figures Oat Milk', price: 0 }, { name: 'Almond Milk', price: 0.50 }, { name: 'Whole Dairy Milk', price: 0 }]
          },
          {
            id: 'grp-shot-opt',
            name: 'Extra Shots',
            required: false,
            options: [{ name: 'Extra Espresso Shot', price: 1.00 }, { name: 'Vanilla Bean Syrup', price: 0.75 }]
          }
        ]
      },
      {
        id: 'dish-roast-3',
        name: 'Nitro Cascara Sparkler',
        category: 'Coffee & Drinks',
        description: 'Cold-brewed coffee cherry cascara infused with nitrogen and organic blood orange puree.',
        price: 5.25,
        prepTimeMinutes: 2,
        imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegan: true,
      },
      {
        id: 'dish-roast-4',
        name: 'Smoked Salmon Sourdough Tartine',
        category: 'All-Day Brunch',
        description: 'House-cured Atlantic salmon, herbed cream cheese, caper berries & dill on toasted sourdough.',
        price: 12.50,
        prepTimeMinutes: 8,
        imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isPopular: true,
        optionGroups: [
          {
            id: 'grp-egg-opt',
            name: 'Add Organic Egg',
            required: false,
            options: [{ name: 'Poached Egg', price: 1.50 }, { name: 'Sunny Side Up', price: 1.50 }]
          }
        ]
      },
      {
        id: 'dish-roast-5',
        name: 'Avocado Tartine with Poached Egg',
        category: 'All-Day Brunch',
        description: 'Hass avocado puree, pickled chili, toasted seeds, microgreens, on artisanal wild sourdough.',
        price: 10.50,
        prepTimeMinutes: 6,
        imageUrl: 'https://images.unsplash.com/photo-1588137378633-dea1336ce1e2?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
      }
    ]
  },
  {
    id: 'artisan-sourdough-bakery',
    name: 'Maison Sourdough Bakery & Bistro',
    tagline: 'Artisanal Viennoiserie, French Pastries & Farmhouse Brunch',
    categoryName: 'Bakery & European Bistro',
    description: 'Tailored for bakeries, pastry boutiques, brunch spots, and European-style sidewalk bistros.',
    currencySymbol: '€',
    currencyCode: 'EUR',
    taxRate: 0.10,
    estimatedTableCount: 14,
    cashPolicyNotice: 'Pay cash to cashier upon ticket confirmation at our pickup window.',
    topBannerMessage: 'WILD YEAST SOURDOUGH • FRENCH BUTTER CROISSANTS • COUNTER SERVICE',
    menuItems: [
      {
        id: 'dish-bakery-1',
        name: 'Almond Crème Double Croissant',
        category: 'Bakery & Pastries',
        description: 'Twice-baked butter croissant filled with frangipane almond cream and toasted flakes.',
        price: 4.50,
        prepTimeMinutes: 2,
        imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
        isPopular: true,
      },
      {
        id: 'dish-bakery-2',
        name: 'Pain au Chocolat Grand Cru',
        category: 'Bakery & Pastries',
        description: 'Laminated flaky pastry with Valrhona 70% dark chocolate batons.',
        price: 3.90,
        prepTimeMinutes: 2,
        imageUrl: 'https://images.unsplash.com/photo-1530610476181-d83430b64dcd?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
      },
      {
        id: 'dish-bakery-3',
        name: 'Croque Monsieur with Gruyère',
        category: 'All-Day Brunch',
        description: 'Toasted brioche, smoked Paris ham, silky Dijon bechamel and melted cave-aged Gruyère.',
        price: 11.50,
        prepTimeMinutes: 7,
        imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isPopular: true,
      },
      {
        id: 'dish-bakery-4',
        name: 'Café au Lait Parisien',
        category: 'Coffee & Drinks',
        description: 'Dark French roast brewed with roasted chicory and steamed whole milk in a classic ceramic bowl.',
        price: 3.80,
        prepTimeMinutes: 3,
        imageUrl: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
      }
    ]
  },
  {
    id: 'zen-matcha-tea-sanctuary',
    name: 'Komorebi Matcha & Tea Sanctuary',
    tagline: 'Ceremonial Grade Uji Matcha, Herbal Infusions & Mochi Sweets',
    categoryName: 'Japanese Tea House & Matcha',
    description: 'Designed for matcha bars, Japanese dessert lounges, and wellness tea houses.',
    currencySymbol: '¥',
    currencyCode: 'JPY',
    taxRate: 0.10,
    estimatedTableCount: 8,
    cashPolicyNotice: 'Please present your 6-digit verification PIN at the counter for cash settlement.',
    topBannerMessage: 'CEREMONIAL GRADE MATCHA • HAND-WHISKED TEAS • TABLE QR ORDERING',
    menuItems: [
      {
        id: 'dish-tea-1',
        name: 'Ceremonial Uji Matcha Latte',
        category: 'Artisan Teas',
        description: 'Stone-ground first harvest ceremonial matcha hand-whisked with creamy oat milk.',
        price: 650,
        prepTimeMinutes: 4,
        imageUrl: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isSpecial: true,
        isVegan: true,
        isPopular: true,
        optionGroups: [
          {
            id: 'grp-sweet-opt',
            name: 'Sweetness Level',
            required: true,
            options: [{ name: 'Unsweetened (Zero Sugar)', price: 0 }, { name: 'Light Honey (25%)', price: 0 }, { name: 'Classic (50%)', price: 0 }]
          },
          {
            id: 'grp-tea-temp',
            name: 'Temperature',
            required: true,
            options: [{ name: 'Iced with Cold Foam', price: 50 }, { name: 'Warm Whisked', price: 0 }]
          }
        ]
      },
      {
        id: 'dish-tea-2',
        name: 'Toasted Hojicha Cloud Tea',
        category: 'Artisan Teas',
        description: 'Slow-roasted green tea with earthy nutty notes and a silky salted cream top.',
        price: 580,
        prepTimeMinutes: 3,
        imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
      },
      {
        id: 'dish-tea-3',
        name: 'Handcrafted Strawberry Mochi Box',
        category: 'Bakery & Pastries',
        description: 'Soft glutinous rice wrapper stuffed with fresh Amaou strawberry and sweet white bean paste.',
        price: 480,
        prepTimeMinutes: 2,
        imageUrl: 'https://images.unsplash.com/photo-1582293041079-7814c2f12063?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
        isGlutenFree: true,
      }
    ]
  },
  {
    id: 'london-specialty-tea-scone',
    name: 'Mayfair High Tea & Scone House',
    tagline: 'Traditional Afternoon Teas, Warm Clotted Cream Scones & Finger Sandwiches',
    categoryName: 'British Tea House',
    description: 'Perfect for British high tea parlors, boutique tearooms, and heritage garden cafes.',
    currencySymbol: '£',
    currencyCode: 'GBP',
    taxRate: 0.20,
    estimatedTableCount: 12,
    cashPolicyNotice: 'Cash only. Verification PIN confirmed at the host station.',
    topBannerMessage: 'AFTERNOON HIGH TEA • CORNISH CLOTTED CREAM • TABLE QR ORDERING',
    menuItems: [
      {
        id: 'dish-london-1',
        name: 'Earl Grey Smoked Bergamot Tea Pot',
        category: 'Artisan Teas',
        description: 'Single estate Ceylon black tea scented with cold-pressed Italian bergamot oil.',
        price: 4.20,
        prepTimeMinutes: 3,
        imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegan: true,
      },
      {
        id: 'dish-london-2',
        name: 'Warm Buttermilk Scones with Clotted Cream',
        category: 'Bakery & Pastries',
        description: 'Two freshly baked golden buttermilk scones served with strawberry preserve & Rodda clotted cream.',
        price: 6.50,
        prepTimeMinutes: 4,
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
        isPopular: true,
      },
      {
        id: 'dish-london-3',
        name: 'Cucumber & Herbed Cream Cheese Finger Sandwiches',
        category: 'Sandwiches & Bowls',
        description: 'Thinly sliced English cucumbers, dill and mint cream cheese on crustless farmhouse white.',
        price: 7.50,
        prepTimeMinutes: 5,
        imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
      }
    ]
  },
  {
    id: 'chai-bistro-cafe',
    name: 'Cardamom & Clove Chai Bistro',
    tagline: 'Slow-Brewed Masala Kadak Chai, Samosa Chaat & Bun Maska',
    categoryName: 'Chai & Desi Street Bistro',
    description: 'Designed for artisanal chai bars, urban desi cafes, and casual street-food bistros.',
    currencySymbol: '₹',
    currencyCode: 'INR',
    taxRate: 0.05,
    estimatedTableCount: 16,
    cashPolicyNotice: 'Cash payment at billing counter using 6-digit order verification code.',
    topBannerMessage: 'CLAY KULLHAD CHAI • CRISPY BUN MASKA • CASH-ONLY COUNTER',
    menuItems: [
      {
        id: 'dish-chai-1',
        name: 'Signature Clay Kullhad Masala Chai',
        category: 'Coffee & Drinks',
        description: 'Assam CTC tea slow-simmered with crushed green cardamom, ginger, cloves, and whole buffalo milk.',
        price: 60,
        prepTimeMinutes: 3,
        imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
        isPopular: true,
      },
      {
        id: 'dish-chai-2',
        name: 'Toasted Bun Maska with Irani Chai',
        category: 'Bakery & Pastries',
        description: 'Freshly baked soft sweet bun slathered with salted butter and house tutti-frutti jam.',
        price: 80,
        prepTimeMinutes: 2,
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
        isPopular: true,
      },
      {
        id: 'dish-chai-3',
        name: 'Delhi Samosa Chaat with Tangy Chutneys',
        category: 'All-Day Brunch',
        description: 'Crispy potato samosas crushed over spiced chickpea curry, sweet yogurt, tamarind and mint chutneys.',
        price: 120,
        prepTimeMinutes: 5,
        imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isVegetarian: true,
      }
    ]
  }
];
