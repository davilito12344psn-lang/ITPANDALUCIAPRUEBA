// ========== SISTEMA DE CUENTAS (localStorage) ==========
const Auth = {
  getUsers() {
    return JSON.parse(localStorage.getItem('itp_users') || '[]');
  },
  saveUsers(users) {
    localStorage.setItem('itp_users', JSON.stringify(users));
  },
  getCurrent() {
    return JSON.parse(localStorage.getItem('itp_current') || 'null');
  },
  setCurrent(user) {
    if (user) localStorage.setItem('itp_current', JSON.stringify(user));
    else localStorage.removeItem('itp_current');
  },
  register(email, password, nombre) {
    const users = this.getUsers();
    if (users.find(u => u.email === email)) {
      return { ok: false, msg: 'Ese email ya está registrado' };
    }
    const user = { email, password, nombre, premium: false, fecha: new Date().toISOString() };
    users.push(user);
    this.saveUsers(users);
    this.setCurrent({ email, nombre, premium: false });
    return { ok: true, msg: 'Cuenta creada. Pendiente de aprobación premium.' };
  },
  login(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { ok: false, msg: 'Email o contraseña incorrectos' };
    this.setCurrent({ email: user.email, nombre: user.nombre, premium: user.premium });
    return { ok: true, msg: 'Sesión iniciada' };
  },
  logout() {
    this.setCurrent(null);
  },
  // Solo para demo: aprobar premium (en producción lo haría el admin)
  aprobarPremium(email) {
    const users = this.getUsers();
    const u = users.find(x => x.email === email);
    if (u) {
      u.premium = true;
      this.saveUsers(users);
      const cur = this.getCurrent();
      if (cur && cur.email === email) {
        cur.premium = true;
        this.setCurrent(cur);
      }
    }
  }
};

// ========== NAV MÓVIL ==========
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.querySelector('.nav-menu-btn');
  const links = document.querySelector('.nav-links');
  if (btn && links) {
    btn.addEventListener('click', () => links.classList.toggle('open'));
  }

  // Resaltar página actual
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
});
