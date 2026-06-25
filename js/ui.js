// ui.js — render cards, modals, toasts, dashboard stats

const UI = {
  // ── Toast ──────────────────────────────────────────────
  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    toast.innerHTML = `<span class="toast-icon">${icons[type] || '✓'}</span><span>${message}</span>`;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      toast.addEventListener('transitionend', () => toast.remove(), { once: true });
    }, 3000);
  },

  // ── Avatar ─────────────────────────────────────────────
  getAvatarHtml(student) {
    if (student.photo) {
      return `<img src="${student.photo}" alt="${student.fullName}" class="student-avatar-img">`;
    }
    const initials = student.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    const colors = ['#006400','#1a7a1a','#004d00','#2d8a2d','#005500'];
    const color = colors[student.fullName.charCodeAt(0) % colors.length];
    return `<div class="student-avatar-initials" style="background:${color}">${initials}</div>`;
  },

  // ── Status Badge ───────────────────────────────────────
  getStatusBadge(status) {
    const map = { Active: 'badge-active', Suspended: 'badge-suspended', Graduated: 'badge-graduated' };
    return `<span class="badge ${map[status] || 'badge-active'}">${status}</span>`;
  },

  // ── Render Cards ───────────────────────────────────────
  renderStudentCards(students) {
    // Find the grid and empty state within the currently active tab
    const activeTab = document.querySelector('.tab-section.active');
    if (!activeTab) return;
    const grid = activeTab.querySelector('#students-grid');
    const empty = activeTab.querySelector('#empty-state');
    if (!grid || !empty) return;

    if (!students.length) {
      grid.innerHTML = '';
      empty.style.display = 'flex';
      return;
    }
    empty.style.display = 'none';
    grid.innerHTML = students.map(s => `
      <div class="student-card" data-id="${s.id}">
        <div class="card-top">
          <div class="student-avatar">${this.getAvatarHtml(s)}</div>
          <div class="card-info">
            <h3 class="card-name">${s.fullName}</h3>
            <p class="card-id">${s.studentId}</p>
            <p class="card-dept">${s.department} &middot; ${s.faculty}</p>
            <p class="card-level">Level ${s.level} &middot; GPA: ${s.gpa || 'N/A'}</p>
          </div>
          ${this.getStatusBadge(s.status)}
        </div>
        <div class="card-actions">
          <button class="btn-card btn-view"   onclick="App.viewStudent('${s.id}')">👁 View</button>
          <button class="btn-card btn-edit"   onclick="App.openEditModal('${s.id}')">✏️ Edit</button>
          <button class="btn-card btn-delete" onclick="App.confirmDelete('${s.id}')">🗑 Delete</button>
        </div>
      </div>
    `).join('');
  },

  // ── Dashboard ──────────────────────────────────────────
  renderDashboard() {
    const students = CRUD.readAll();
    document.getElementById('stat-total').textContent     = students.length;
    document.getElementById('stat-active').textContent    = students.filter(s => s.status === 'Active').length;
    document.getElementById('stat-graduated').textContent = students.filter(s => s.status === 'Graduated').length;
    document.getElementById('stat-suspended').textContent = students.filter(s => s.status === 'Suspended').length;

    const facultyMap = {};
    students.forEach(s => { facultyMap[s.faculty] = (facultyMap[s.faculty] || 0) + 1; });

    const facultyList = document.getElementById('faculty-breakdown');
    if (!Object.keys(facultyMap).length) {
      facultyList.innerHTML = '<p class="empty-faculty">No students enrolled yet. Add students to see faculty breakdown.</p>';
      return;
    }
    const max = Math.max(...Object.values(facultyMap));
    facultyList.innerHTML = Object.entries(facultyMap)
      .sort((a, b) => b[1] - a[1])
      .map(([faculty, count]) => `
        <div class="faculty-row">
          <span class="faculty-name">${faculty}</span>
          <div class="faculty-bar-wrap">
            <div class="faculty-bar" style="width:${Math.max((count / max) * 100, 8)}%"></div>
          </div>
          <span class="faculty-count">${count}</span>
        </div>
      `).join('');
  },

  // ── View Profile Modal ─────────────────────────────────
  renderViewModal(student) {
    const body = document.getElementById('view-modal-body');
    body.innerHTML = `
      <div class="profile-header">
        <div class="profile-avatar">${this.getAvatarHtml(student)}</div>
        <div class="profile-title">
          <h2>${student.fullName}</h2>
          <p>${student.studentId}</p>
          ${this.getStatusBadge(student.status)}
        </div>
      </div>
      <div class="profile-grid">
        ${this.pf('🏛 Faculty', student.faculty)}
        ${this.pf('📚 Department', student.department)}
        ${this.pf('🎓 Level', `${student.level} Level`)}
        ${this.pf('⚧ Gender', student.gender)}
        ${this.pf('🎂 Date of Birth', student.dob)}
        ${this.pf('📧 Email', student.email)}
        ${this.pf('📱 Phone', student.phone)}
        ${this.pf('📊 GPA', student.gpa ? `${student.gpa} / 5.0` : '—')}
        ${this.pf('📅 Enrolled', student.enrollmentDate)}
        ${this.pf('🏠 Address', student.address)}
      </div>
    `;
    document.getElementById('view-modal').classList.add('open');
  },

  pf(label, value) {
    return `<div class="profile-field">
      <span class="field-label">${label}</span>
      <span class="field-value">${value || '—'}</span>
    </div>`;
  },

  // ── Populate Edit Form ─────────────────────────────────
  populateEditForm(student) {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
    set('ef-fullName', student.fullName);
    set('ef-department', student.department);
    set('ef-faculty', student.faculty);
    set('ef-level', student.level);
    set('ef-gender', student.gender);
    set('ef-dob', student.dob);
    set('ef-email', student.email);
    set('ef-phone', student.phone);
    set('ef-address', student.address);
    set('ef-gpa', student.gpa);
    set('ef-enrollmentDate', student.enrollmentDate);
    set('ef-status', student.status);
    const preview = document.getElementById('ef-photo-preview');
    if (student.photo && preview) {
      preview.src = student.photo;
      preview.style.display = 'block';
    } else if (preview) {
      preview.src = '';
      preview.style.display = 'none';
    }
  },

  // ── Reset Add Form ─────────────────────────────────────
  resetAddForm() {
    document.getElementById('student-form').reset();
    const preview = document.getElementById('photo-preview');
    if (preview) { preview.src = ''; preview.style.display = 'none'; }
  },

  // ── Confirm Delete Modal ───────────────────────────────
  showConfirmModal(id, name) {
    document.getElementById('confirm-name').textContent = name;
    document.getElementById('confirm-modal').classList.add('open');
    document.getElementById('confirm-delete-btn').dataset.id = id;
  },
};
