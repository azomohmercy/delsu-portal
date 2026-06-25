// app.js — app init, routing, event listeners

const App = {
  currentTab: 'dashboard',
  editingId: null,

  init() {
    CRUD.seedDemoData();
    this.applyTheme();
    this.bindNav();
    this.bindAddForm();
    this.bindEditForm();
    this.bindSearch();
    this.bindModals();
    this.bindDarkMode();
    this.navigate('dashboard');
    registerServiceWorker();
    initInstallPrompt();
  },

  // ── Theme ──────────────────────────────────────────────
  applyTheme() {
    document.documentElement.setAttribute('data-theme', Storage.getTheme());
  },

  bindDarkMode() {
    const toggle = document.getElementById('theme-toggle');
    toggle.addEventListener('click', () => {
      const current = Storage.getTheme();
      const next = current === 'dark' ? 'light' : 'dark';
      Storage.saveTheme(next);
      document.documentElement.setAttribute('data-theme', next);
      toggle.textContent = next === 'dark' ? '☀️' : '🌙';
    });
    toggle.textContent = Storage.getTheme() === 'dark' ? '☀️' : '🌙';
  },

  // ── Navigation ─────────────────────────────────────────
  bindNav() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const tab = item.dataset.tab;
        this.navigate(tab);
      });
    });
  },

  navigate(tab) {
    this.currentTab = tab;
    document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const section = document.getElementById(`tab-${tab}`);
    const navItem = document.querySelector(`.nav-item[data-tab="${tab}"]`);
    if (section) section.classList.add('active');
    if (navItem) navItem.classList.add('active');

    if (tab === 'dashboard') UI.renderDashboard();
    if (tab === 'students') UI.renderStudentCards(CRUD.readAll());
    if (tab === 'add') {
      this.editingId = null;
      UI.resetAddForm();
      document.getElementById('form-title').textContent = 'Register New Student';
      document.getElementById('form-submit-btn').textContent = '💾 Save Student';
      document.getElementById('form-student-id-display').textContent = '';
    }
    if (tab === 'search') {
      UI.renderStudentCards(CRUD.readAll());
      document.getElementById('search-input').value = '';
    }
  },

  // ── Add Student Form ───────────────────────────────────
  bindAddForm() {
    document.getElementById('f-photo').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        UI.showToast('Photo must be under 2MB', 'error');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = ev => {
        const preview = document.getElementById('photo-preview');
        preview.src = ev.target.result;
        preview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('student-form').addEventListener('submit', e => {
      e.preventDefault();
      const photoPreview = document.getElementById('photo-preview');
      const formData = this.collectFormData('f-', photoPreview);
      if (!this.validateFormData(formData)) return;
      CRUD.create(formData);
      UI.showToast(`${formData.fullName} registered successfully ✓`, 'success');
      UI.resetAddForm();
      this.navigate('students');
    });
  },

  // ── Edit Student Form (inside modal) ──────────────────
  bindEditForm() {
    document.getElementById('ef-photo').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const preview = document.getElementById('ef-photo-preview');
        preview.src = ev.target.result;
        preview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('edit-form').addEventListener('submit', e => {
      e.preventDefault();
      if (!this.editingId) return;
      const photoPreview = document.getElementById('ef-photo-preview');
      const formData = this.collectFormData('ef-', photoPreview);
      if (!this.validateFormData(formData)) return;
      CRUD.update(this.editingId, formData);
      UI.showToast(`${formData.fullName}'s profile updated ✓`, 'success');
      this.editingId = null;
      this.closeAllModals();
      this.navigate('students');
    });
  },

  collectFormData(prefix, photoPreview) {
    const get = id => document.getElementById(id)?.value.trim();
    return {
      fullName:       get(`${prefix}fullName`),
      department:     get(`${prefix}department`),
      faculty:        get(`${prefix}faculty`),
      level:          get(`${prefix}level`),
      gender:         get(`${prefix}gender`),
      dob:            get(`${prefix}dob`),
      email:          get(`${prefix}email`),
      phone:          get(`${prefix}phone`),
      address:        get(`${prefix}address`),
      gpa:            get(`${prefix}gpa`),
      enrollmentDate: get(`${prefix}enrollmentDate`),
      status:         get(`${prefix}status`),
      photo: photoPreview && photoPreview.style.display !== 'none' ? photoPreview.src : '',
    };
  },

  validateFormData(data) {
    if (!data.fullName)   { UI.showToast('Full name is required', 'error'); return false; }
    if (!data.department) { UI.showToast('Department is required', 'error'); return false; }
    if (!data.faculty)    { UI.showToast('Faculty is required', 'error'); return false; }
    if (!data.level)      { UI.showToast('Level is required', 'error'); return false; }
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      UI.showToast('Enter a valid email address', 'error'); return false;
    }
    if (data.gpa && (parseFloat(data.gpa) < 0 || parseFloat(data.gpa) > 5)) {
      UI.showToast('GPA must be between 0.0 and 5.0', 'error'); return false;
    }
    return true;
  },

  // ── Student Actions ────────────────────────────────────
  viewStudent(id) {
    const student = CRUD.readById(id);
    if (student) UI.renderViewModal(student);
  },

  openEditModal(id) {
    const student = CRUD.readById(id);
    if (!student) return;
    this.editingId = id;
    UI.populateEditForm(student);
    document.getElementById('edit-modal').classList.add('open');
  },

  confirmDelete(id) {
    const student = CRUD.readById(id);
    if (student) UI.showConfirmModal(id, student.fullName);
  },

  // ── Modals ─────────────────────────────────────────────
  bindModals() {
    document.querySelectorAll('.modal-close, .modal-overlay').forEach(el => {
      el.addEventListener('click', () => this.closeAllModals());
    });

    document.getElementById('confirm-delete-btn').addEventListener('click', e => {
      const id = e.target.dataset.id;
      const student = CRUD.readById(id);
      if (CRUD.delete(id)) {
        UI.showToast(`${student?.fullName || 'Student'} removed`, 'info');
        this.closeAllModals();
        UI.renderStudentCards(CRUD.readAll());
        UI.renderDashboard();
      }
    });

    document.getElementById('confirm-cancel-btn').addEventListener('click', () => this.closeAllModals());
  },

  closeAllModals() {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
  },

  // ── Search ─────────────────────────────────────────────
  bindSearch() {
    let debounceTimer;
    document.getElementById('search-input').addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => this.runSearch(), 300);
    });
    ['filter-faculty', 'filter-level', 'filter-status'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => this.runSearch());
    });
    document.getElementById('clear-filters').addEventListener('click', () => {
      document.getElementById('search-input').value = '';
      document.getElementById('filter-faculty').value = '';
      document.getElementById('filter-level').value = '';
      document.getElementById('filter-status').value = '';
      UI.renderStudentCards(CRUD.readAll());
    });
  },

  runSearch() {
    const query = document.getElementById('search-input').value;
    const filters = {
      faculty: document.getElementById('filter-faculty').value,
      level:   document.getElementById('filter-level').value,
      status:  document.getElementById('filter-status').value,
    };
    UI.renderStudentCards(CRUD.search(query, filters));
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
