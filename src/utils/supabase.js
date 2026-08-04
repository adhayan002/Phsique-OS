let inMemoryUser = null;

export function getSupabaseUrl() {
  return import.meta.env.VITE_SUPABASE_URL || '';
}

export function getSupabaseKey() {
  return (
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    ''
  );
}

export function getUserAccessToken() {
  return inMemoryUser?.access_token || null;
}

export async function supabaseFetch(table, options = {}) {
  const { method = 'GET', body, queryParams = '', customHeaders = {} } = options;
  const baseUrl = getSupabaseUrl();
  const apiKey = getSupabaseKey();

  if (!baseUrl || !apiKey) {
    console.warn(`Supabase URL/Key missing. Skipping API request to ${table}`);
    return null;
  }

  const token = getUserAccessToken();
  const headers = {
    'apikey': apiKey,
    'Authorization': `Bearer ${token || apiKey}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
    ...customHeaders,
  };

  const url = `${baseUrl}/rest/v1/${table}${queryParams ? `?${queryParams}` : ''}`;

  try {
    const fetchOptions = { method, headers };
    if (body) {
      fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
    }
    const response = await fetch(url, fetchOptions);
    if (response.status === 204) return [];
    if (!response.ok) {
      const errText = await response.text();
      console.warn(`Supabase REST ${method} error on ${table}:`, errText);
      return null;
    }
    return await response.json();
  } catch (err) {
    console.warn(`Supabase fetch network error on ${table}:`, err);
    return null;
  }
}

export function parseSupabaseOAuthResponse() {
  const hash = window.location.hash;
  if (!hash || !hash.includes('access_token')) return null;

  const params = new URLSearchParams(hash.substring(1));
  const accessToken = params.get('access_token');
  const tokenType = params.get('token_type');
  const expiresIn = params.get('expires_in');
  const refreshToken = params.get('refresh_token');

  if (!accessToken) return null;

  try {
    const base64Url = accessToken.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const decoded = JSON.parse(jsonPayload);

    const userObj = {
      id: decoded.sub,
      email: decoded.email,
      user_metadata: decoded.user_metadata || {},
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_at: Date.now() + (parseInt(expiresIn) || 3600) * 1000,
    };

    window.history.replaceState(null, '', window.location.pathname);
    setStoredUser(userObj);
    return userObj;
  } catch (e) {
    console.error('Failed to parse OAuth hash:', e);
    return null;
  }
}

export function getStoredUser() {
  const callbackUser = parseSupabaseOAuthResponse();
  if (callbackUser) return callbackUser;
  return inMemoryUser;
}

export function setStoredUser(user) {
  inMemoryUser = user || null;
}

export async function signInWithGoogle() {
  const baseUrl = getSupabaseUrl();

  if (!baseUrl) {
    alert('Please set your VITE_SUPABASE_URL environment variable.');
    return;
  }

  const redirectUrl = encodeURIComponent(window.location.origin);
  const oauthUrl = `${baseUrl}/auth/v1/authorize?provider=google&redirect_to=${redirectUrl}`;
  window.location.href = oauthUrl;
}

export function signOutUser() {
  setStoredUser(null);
}

export function onAuthStateChange(callback) {
  const currentUser = getStoredUser();
  if (currentUser) {
    callback(currentUser);
  }

  const handleHashChange = () => {
    const u = parseSupabaseOAuthResponse();
    if (u) callback(u);
  };

  window.addEventListener('hashchange', handleHashChange);
  return () => window.removeEventListener('hashchange', handleHashChange);
}

// Fallback legacy client compatibility layer
export const supabase = {
  auth: {
    getUser: async () => ({ data: { user: getStoredUser() }, error: null }),
    signOut: async () => {
      signOutUser();
      return { error: null };
    },
  },
  from: (table) => ({
    select: () => ({
      eq: () => ({
        single: async () => ({ data: null, error: null }),
        data: [],
      }),
    }),
    upsert: async (data) => {
      await supabaseFetch(table, {
        method: 'POST',
        body: data,
        queryParams: 'on_conflict=id',
        customHeaders: { 'Prefer': 'return=representation, resolution=merge-duplicates' },
      });
      return { data: null, error: null };
    },
  }),
};
