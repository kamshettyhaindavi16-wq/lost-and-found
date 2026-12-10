// security.js — Input Sanitization, File Validation, RBAC, Session & Claim Security

const Security = {
  SESSION_TTL_MS: 2 * 60 * 60 * 1000, // 2 hours
  MAX_FILE_BYTES: 5 * 1024 * 1024,    // 5 MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],

  escapeHTML(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  sanitizeText(str, maxLen = 500) {
    if (typeof str !== 'string') return '';
    return this.escapeHTML(str.trim().slice(0, maxLen));
  },

  validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim());
  },

  validateImageFile(file) {
    if (!file) return { valid: true };
    if (!this.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return { valid: false, error: 'Unsupported file type. Allowed: JPEG, PNG, WebP, GIF.' };
    }
    if (file.size > this.MAX_FILE_BYTES) {
      return { valid: false, error: 'File too large. Maximum allowed size is 5 MB.' };
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
    return { valid: true, safeName };
  },

  createSession(user) {
    const session = {
      user,
      expiresAt: Date.now() + this.SESSION_TTL_MS
    };
    localStorage.setItem('lfd_session', JSON.stringify(session));
    return session;
  },

  getSession() {
    const raw = localStorage.getItem('lfd_session');
    if (!raw) return null;
    try {
      const session = JSON.parse(raw);
      if (!session.expiresAt || Date.now() > session.expiresAt) {
        localStorage.removeItem('lfd_session');
        return null;
      }
      return session.user;
    } catch {
      localStorage.removeItem('lfd_session');
      return null;
    }
  },

  clearSession() {
    localStorage.removeItem('lfd_session');
    localStorage.removeItem('lfd_current_user');
  },

  hasRole(user, allowedRoles) {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  },

  checkRepeatedClaim(db, matchId, userId) {
    const attempts = db.verification_responses.filter(
      r => r.matchId === matchId && r.userId === userId && !r.passed
    );
    return attempts.length >= 2;
  }
};
