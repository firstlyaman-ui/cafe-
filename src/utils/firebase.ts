import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  deleteDoc,
  collection, 
  getDocs,
  onSnapshot, 
  query, 
  orderBy,
  updateDoc,
  Unsubscribe 
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { CafeProfile, MenuItem, Order, OrderStatus, CafeRegistryEntry } from '../types';

export const PRIMARY_CAFE_ID = 'primary-store';

let dbInstance: ReturnType<typeof getFirestore> | null = null;

try {
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  dbInstance = firebaseConfig.firestoreDatabaseId
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);
} catch (e) {
  console.warn("Firebase initialization notice:", e);
}

export const db = dbInstance;

export function isValidCafeId(id: unknown): id is string {
  if (typeof id !== 'string') return false;
  const trimmed = id.trim();
  return trimmed.length > 0 && trimmed.length <= 128 && !trimmed.includes('/') && trimmed !== '.' && trimmed !== '..';
}

/**
 * Format and normalize a cafe slug ID.
 */
export function slugifyCafeId(nameOrSlug: string): string {
  return nameOrSlug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'cafe-' + Math.random().toString(36).substr(2, 6);
}

/**
 * Save or update cafe summary entry in the global `cafe_registry` collection.
 */
export const syncCafeRegistryEntry = async (
  cafeId: string,
  profile: CafeProfile,
  dishCount: number
) => {
  if (!db || !isValidCafeId(cafeId)) return;
  try {
    const entry: CafeRegistryEntry = {
      id: cafeId,
      name: profile.name || 'Unnamed Cafe',
      tagline: profile.tagline || '',
      currencySymbol: profile.currencySymbol || '$',
      currencyCode: profile.currencyCode || 'USD',
      taxRate: typeof profile.taxRate === 'number' ? profile.taxRate : 0.08,
      address: profile.address || '',
      phoneNumber: profile.phoneNumber || '',
      estimatedTableCount: profile.estimatedTableCount || 10,
      isOnline: profile.isOnline !== false,
      dishCount: dishCount || 0,
      updatedAt: Date.now(),
    };
    await setDoc(doc(db, 'cafe_registry', cafeId), entry, { merge: true });
  } catch (err) {
    console.warn("Registry sync notice:", err);
  }
};

/**
 * Fetch all registered cafes for the Developer Multi-Cafe Hub.
 */
export const fetchCafeRegistry = async (): Promise<CafeRegistryEntry[]> => {
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, 'cafe_registry'));
    const entries: CafeRegistryEntry[] = [];
    snap.forEach((docSnap) => {
      if (docSnap.exists()) {
        entries.push(docSnap.data() as CafeRegistryEntry);
      }
    });
    // Sort newest updated first
    entries.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return entries;
  } catch (err) {
    console.warn("Could not fetch cafe registry:", err);
    return [];
  }
};

/**
 * Subscribe in real-time to the global cafe registry.
 */
export const subscribeToCafeRegistry = (
  onUpdate: (entries: CafeRegistryEntry[]) => void
): Unsubscribe => {
  if (!db) return () => {};
  try {
    return onSnapshot(
      collection(db, 'cafe_registry'),
      (snap) => {
        const entries: CafeRegistryEntry[] = [];
        snap.forEach((docSnap) => {
          if (docSnap.exists()) {
            entries.push(docSnap.data() as CafeRegistryEntry);
          }
        });
        entries.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        onUpdate(entries);
      },
      (err) => {
        console.warn("Cafe registry listener error:", err);
      }
    );
  } catch (e) {
    console.warn("Registry subscribe error:", e);
    return () => {};
  }
};

/**
 * Save cafe profile and menu items to Firestore under its scoped ID.
 */
export const syncToCloud = async (cafeId: string, profile: CafeProfile, menuItems: MenuItem[]) => {
  if (!db) return;
  const targetId = cafeId && isValidCafeId(cafeId) ? cafeId : PRIMARY_CAFE_ID;
  try {
    const data = JSON.parse(JSON.stringify({
      profile,
      menuItems,
      updatedAt: Date.now()
    }));

    // Save directly to the scoped cafe document
    await setDoc(doc(db, 'cafes', targetId), data);

    // Also update summary registry record
    await syncCafeRegistryEntry(targetId, profile, menuItems.length);
  } catch (err) {
    console.warn("Cloud sync notice (offline or local fallback active):", err);
  }
};

/**
 * Create a brand new Cafe tenant in Firestore and register it.
 */
export const createCafeInCloud = async (
  cafeId: string,
  profile: CafeProfile,
  menuItems: MenuItem[]
) => {
  if (!db || !isValidCafeId(cafeId)) throw new Error("Invalid Cafe ID slug.");
  const data = JSON.parse(JSON.stringify({
    profile: { ...profile, id: cafeId },
    menuItems,
    updatedAt: Date.now(),
    createdAt: Date.now()
  }));

  await setDoc(doc(db, 'cafes', cafeId), data);
  await syncCafeRegistryEntry(cafeId, { ...profile, id: cafeId }, menuItems.length);
  return { success: true, cafeId };
};

/**
 * Clone an existing Cafe to a new Branch / Cafe ID.
 */
export const cloneCafeInCloud = async (
  sourceCafeId: string,
  newCafeId: string,
  newCafeName: string
) => {
  if (!db || !isValidCafeId(newCafeId)) throw new Error("Invalid new Cafe ID slug.");
  
  const source = await fetchFromCloud(sourceCafeId);
  if (!source || !source.profile) {
    throw new Error(`Source cafe ${sourceCafeId} not found.`);
  }

  const clonedProfile: CafeProfile = {
    ...source.profile,
    id: newCafeId,
    name: newCafeName,
  };

  const clonedItems: MenuItem[] = (source.menuItems || []).map((item, idx) => ({
    ...item,
    id: `dish-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`
  }));

  await createCafeInCloud(newCafeId, clonedProfile, clonedItems);
  return { success: true, newCafeId, profile: clonedProfile, menuItems: clonedItems };
};

/**
 * Delete a Cafe tenant and its registry entry.
 */
export const deleteCafeFromCloud = async (cafeId: string) => {
  if (!db || !isValidCafeId(cafeId)) return;
  try {
    await deleteDoc(doc(db, 'cafes', cafeId));
    await deleteDoc(doc(db, 'cafe_registry', cafeId));
  } catch (err) {
    console.warn("Error deleting cafe from cloud:", err);
  }
};

/**
 * Fetch cafe profile and menu items from Firestore.
 */
export const fetchFromCloud = async (cafeId?: string): Promise<{ profile: CafeProfile; menuItems: MenuItem[] } | null> => {
  if (!db) return null;
  const targetId = cafeId && isValidCafeId(cafeId) ? cafeId : PRIMARY_CAFE_ID;
  
  try {
    const snap = await getDoc(doc(db, 'cafes', targetId));
    if (snap.exists()) {
      const data = snap.data();
      if (data && data.profile && Array.isArray(data.menuItems)) {
        return data as { profile: CafeProfile; menuItems: MenuItem[] };
      }
    }
  } catch (err) {
    console.warn("Cloud fetch notice (using local storage):", err);
  }
  return null;
};

/**
 * Subscribe in real-time to changes on the cafe profile and menu items.
 */
export const subscribeToCafeCloud = (
  cafeId: string, 
  onUpdate: (data: { profile: CafeProfile; menuItems: MenuItem[] }) => void
): Unsubscribe => {
  if (!db) return () => {};
  const targetId = cafeId && isValidCafeId(cafeId) ? cafeId : PRIMARY_CAFE_ID;

  try {
    return onSnapshot(
      doc(db, 'cafes', targetId), 
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data && data.profile && Array.isArray(data.menuItems)) {
            onUpdate({ profile: data.profile as CafeProfile, menuItems: data.menuItems as MenuItem[] });
          }
        }
      },
      (error) => {
        console.warn("Cafe real-time subscription error:", error);
      }
    );
  } catch (err) {
    console.warn("Could not attach real-time cafe snapshot listener:", err);
    return () => {};
  }
};

/**
 * Save new order to Cloud Firestore so both Kitchen and Cashier can view it immediately.
 */
export const saveOrderToCloud = async (cafeId: string, order: Order) => {
  if (!db) return;
  const targetId = cafeId && isValidCafeId(cafeId) ? cafeId : PRIMARY_CAFE_ID;

  try {
    const cleanOrder = JSON.parse(JSON.stringify(order));
    await setDoc(doc(db, 'cafes', targetId, 'orders', order.id), cleanOrder);
  } catch (err) {
    console.warn("Order cloud save notice:", err);
  }
};

/**
 * Update order status or details in Cloud Firestore.
 */
export const updateOrderInCloud = async (cafeId: string, orderId: string, updates: Partial<Order>) => {
  if (!db) return;
  const targetId = cafeId && isValidCafeId(cafeId) ? cafeId : PRIMARY_CAFE_ID;

  try {
    const cleanUpdates = JSON.parse(JSON.stringify(updates));
    await updateDoc(doc(db, 'cafes', targetId, 'orders', orderId), cleanUpdates);
  } catch (err) {
    console.warn("Order cloud update notice:", err);
  }
};

/**
 * Subscribe in real-time to active orders for this cafe from Cloud Firestore.
 */
export const subscribeToOrdersCloud = (
  cafeId: string,
  onOrders: (orders: Order[]) => void
): Unsubscribe => {
  if (!db) return () => {};
  const targetId = cafeId && isValidCafeId(cafeId) ? cafeId : PRIMARY_CAFE_ID;

  try {
    const ordersRef = collection(db, 'cafes', targetId, 'orders');
    return onSnapshot(
      ordersRef,
      (snapshot) => {
        const cloudOrders: Order[] = [];
        snapshot.forEach((docSnap) => {
          cloudOrders.push(docSnap.data() as Order);
        });
        if (cloudOrders.length > 0) {
          // Sort newest first
          cloudOrders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          onOrders(cloudOrders);
        } else {
          onOrders([]);
        }
      },
      (error) => {
        console.warn("Orders subscription notice:", error);
      }
    );
  } catch (err) {
    console.warn("Could not attach orders subscription:", err);
    return () => {};
  }
};



