const GUEST_WISHLIST_KEY = 'pinbuy_guest_wishlist';
const TOKEN_KEY = 'pinbuy_auth_token';
const USER_KEY = 'pinbuy_auth_user';

// --- Guest Mode (sessionStorage: cleared when tab/page closes) ---
export function getGuestWishlist() {
  try {
    const raw = sessionStorage.getItem(GUEST_WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setGuestWishlist(items) {
  try {
    sessionStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGuestWishlist() {
  try {
    sessionStorage.removeItem(GUEST_WISHLIST_KEY);
  } catch {
    // Ignore
  }
}

// --- Auth Persistence (localStorage) ---
export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  try {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  } catch {
    // Ignore
  }
}

export function clearAuthStorage() {
  setAuthToken('');
  setStoredUser(null);
}
