import { MenuItem, CafeProfile } from '../types';

export const DEFAULT_CAFE_PROFILE: CafeProfile = {
  id: 'default-cafe',
  name: 'Velvet Bean Café & Roastery',
  tagline: 'Freshly Roasted Coffee & Artisan Kitchen',
  address: '42 Blossom Lane, Corner Bistro Plaza',
  phoneNumber: '+1 (555) 123-4567',
  taxRate: 0.08,
  currencySymbol: '$',
  currencyCode: 'USD',
  cashPolicyNotice: 'Cash payment only. Please pay exact cash or present your bill to the counter cashier upon arrival.',
  topBannerMessage: 'CASH ONLY PAYMENT • PREP TIMERS ON ORDER',
  estimatedTableCount: 12,
  isOnline: true,
  offlineMessage: 'We are currently paused and not taking new orders at this moment. Please check back shortly or visit our counter!',
  lastOrderActive: false,
  lastOrderDeadlineTimestamp: null,
  lastOrderMinutes: 60,
  lastOrderCustomMessage: 'Kitchen Last Call: Please place your final orders before the closing cutoff time!',
};

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'dish-1',
    name: 'Single Origin Flat White',
    category: 'Coffee & Drinks',
    description: 'Double ristretto shot with velvety micro-foam milk, crafted from Ethiopian Yirgacheffe beans.',
    price: 4.80,
    prepTimeMinutes: 4, // ⏱️ 4 mins
    imageUrl: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isPopular: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'milk-choice',
        name: 'Milk Type',
        required: true,
        options: [
          { name: 'Whole Milk', price: 0 },
          { name: 'Oat Milk', price: 0.75 },
          { name: 'Almond Milk', price: 0.75 },
          { name: 'Skim Milk', price: 0 },
        ],
      },
      {
        id: 'temp-choice',
        name: 'Temperature',
        required: true,
        options: [
          { name: 'Hot (Standard)', price: 0 },
          { name: 'Iced over Craft Ice', price: 0.50 },
        ],
      },
      {
        id: 'shot-addon',
        name: 'Add-ons',
        options: [
          { name: 'Extra Espresso Shot', price: 1.00 },
          { name: 'Vanilla Bean Syrup', price: 0.60 },
          { name: 'Caramel Drizzle', price: 0.60 },
        ],
      },
    ],
  },
  {
    id: 'dish-2',
    name: 'Caramel Cloud Macchiato',
    category: 'Coffee & Drinks',
    description: 'Layered espresso, steamed milk, Madagascar vanilla syrup, topped with handcrafted salted caramel.',
    price: 5.50,
    prepTimeMinutes: 5, // ⏱️ 5 mins
    imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isPopular: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'milk-choice',
        name: 'Milk Choice',
        required: true,
        options: [
          { name: 'Whole Milk', price: 0 },
          { name: 'Oat Milk', price: 0.75 },
          { name: 'Soy Milk', price: 0.75 },
        ],
      },
      {
        id: 'temp',
        name: 'Serving Style',
        required: true,
        options: [
          { name: 'Iced Cloud', price: 0 },
          { name: 'Steamed Warm', price: 0 },
        ],
      },
    ],
  },
  {
    id: 'dish-3',
    name: 'Cold Brew Nitro Reserve',
    category: 'Coffee & Drinks',
    description: 'Steeped for 20 hours, infused with pure nitrogen for an ultra-smooth, creamy cascading draft pour.',
    price: 5.20,
    prepTimeMinutes: 2, // ⏱️ 2 mins
    imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80',
    isVegan: true,
    isGlutenFree: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'sweetener',
        name: 'Sweetness',
        options: [
          { name: 'Unsweetened (Black)', price: 0 },
          { name: 'Sweet Cream Top', price: 0.80 },
          { name: 'Hazelnut Infusion', price: 0.60 },
        ],
      },
    ],
  },
  {
    id: 'dish-4',
    name: 'Ceremonial Iced Matcha Latte',
    category: 'Artisan Teas',
    description: 'Stone-ground Uji matcha whisked to order with organic agave nectar and chilled choice of milk.',
    price: 5.90,
    prepTimeMinutes: 4, // ⏱️ 4 mins
    imageUrl: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isGlutenFree: true,
    isPopular: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'matcha-milk',
        name: 'Milk Choice',
        required: true,
        options: [
          { name: 'Oat Milk (Recommended)', price: 0.75 },
          { name: 'Whole Milk', price: 0 },
          { name: 'Almond Milk', price: 0.75 },
          { name: 'Coconut Milk', price: 0.75 },
        ],
      },
      {
        id: 'sweetness-level',
        name: 'Sweetness Level',
        required: true,
        options: [
          { name: 'Regular (100%)', price: 0 },
          { name: 'Less Sweet (50%)', price: 0 },
          { name: 'Zero Sugar (Pure)', price: 0 },
        ],
      },
    ],
  },
  {
    id: 'dish-5',
    name: 'Spiced Golden Chai Infusion',
    category: 'Artisan Teas',
    description: 'Fresh ginger, whole cardamom, cinnamon bark, and Assam black tea simmered with honey and milk.',
    price: 4.90,
    prepTimeMinutes: 5, // ⏱️ 5 mins
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isGlutenFree: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'chai-spice',
        name: 'Spice Strength',
        options: [
          { name: 'Classic Balanced', price: 0 },
          { name: 'Extra Ginger Kick', price: 0 },
          { name: 'Dirty Chai (+Espresso Shot)', price: 1.20 },
        ],
      },
    ],
  },
  {
    id: 'dish-6',
    name: 'Truffle Scrambled Brioche Toast',
    category: 'All-Day Brunch',
    description: 'Soft organic pasture-raised scrambled eggs, black truffle oil, shaved aged parmesan, chives on toasted sourdough brioche.',
    price: 13.50,
    prepTimeMinutes: 12, // ⏱️ 12 mins
    imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isPopular: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'egg-addons',
        name: 'Brunch Add-ons',
        options: [
          { name: 'Crispy Smoked Bacon', price: 3.50 },
          { name: 'Sliced Fresh Avocado', price: 2.50 },
          { name: 'Smoked Salmon Strips', price: 4.50 },
        ],
      },
    ],
  },
  {
    id: 'dish-7',
    name: 'Avocado & Citrus Sourdough Tartine',
    category: 'All-Day Brunch',
    description: 'Hass avocado mash, heirloom cherry tomatoes, crumbled feta, pickled radishes, chili flakes & microgreens on rustic sourdough.',
    price: 11.90,
    prepTimeMinutes: 8, // ⏱️ 8 mins
    imageUrl: 'https://images.unsplash.com/photo-1588137378633-dea1336ce1e2?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'egg-topping',
        name: 'Egg Option',
        options: [
          { name: 'Add Poached Egg', price: 2.00 },
          { name: 'Add Fried Sunny-Side Egg', price: 2.00 },
          { name: 'Keep Egg-Free (Vegan)', price: 0 },
        ],
      },
    ],
  },
  {
    id: 'dish-8',
    name: 'Wild Blueberry Ricotta Pancakes',
    category: 'All-Day Brunch',
    description: 'Three fluffy buttermilk ricotta pancakes loaded with wild Maine blueberries, whipped mascarpone cream & pure maple syrup.',
    price: 12.80,
    prepTimeMinutes: 14, // ⏱️ 14 mins
    imageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isPopular: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'pancake-extra',
        name: 'Sides',
        options: [
          { name: 'Extra Pure Maple Syrup', price: 1.00 },
          { name: 'Side of Fresh Seasonal Berries', price: 2.50 },
        ],
      },
    ],
  },
  {
    id: 'dish-9',
    name: 'Crispy Prosciutto & Pesto Panini',
    category: 'Sandwiches & Bowls',
    description: 'San Daniele prosciutto, fresh buffalo mozzarella, sun-dried tomato pesto, baby arugula on toasted ciabatta with balsamic glaze.',
    price: 12.50,
    prepTimeMinutes: 10, // ⏱️ 10 mins
    imageUrl: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=600&q=80',
    isPopular: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'panini-side',
        name: 'Includes Side',
        required: true,
        options: [
          { name: 'Hand-Cut Kettle Crisps', price: 0 },
          { name: 'Organic Mixed Green Salad', price: 1.50 },
        ],
      },
    ],
  },
  {
    id: 'dish-10',
    name: 'Mediterranean Quinoa Glow Bowl',
    category: 'Sandwiches & Bowls',
    description: 'Warm herb quinoa, roasted chickpeas, cucumber, kalamata olives, house hummus, marinated feta, lemon tahini dressing.',
    price: 11.50,
    prepTimeMinutes: 7, // ⏱️ 7 mins
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isGlutenFree: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'protein-add',
        name: 'Add Protein',
        options: [
          { name: 'Herb Grilled Chicken Breast', price: 3.80 },
          { name: 'Crispy Falafel Bites (3 pcs)', price: 2.80 },
          { name: 'No Extra Protein', price: 0 },
        ],
      },
    ],
  },
  {
    id: 'dish-11',
    name: 'Almond Frangipane Butter Croissant',
    category: 'Bakery & Pastries',
    description: 'Twice-baked French butter croissant filled with velvety almond cream and topped with toasted sliced almonds and powdered sugar.',
    price: 4.75,
    prepTimeMinutes: 3, // ⏱️ 3 mins
    imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isPopular: true,
    isAvailable: true,
    optionGroups: [
      {
        id: 'warming',
        name: 'Preparation',
        options: [
          { name: 'Warm & Toasted', price: 0 },
          { name: 'Served at Room Temperature', price: 0 },
        ],
      },
    ],
  },
  {
    id: 'dish-12',
    name: 'Salted Dark Chocolate Babka Slice',
    category: 'Bakery & Pastries',
    description: 'Rich braided brioche loaf swirled with 70% Valrhona dark chocolate and finished with flaky Maldon sea salt.',
    price: 4.50,
    prepTimeMinutes: 2, // ⏱️ 2 mins
    imageUrl: 'https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e?auto=format&fit=crop&w=600&q=80',
    isVegetarian: true,
    isAvailable: true,
  },
];
