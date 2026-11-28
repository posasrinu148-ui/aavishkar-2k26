/**
 * Centralized API Service for Artisan Platform
 * Communicates with backend on http://localhost:5000 (proxied via /api in Vite)
 */

const API_BASE = import.meta.env.VITE_API_URL || '';

// Token storage keys
const TOKEN_KEY = 'artisan_jwt_token';
const ADMIN_TOKEN_KEY = 'admin_jwt_token';

export const tokenStorage = {
  getArtisanToken: () => localStorage.getItem(TOKEN_KEY),
  setArtisanToken: (t) => localStorage.setItem(TOKEN_KEY, t),
  clearArtisanToken: () => localStorage.removeItem(TOKEN_KEY),
  getAdminToken: () => localStorage.getItem(ADMIN_TOKEN_KEY),
  setAdminToken: (t) => localStorage.setItem(ADMIN_TOKEN_KEY, t),
  clearAdminToken: () => localStorage.removeItem(ADMIN_TOKEN_KEY)
};

/**
 * Generic fetch wrapper with automatic JWT headers and JSON error handling
 */
async function request(endpoint, { method = 'GET', body, headers = {}, tokenType = null } = {}) {
  const url = `${API_BASE}${endpoint}`;
  const reqHeaders = { ...headers };

  // Attach appropriate token
  let token = null;
  if (tokenType === 'admin') {
    token = tokenStorage.getAdminToken();
  } else if (tokenType === 'artisan') {
    token = tokenStorage.getArtisanToken();
  } else {
    token = tokenStorage.getArtisanToken() || tokenStorage.getAdminToken();
  }

  if (token) {
    reqHeaders['Authorization'] = `Bearer ${token}`;
  }

  let finalBody = body;
  if (body && !(body instanceof FormData) && typeof body !== 'string') {
    reqHeaders['Content-Type'] = 'application/json';
    finalBody = JSON.stringify(body);
  }

  const response = await fetch(url, {
    method,
    headers: reqHeaders,
    body: finalBody
  });

  let data;
  try {
    data = await response.json();
  } catch (err) {
    data = { success: false, message: response.statusText || 'Network response was not JSON' };
  }

  if (!response.ok) {
    const errorMsg = data.message || `Request failed with status ${response.status}`;
    const err = new Error(errorMsg);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  // --- AUTHENTICATION ---
  auth: {
    sendOtp: async (phoneNumber) => {
      return await request('/api/auth/send-otp', {
        method: 'POST',
        body: { phoneNumber }
      });
    },

    verifyOtp: async (phoneNumber, otp) => {
      const data = await request('/api/auth/verify-otp', {
        method: 'POST',
        body: { phoneNumber, otp }
      });
      if (data.token) {
        tokenStorage.setArtisanToken(data.token);
      }
      return data;
    },

    loginAdmin: async (email, password) => {
      const data = await request('/api/auth/login-admin', {
        method: 'POST',
        body: { email, password }
      });
      if (data.token) {
        tokenStorage.setAdminToken(data.token);
      }
      return data;
    },

    getMe: async (tokenType = 'artisan') => {
      return await request('/api/auth/me', { tokenType });
    },

    logoutArtisan: () => {
      tokenStorage.clearArtisanToken();
    },

    logoutAdmin: () => {
      tokenStorage.clearAdminToken();
    }
  },

  // --- ARTISAN WORKFLOWS ---
  artisan: {
    getProfile: async () => {
      return await request('/api/artisan/profile', { tokenType: 'artisan' });
    },

    updateProfile: async (profileData) => {
      return await request('/api/artisan/profile', {
        method: 'PUT',
        body: profileData,
        tokenType: 'artisan'
      });
    },

    uploadIdentity: async (formData) => {
      return await request('/api/artisan/identity', {
        method: 'POST',
        body: formData, // FormData instance with 'documentFile'
        tokenType: 'artisan'
      });
    },

    getProducts: async () => {
      return await request('/api/artisan/products', { tokenType: 'artisan' });
    },

    createProduct: async (productData) => {
      return await request('/api/artisan/products', {
        method: 'POST',
        body: productData,
        tokenType: 'artisan'
      });
    },

    getProductById: async (id) => {
      return await request(`/api/artisan/products/${id}`, { tokenType: 'artisan' });
    }
  },

  // --- COUNCIL ADMIN GOVERNANCE ---
  admin: {
    getArtisans: async (status = null) => {
      const query = status ? `?status=${encodeURIComponent(status)}` : '';
      return await request(`/api/admin/artisans${query}`, { tokenType: 'admin' });
    },

    getIdentityDocUrl: (id) => {
      return `${API_BASE}/api/admin/artisans/${id}/identity-doc`;
    },

    reviewArtisan: async (id, action, notes) => {
      return await request(`/api/admin/artisans/${id}/review`, {
        method: 'POST',
        body: { action, notes },
        tokenType: 'admin'
      });
    },

    getProducts: async (status = null) => {
      const query = status ? `?status=${encodeURIComponent(status)}` : '';
      return await request(`/api/admin/products${query}`, { tokenType: 'admin' });
    },

    reviewProduct: async (id, action, notes) => {
      return await request(`/api/admin/products/${id}/review`, {
        method: 'POST',
        body: { action, notes },
        tokenType: 'admin'
      });
    },

    issueCertificate: async (id, tagUid = null) => {
      return await request(`/api/admin/products/${id}/issue-certificate`, {
        method: 'POST',
        body: { tagUid },
        tokenType: 'admin'
      });
    },

    revokeCertificate: async (certificateCodeOrId, reason) => {
      return await request(`/api/admin/certificates/${certificateCodeOrId}/revoke`, {
        method: 'POST',
        body: { reason },
        tokenType: 'admin'
      });
    },

    reportTagDamage: async (tagUid, note) => {
      return await request(`/api/admin/tags/${tagUid}/report-damage`, {
        method: 'POST',
        body: { note },
        tokenType: 'admin'
      });
    },

    getTelemetry: async () => {
      return await request('/api/admin/scans/telemetry', { tokenType: 'admin' });
    }
  },

  // --- PUBLIC VERIFICATION ---
  verify: {
    lookupCode: async (code, channel = 'QR_CODE') => {
      const clean = encodeURIComponent(code.trim().toUpperCase());
      return await request(`/api/verify/${clean}?channel=${channel}`);
    }
  }
};
