import { DEFAULT_USER_PROFILE } from '../data/mockSeedData';
// Future backend integration:
// import api from './api';

const STORAGE_KEYS = {
  USERS: 'finsight_users',
  SESSION: 'finsight_session',
  TOKEN: 'finsight_token',
};

function readUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const authService = {
  getCurrentSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      if (!raw || !token) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  async login({ email, password, rememberMe = true }) {
    await delay(400);
    // Future MERN endpoint: const { data } = await api.post('/auth/login', { email, password });

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new Error('Please enter both your email address and password.');
    }

    const registeredUsers = readUsers();
    const matchedUser = registeredUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (matchedUser) {
      if (matchedUser.passwordHash !== btoa(password)) {
        throw new Error('Incorrect password. Please try again or reset your password.');
      }
      const { passwordHash: _ignored, ...safeUser } = matchedUser;
      const token = `mock_jwt_${Date.now()}_${safeUser.id}`;
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      if (rememberMe) {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safeUser));
      } else {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safeUser));
      }
      return { user: safeUser, token };
    }

    // Allow smooth demo sign-in with the sample profile email or any valid newly created demo session
    if (normalizedEmail === DEFAULT_USER_PROFILE.email.toLowerCase()) {
      const token = `mock_jwt_demo_${Date.now()}`;
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(DEFAULT_USER_PROFILE));
      return { user: DEFAULT_USER_PROFILE, token };
    }

    throw new Error('No account found with that email address. Create a free account or use Demo Sign-In.');
  },

  async loginAsDemo() {
    await delay(300);
    const existing = this.getCurrentSession();
    const profile = existing || DEFAULT_USER_PROFILE;
    const token = `mock_jwt_demo_${Date.now()}`;
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(profile));
    return { user: profile, token };
  },

  async register({ fullName, email, password }) {
    await delay(450);
    // Future MERN endpoint: const { data } = await api.post('/auth/register', { fullName, email, password });

    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();
    if (
      users.some((u) => u.email.toLowerCase() === normalizedEmail) ||
      normalizedEmail === DEFAULT_USER_PROFILE.email.toLowerCase()
    ) {
      throw new Error('An account with this email already exists.');
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      role: 'Member',
      phone: '',
      city: 'Islamabad, Pakistan',
      avatarUrl: DEFAULT_USER_PROFILE.avatarUrl,
      currency: 'PKR',
      theme: 'light',
      notifications: {
        budgetAlerts: true,
        goalMilestones: true,
        monthlyDigest: true,
        unusualSpending: true,
      },
      passwordHash: btoa(password),
    };

    saveUsers([...users, newUser]);

    const { passwordHash: _ignored, ...safeUser } = newUser;
    const token = `mock_jwt_${Date.now()}_${safeUser.id}`;
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safeUser));
    return { user: safeUser, token };
  },

  async requestPasswordReset(email) {
    await delay(400);
    // Future MERN endpoint: await api.post('/auth/forgot-password', { email });
    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    return {
      success: true,
      message: `If an account exists for ${email.trim()}, password reset instructions have been sent.`,
    };
  },

  async updateProfile(updates) {
    await delay(250);
    // Future MERN endpoint: const { data } = await api.put('/auth/profile', updates);
    const current = this.getCurrentSession() || DEFAULT_USER_PROFILE;
    const updated = { ...current, ...updates };
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(updated));

    const users = readUsers();
    const idx = users.findIndex((u) => u.id === updated.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates };
      saveUsers(users);
    }
    return updated;
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },
};
