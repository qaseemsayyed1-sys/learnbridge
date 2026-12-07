const Auth = {
  async login(email, password) {
    const data = await API.post('/auth/login', { email, password });
    API.setToken(data.token);
    API.setUser(data.user);
    return data.user;
  },

  async register(name, email, password) {
    const data = await API.post('/auth/register', { name, email, password });
    API.setToken(data.token);
    API.setUser(data.user);
    return data.user;
  },

  logout() {
    API.clearAuth();
    window.location.href = 'login.html';
  },

  requireAuth(requiredRole = null) {
    const token = API.getToken();
    const user = API.getUser();

    if (!token || !user) {
      window.location.href = 'login.html';
      return null;
    }

    if (requiredRole && user.role !== requiredRole) {
      if (user.role === 'admin') {
        window.location.href = 'admin.html';
      } else {
        window.location.href = 'dashboard.html';
      }
      return null;
    }

    return user;
  },

  redirectIfLoggedIn() {
    const token = API.getToken();
    const user = API.getUser();
    if (token && user) {
      if (user.role === 'admin') {
        window.location.href = 'admin.html';
      } else {
        window.location.href = 'dashboard.html';
      }
    }
  }
};

window.Auth = Auth;