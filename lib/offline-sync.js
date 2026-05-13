// lib/offline-sync.js

/**
 * Creates a LocalStorage provider for SWR.
 * This acts as our "Cache Fridge" (تلاجة الكاش).
 * When the app loads, SWR will instantly pull data from LocalStorage
 * while it fetches fresh data in the background.
 */
export function localStorageProvider() {
  if (typeof window === 'undefined') {
    // Return empty map on server to avoid hydration errors
    return new Map();
  }

  // Look for existing cache in LocalStorage
  const SWR_CACHE_KEY = 'app-swr-cache';
  
  try {
    const map = new Map(JSON.parse(localStorage.getItem(SWR_CACHE_KEY) || '[]'));

    // Before unloading the app, save the map back to localStorage
    window.addEventListener('beforeunload', () => {
      const appCache = JSON.stringify(Array.from(map.entries()));
      localStorage.setItem(SWR_CACHE_KEY, appCache);
    });

    // We also want to save cache periodically in case the browser crashes
    setInterval(() => {
      const appCache = JSON.stringify(Array.from(map.entries()));
      localStorage.setItem(SWR_CACHE_KEY, appCache);
    }, 5000); // Save every 5 seconds

    return map;
  } catch (error) {
    console.error("Failed to parse SWR cache from localStorage", error);
    return new Map(); // Fallback to memory map if localStorage is corrupted
  }
}

/**
 * Helper to queue an action offline
 * To be used when a user submits a form without internet
 */
export async function queueOfflineAction(actionName, payload) {
  const OFFLINE_QUEUE_KEY = 'offline-action-queue';
  const queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
  
  queue.push({
    id: Date.now().toString(),
    action: actionName,
    payload,
    timestamp: new Date().toISOString()
  });
  
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  console.log(`[Offline Sync] Action ${actionName} queued for later.`);
}

/**
 * Helper to get queued offline actions
 */
export function getOfflineActions() {
  if (typeof window === 'undefined') return [];
  const OFFLINE_QUEUE_KEY = 'offline-action-queue';
  return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
}

/**
 * Clear action from queue
 */
export function removeOfflineAction(id) {
  if (typeof window === 'undefined') return;
  const OFFLINE_QUEUE_KEY = 'offline-action-queue';
  let queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
  queue = queue.filter(item => item.id !== id);
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}
