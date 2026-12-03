const TOKEN_KEY = 'phase_platform_jwt';
const GUEST_PROGRESS_KEY = 'phase_platform_guest_progress';

export class ApiClient {
  static getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  static setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }

  static async request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    const token = this.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  static register(username, email, password) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password })
    });
  }

  static login(email, password) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  static getMe() {
    return this.request('/api/auth/me');
  }

  static loadProgress() {
    return this.request('/api/progress');
  }

  static saveProgress(payload) {
    return this.request('/api/progress/save', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  static getGuestProgress() {
    try {
      const raw = localStorage.getItem(GUEST_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : { unlockedLevel: 1, completedPhases: [], totalScore: 0 };
    } catch {
      return { unlockedLevel: 1, completedPhases: [], totalScore: 0 };
    }
  }

  static saveGuestProgress(phaseNumber, score) {
    const current = this.getGuestProgress();
    if (!current.completedPhases.includes(phaseNumber)) {
      current.completedPhases.push(phaseNumber);
      current.totalScore += score;
    }
    current.unlockedLevel = Math.max(current.unlockedLevel, Math.min(5, Math.floor(phaseNumber / 3) + 1));
    localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(current));
    return current;
  }
}

