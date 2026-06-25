// storage.js — localStorage read/write helpers
const KEYS = {
  STUDENTS: 'delsu_students',
  THEME: 'delsu_theme',
};

const Storage = {
  getStudents() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.STUDENTS)) || [];
    } catch {
      return [];
    }
  },

  saveStudents(students) {
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(students));
  },

  getTheme() {
    return localStorage.getItem(KEYS.THEME) || 'light';
  },

  saveTheme(theme) {
    localStorage.setItem(KEYS.THEME, theme);
  },
};
