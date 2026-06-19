'use strict';

document.documentElement.classList.add('js-ready');

const Session = {
  init() {
    this.updateUI();
    this.bindEvents();
  },
  isLoggedIn() {
    return localStorage.getItem('bg-current-user-email') !== null;
  },
  getCurrentUser() {
    const email = localStorage.getItem('bg-current-user-email');
    if (!email) return null;
    const users = JSON.parse(localStorage.getItem('bg-users') || '[]');
    return users.find(u => u.email === email);
  },
  register(userData) {
    const users = JSON.parse(localStorage.getItem('bg-users') || '[]');
    if (users.find(u => u.email === userData.email)) {
      alert('Пользователь с таким email уже существует!');
      return false;
    }
    users.push(userData);
    localStorage.setItem('bg-users', JSON.stringify(users));
    window.location.href = 'login.html';
    return true;
  },
  login(email, password) {
    const users = JSON.parse(localStorage.getItem('bg-users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      localStorage.setItem('bg-current-user-email', email);
      localStorage.setItem('bg-logged-in', 'true');
      this.updateUI();
      window.location.href = 'profile.html';
      return true;
    } else {
      const errorEl = document.getElementById('login-error');
      if (errorEl) {
        errorEl.textContent = 'Неверный email или пароль!';
        errorEl.style.display = 'block';
      } else {
        alert('Неверный email или пароль!');
      }
      return false;
    }
  },
  logout() {
    localStorage.removeItem('bg-current-user-email');
    localStorage.removeItem('bg-logged-in');
    this.updateUI();
    window.location.href = 'index.html';
  },
  updateUI() {
    const loggedIn = this.isLoggedIn();
    document.querySelectorAll('[data-auth="guest-only"]').forEach(el => el.style.display = loggedIn ? 'none' : '');
    document.querySelectorAll('[data-auth="user"]').forEach(el => el.style.display = loggedIn ? '' : 'none');
    document.querySelectorAll('[data-auth="logout"], #profile-logout-btn, #profile-logout-btn-mobile').forEach(el => el.style.display = loggedIn ? '' : 'none');
  },
  bindEvents() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', e => {
        e.preventDefault();
        const email = loginForm.querySelector('[name="email"]').value.trim();
        const password = loginForm.querySelector('[name="password"]').value;
        this.login(email, password);
      });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      this.initRegisterValidation(registerForm);

      registerForm.addEventListener('submit', e => {
        e.preventDefault();
        
        const pwd = registerForm.querySelector('#reg-password');
        const repeatPwd = registerForm.querySelector('#reg-repeat-pwd');
        const agree = registerForm.querySelector('#reg-agree');

        if (pwd.value.length < 8 || repeatPwd.value !== pwd.value || !agree.checked) {
          return;
        }

        const userData = {
          firstName: registerForm.querySelector('[name="first_name"]').value.trim(),
          lastName: registerForm.querySelector('[name="last_name"]').value.trim(),
          email: registerForm.querySelector('[name="email"]').value.trim(),
          phone: registerForm.querySelector('[name="phone"]').value.trim(),
          birthDate: registerForm.querySelector('[name="birth_date"]').value,
          password: pwd.value
        };
        this.register(userData);
      });
    }

    const handleLogout = (e) => { e.preventDefault(); this.logout(); };
    document.querySelectorAll('[data-auth="logout"], #profile-logout-btn, #profile-logout-btn-mobile').forEach(btn => {
      btn.addEventListener('click', handleLogout);
    });
  },
  
  initRegisterValidation(form) {
    const pwd = form.querySelector('#reg-password');
    const repeatPwd = form.querySelector('#reg-repeat-pwd');
    const agree = form.querySelector('#reg-agree');
    const submitBtn = form.querySelector('#reg-submit-btn');
    const pwdHint = form.querySelector('#pwd-hint');
    const pwdOk = form.querySelector('#pwd-ok');
    const repeatHint = form.querySelector('#repeat-hint');

    if (!pwd || !submitBtn) return;

    const validate = () => {
      const pwdValid = pwd.value.length >= 8;
      const repeatValid = repeatPwd ? (repeatPwd.value === pwd.value && repeatPwd.value.length > 0) : true;
      const agreeChecked = agree ? agree.checked : true;

      if (pwdHint && pwdOk) {
        if (pwd.value.length > 0 && !pwdValid) {
          pwdHint.style.display = 'block';
          pwdOk.style.display = 'none';
          pwd.classList.add('form-group__input--error');
          pwd.classList.remove('form-group__input--success');
        } else if (pwdValid) {
          pwdHint.style.display = 'none';
          pwdOk.style.display = 'block';
          pwd.classList.remove('form-group__input--error');
          pwd.classList.add('form-group__input--success');
        } else {
          pwdHint.style.display = 'none';
          pwdOk.style.display = 'none';
          pwd.classList.remove('form-group__input--error', 'form-group__input--success');
        }
      }

      if (repeatHint && repeatPwd) {
        if (repeatPwd.value.length > 0 && !repeatValid) {
          repeatHint.style.display = 'block';
          repeatPwd.classList.add('form-group__input--error');
          repeatPwd.classList.remove('form-group__input--success');
        } else if (repeatValid) {
          repeatHint.style.display = 'none';
          repeatPwd.classList.remove('form-group__input--error');
          repeatPwd.classList.add('form-group__input--success');
        } else {
          repeatHint.style.display = 'none';
          repeatPwd.classList.remove('form-group__input--error', 'form-group__input--success');
        }
      }

      submitBtn.disabled = !(pwdValid && repeatValid && agreeChecked);
      submitBtn.style.opacity = submitBtn.disabled ? '0.5' : '1';
      submitBtn.style.cursor = submitBtn.disabled ? 'not-allowed' : 'pointer';
    };

    pwd.addEventListener('input', validate);
    if (repeatPwd) repeatPwd.addEventListener('input', validate);
    if (agree) agree.addEventListener('change', validate);
    
    validate();
  }
};

const ThemeManager = {
  themes: ['theme--dark', 'theme--light', 'theme--black', 'theme--white'],
  init() {
    const saved = localStorage.getItem('bg-theme');
    if (saved) this.apply(saved);
    document.querySelectorAll('[data-theme]').forEach(btn => {
      btn.addEventListener('click', e => {
        this.apply(e.target.dataset.theme);
        localStorage.setItem('bg-theme', e.target.dataset.theme);
      });
    });
  },
  apply(theme) {
    document.body.classList.remove(...this.themes);
    document.body.classList.add(theme);
    document.querySelectorAll('.profile__theme-btn').forEach(btn => {
      btn.classList.toggle('profile__theme-btn--active', btn.dataset.theme === theme);
    });
  }
};

const ProfileLoader = {
  init() {
    const nameElement = document.getElementById('profile-fullname') || document.querySelector('.profile__info h2');
    const infoElement = document.querySelector('.profile__info p');
    const avatarElement = document.getElementById('profile-avatar') || document.querySelector('.profile__avatar');
    const emailElement = document.getElementById('profile-email');
    const phoneElement = document.getElementById('profile-phone');
    const birthElement = document.getElementById('profile-birth');

    if (!nameElement) return;

    const user = Session.getCurrentUser();

    if (user) {
      const fullName = `${user.lastName} ${user.firstName}`.trim();
      nameElement.textContent = fullName || 'Пациент';
      if (infoElement) infoElement.textContent = 'Ваш медицинский профиль активен. Настройки и история доступны.';
      if (avatarElement) avatarElement.textContent = user.firstName.charAt(0).toUpperCase();
      if (emailElement) emailElement.textContent = user.email || '—';
      if (phoneElement) phoneElement.textContent = user.phone || '—';
      if (birthElement) birthElement.textContent = user.birthDate || '—';
    } else {
      nameElement.textContent = 'Гость';
      if (infoElement) infoElement.textContent = 'Войдите в аккаунт, чтобы видеть свои данные.';
      if (avatarElement) avatarElement.textContent = '👤';
      if (emailElement) emailElement.textContent = '—';
      if (phoneElement) phoneElement.textContent = '—';
      if (birthElement) birthElement.textContent = '—';
    }
  }
};

class Slider {
  constructor(el) {
    this.el = el;
    if (!el) return;
    this.track = el.querySelector('.slider__track');
    this.dots = [...el.querySelectorAll('.slider__dot')];
    this.slides = [...el.querySelectorAll('.slider__slide')];
    this.current = 0;
    this.total = this.slides.length;
    this.auto = null;
    this.startX = 0;
    this.init();
  }
  init() {
    this.el.querySelector('.slider__arrow--prev')?.addEventListener('click', () => this.prev());
    this.el.querySelector('.slider__arrow--next')?.addEventListener('click', () => this.next());
    this.dots.forEach((d, i) => d.addEventListener('click', () => this.goTo(i)));
    this.el.addEventListener('mouseenter', () => clearInterval(this.auto));
    this.el.addEventListener('mouseleave', () => this.startAuto());
    this.startAuto();
  }
  goTo(i) {
    this.current = (i + this.total) % this.total;
    this.track.style.transform = `translateX(-${this.current * 100}%)`;
    this.dots.forEach((d, idx) => d.classList.toggle('slider__dot--active', idx === this.current));
  }
  next() { this.goTo(this.current + 1); }
  prev() { this.goTo(this.current - 1); }
  startAuto() { this.auto = setInterval(() => this.next(), 5000); }
}

const BurgerMenu = {
  init() {
    const b = document.querySelector('.header__burger'),
      n = document.querySelector('.mobile-nav'),
      o = document.querySelector('.mobile-nav__overlay');
    if (!b || !n) return;
    const t = () => {
      const op = n.classList.toggle('mobile-nav--active');
      b.classList.toggle('header__burger--active', op);
      o.classList.toggle('mobile-nav__overlay--active', op);
      document.body.style.overflow = op ? 'hidden' : '';
    };
    b.addEventListener('click', t);
    o.addEventListener('click', t);
    n.querySelectorAll('.mobile-nav__link').forEach(l => l.addEventListener('click', () => n.classList.contains('mobile-nav--active') && t()));
  }
};

const ScrollReveal = {
  init() {
    const observer = new IntersectionObserver(entries => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('reveal--visible'), i * 80);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
};

const SearchHandler = {
  genres: ['Терапевт', 'Кардиолог', 'Хирург', 'Невролог', 'Офтальмолог', 'Стоматолог', 'УЗИ', 'МРТ', 'Анализы', 'Педиатр'],
  init() {
    const input = document.querySelector('.search__input');
    const box = document.querySelector('.search__suggestions');
    const btn = document.querySelector('.search__button');
    if (!input) return;
    input.addEventListener('input', () => {
      const v = input.value.toLowerCase().trim();
      if (!v) { box.classList.remove('search__suggestions--active'); return; }
      const matches = this.genres.filter(g => g.toLowerCase().includes(v));
      if (matches.length) {
        box.innerHTML = matches.map(x => `<div class="search__suggestion-item" data-g="${x}">${x}</div>`).join('');
        box.classList.add('search__suggestions--active');
        box.querySelectorAll('.search__suggestion-item').forEach(item => {
          item.addEventListener('click', () => location.href = `catalog.html?genre=${encodeURIComponent(item.dataset.g)}`);
        });
      } else {
        box.classList.remove('search__suggestions--active');
      }
    });
    document.addEventListener('click', e => !e.target.closest('.search') && box?.classList.remove('search__suggestions--active'));
    const search = () => {
      const q = input.value.trim();
      if (q) {
        const mg = this.genres.find(g => g.toLowerCase() === q.toLowerCase());
        location.href = `catalog.html?${mg ? 'genre' : 'search'}=${encodeURIComponent(mg || q)}`;
      }
    };
    btn?.addEventListener('click', search);
    input.addEventListener('keydown', e => e.key === 'Enter' && search());
  }
};

const CatalogManager = {
  init() {
    this.grid = document.querySelector('.games-grid');
    if (!this.grid) return;
    document.querySelector('.catalog__filters .btn--primary')?.addEventListener('click', () => this.filter());
    document.querySelector('.catalog__sort-select')?.addEventListener('change', e => this.sort(e.target.value));
    const toggleBtn = document.querySelector('.catalog__filter-toggle');
    const panel = document.querySelector('.catalog__filters');
    const overlay = document.querySelector('.catalog__filters-overlay');
    if (toggleBtn && panel) {
      toggleBtn.addEventListener('click', () => this.toggle(true));
      overlay?.addEventListener('click', () => this.toggle(false));
      panel.querySelector('.btn--primary')?.addEventListener('click', () => this.toggle(false));
    }
    this.applyUrl();
  },
  toggle(open) {
    const p = document.querySelector('.catalog__filters');
    const ov = document.querySelector('.catalog__filters-overlay');
    p.classList.toggle('catalog__filters--active', open);
    ov?.classList.toggle('catalog__filters-overlay--active', open);
    document.body.style.overflow = open ? 'hidden' : '';
  },
  applyUrl() {
    const params = new URLSearchParams(window.location.search);
    const genre = params.get('genre');
    const search = params.get('search');
    if (genre) {
      document.querySelectorAll('.catalog__filter-checkbox input').forEach(cb => cb.checked = cb.value === genre);
      this.filter();
    } else if (search) {
      this.filter(search);
    } else {
      this.filter();
    }
  },
  filter(query = '') {
    const checkedGenres = [...document.querySelectorAll('.catalog__filter-checkbox input:checked')].map(x => x.value);
    const country = document.querySelector('.catalog__filter-select')?.value || '';
    const minPrice = parseFloat(document.getElementById('filter-price-min')?.value) || 0;
    const maxPrice = parseFloat(document.getElementById('filter-price-max')?.value) || Infinity;
    const cards = [...this.grid.children];
    const q = query.toLowerCase();
    let count = 0;
    cards.forEach(card => {
      const g = card.dataset.genre;
      const c = card.dataset.country;
      const p = parseFloat(card.dataset.price);
      const title = card.dataset.title.toLowerCase();
      const matchesGenre = checkedGenres.length === 0 || checkedGenres.includes(g);
      const matchesCountry = !country || c === country;
      const matchesPrice = p >= minPrice && p <= maxPrice;
      const matchesQuery = !q || title.includes(q) || g.toLowerCase().includes(q);
      const isVisible = matchesGenre && matchesCountry && matchesPrice && matchesQuery;
      card.style.display = isVisible ? 'flex' : 'none';
      if (isVisible) count++;
    });
    const counter = document.querySelector('.catalog__count');
    if (counter) counter.textContent = `Найдено: ${count} услуг`;
  },
  sort(type) {
    const visible = [...this.grid.querySelectorAll('.game-card')].filter(x => x.style.display !== 'none');
    visible.sort((a, b) => {
      const pa = parseFloat(a.dataset.price);
      const pb = parseFloat(b.dataset.price);
      const ta = a.dataset.title || '';
      const tb = b.dataset.title || '';
      switch(type) {
        case 'price-up': return pa - pb;
        case 'price-down': return pb - pa;
        case 'name': return ta.localeCompare(tb, 'ru');
        default: return 0;
      }
    });
    visible.forEach(x => this.grid.appendChild(x));
  }
};

const PhoneMask = {
  init() {
    document.querySelectorAll('[data-phone-mask]').forEach(input => {
      input.addEventListener('input', e => {
        let v = e.target.value.replace(/\D/g, '');
        if (!v) { e.target.value = ''; return; }
        if (v[0] === '8') v = '7' + v.slice(1);
        if (v[0] !== '7') v = '7' + v;
        let f = '+7';
        if (v.length > 1) f += '(' + v.slice(1, 4);
        if (v.length > 4) f += ') ' + v.slice(4, 7);
        if (v.length > 7) f += '-' + v.slice(7, 9);
        if (v.length > 9) f += '-' + v.slice(9, 11);
        e.target.value = f;
      });
    });
  }
};

const TableSorter = {
  init() {
    document.querySelectorAll('[data-sortable]').forEach(table => {
      table.querySelectorAll('th[data-sort]').forEach(th => {
        th.addEventListener('click', () => {
          const tbody = table.querySelector('tbody');
          const rows = [...tbody.querySelectorAll('tr')];
          const type = th.dataset.sort;
          const isAsc = th.dataset.order === 'asc';
          const idx = [...th.parentElement.children].indexOf(th);
          rows.sort((a, b) => {
            const av = a.children[idx].textContent.trim();
            const bv = b.children[idx].textContent.trim();
            const cmp = type === 'number'
              ? parseFloat(av.replace(/[^0-9.-]/g, '')) - parseFloat(bv.replace(/[^0-9.-]/g, ''))
              : av.localeCompare(bv, 'ru');
            return isAsc ? cmp : -cmp;
          });
          rows.forEach(r => tbody.appendChild(r));
          th.dataset.order = isAsc ? 'desc' : 'asc';
        });
      });
    });
  }
};

const FormValidator = {
  rules: {
    email: { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Введите корректный e-mail' },
    password: { min: 8, msg: 'Минимум 8 символов' },
    last_name: { min: 2, msg: 'Минимум 2 символа' },
    first_name: { min: 2, msg: 'Минимум 2 символа' },
    phone: { pattern: /^\+7\(\d{3}\) \d{3}-\d{2}-\d{2}$/, msg: 'Введите корректный номер' },
    game_title: { min: 3, msg: 'Минимум 3 символа' },
    game_developer: { min: 2, msg: 'Минимум 2 символа' }
  },
  validate(input, rule) {
    const v = input.value.trim();
    const err = input.parentElement.querySelector('.form-group__error');
    let valid = true;
    if (rule.pattern && !rule.pattern.test(v)) valid = false;
    if (rule.min && v.length < rule.min) valid = false;
    if (input.hasAttribute('required') && !v) valid = false;
    input.classList.toggle('form-group__input--error', !valid);
    input.classList.toggle('form-group__input--success', valid && v);
    if (err) {
      err.textContent = rule.msg;
      err.classList.toggle('form-group__error--visible', !valid && v);
    }
    return valid;
  },
  initForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('submit', e => {
      let valid = true;
      form.querySelectorAll('.form-group__input[required]').forEach(input => {
        if (this.rules[input.name]) valid = this.validate(input, this.rules[input.name]) && valid;
      });
      const p1 = form.querySelector('[name="password"]');
      const p2 = form.querySelector('[name="repeat_password"]');
      if (p1 && p2 && p1.value !== p2.value) {
        p2.classList.add('form-group__input--error');
        valid = false;
      }
      const agree = form.querySelector('[name="agree"]');
      if (agree && !agree.checked) {
        alert('Необходимо принять политику конфиденциальности');
        valid = false;
      }
      if (!valid) e.preventDefault();
    });
    form.querySelectorAll('.form-group__input[required]').forEach(input => {
      input.addEventListener('blur', () => {
        if (this.rules[input.name]) this.validate(input, this.rules[input.name]);
      });
    });
  }
};

const AdminAuth = {
  init() {
    this.form = document.getElementById('admin-auth-form');
    if (!this.form) return;
    this.loginSec = document.getElementById('admin-login-section');
    this.panelSec = document.getElementById('admin-panel-section');
    this.error = document.getElementById('admin-error');
    this.logoutBtn = document.getElementById('admin-logout-btn');

    if (localStorage.getItem('admin-auth') === 'true') this.show();

    this.form.addEventListener('submit', ev => {
      ev.preventDefault();
      const l = document.getElementById('admin-login').value;
      const p = document.getElementById('admin-pass').value;
      if (l === 'help' && p === 'helpme') {
        localStorage.setItem('admin-auth', 'true');
        this.show();
      } else {
        this.error.style.display = 'block';
        document.getElementById('admin-pass').classList.add('form-group__input--error');
        setTimeout(() => this.error.style.display = 'none', 3000);
      }
    });

    this.logoutBtn?.addEventListener('click', () => {
      localStorage.removeItem('admin-auth');
      this.panelSec.classList.remove('admin-panel--active');
      this.loginSec.classList.remove('admin-login--hidden');
      this.logoutBtn.style.display = 'none';
      this.form.reset();
      document.getElementById('admin-pass').classList.remove('form-group__input--error');
      this.error.style.display = 'none';
    });
  },
  show() {
    this.loginSec.classList.add('admin-login--hidden');
    this.panelSec.classList.add('admin-panel--active');
    this.logoutBtn.style.display = 'inline-flex';
  }
};

const PasswordModal = {
  init() {
    const form = document.getElementById('password-form');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const newPwd = form.querySelector('input[name="new_pwd"]').value;
      const repeat = form.querySelector('input[name="repeat_new_pwd"]').value;
      if (newPwd.length < 8) { alert('Минимум 8 символов'); return; }
      if (newPwd !== repeat) { alert('Пароли не совпадают'); return; }
      alert('Пароль успешно изменён!');
      document.getElementById('password-modal').classList.remove('modal--active');
      form.reset();
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Session.init();
  ThemeManager.init();
  ProfileLoader.init();
  BurgerMenu.init();
  ScrollReveal.init();
  SearchHandler.init();
  CatalogManager.init();
  PhoneMask.init();
  TableSorter.init();
  FormValidator.initForm('login-form');
  FormValidator.initForm('admin-form');
  AdminAuth.init();
  PasswordModal.init();
  document.querySelectorAll('.slider').forEach(el => new Slider(el));
});