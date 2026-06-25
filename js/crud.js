// crud.js — create, read, update, delete functions

const CRUD = {
  generateStudentId() {
    const year = new Date().getFullYear();
    const students = Storage.getStudents();
    const count = students.length + 1;
    const seq = String(count).padStart(4, '0');
    let id = `DELSU/${year}/${seq}`;
    // Avoid duplicates
    while (students.some(s => s.studentId === id)) {
      const rand = String(Math.floor(Math.random() * 9000) + 1000);
      id = `DELSU/${year}/${rand}`;
    }
    return id;
  },

  create(formData) {
    const students = Storage.getStudents();
    const newStudent = {
      id: Date.now().toString(),
      studentId: this.generateStudentId(),
      createdAt: new Date().toISOString(),
      ...formData,
    };
    students.push(newStudent);
    Storage.saveStudents(students);
    return newStudent;
  },

  readAll() {
    return Storage.getStudents();
  },

  readById(id) {
    return Storage.getStudents().find(s => s.id === id) || null;
  },

  update(id, formData) {
    const students = Storage.getStudents();
    const idx = students.findIndex(s => s.id === id);
    if (idx === -1) return null;
    students[idx] = { ...students[idx], ...formData, updatedAt: new Date().toISOString() };
    Storage.saveStudents(students);
    return students[idx];
  },

  delete(id) {
    const students = Storage.getStudents();
    const filtered = students.filter(s => s.id !== id);
    if (filtered.length === students.length) return false;
    Storage.saveStudents(filtered);
    return true;
  },

  search(query, filters = {}) {
    let students = Storage.getStudents();
    if (query) {
      const q = query.toLowerCase();
      students = students.filter(s =>
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    }
    if (filters.faculty) students = students.filter(s => s.faculty === filters.faculty);
    if (filters.level) students = students.filter(s => s.level === filters.level);
    if (filters.status) students = students.filter(s => s.status === filters.status);
    return students;
  },

  seedDemoData() {
    if (Storage.getStudents().length > 0) return;
    const demos = [
      {
        id: '1700000001',
        studentId: 'DELSU/2024/0001',
        fullName: 'Chioma Okafor',
        department: 'Computer Science',
        faculty: 'Sciences',
        level: '300',
        gender: 'Female',
        dob: '2002-03-15',
        email: 'chioma.okafor@delsu.edu.ng',
        phone: '08012345678',
        address: 'Block A, Student Hostel, Abraka',
        gpa: '4.5',
        enrollmentDate: '2022-09-10',
        status: 'Active',
        photo: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: '1700000002',
        studentId: 'DELSU/2023/0002',
        fullName: 'Emeka Nwosu',
        department: 'Law',
        faculty: 'Law',
        level: '400',
        gender: 'Male',
        dob: '2001-07-22',
        email: 'emeka.nwosu@delsu.edu.ng',
        phone: '08087654321',
        address: '12 University Road, Abraka',
        gpa: '3.8',
        enrollmentDate: '2021-09-12',
        status: 'Active',
        photo: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: '1700000003',
        studentId: 'DELSU/2022/0003',
        fullName: 'Blessing Efe',
        department: 'Medicine & Surgery',
        faculty: 'Clinical Sciences',
        level: '500',
        gender: 'Female',
        dob: '2000-11-05',
        email: 'blessing.efe@delsu.edu.ng',
        phone: '08099887766',
        address: 'Female Hostel, DSU Campus',
        gpa: '4.9',
        enrollmentDate: '2020-09-08',
        status: 'Active',
        photo: '',
        createdAt: new Date().toISOString(),
      },
    ];
    Storage.saveStudents(demos);
  },
};
