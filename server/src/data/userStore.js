const users = [];
const courses = [];

export function createUser(user) {
  users.push(user);
  return user;
}

export function findUserByEmail(email) {
  return users.find((user) => user.email === email);
}

export function findUserByUsername(username) {
  return users.find((user) => user.username === username);
}

export function findUserById(id) {
  return users.find((user) => user.id === id);
}

export function updateUser(id, updates) {
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return null;
  users[index] = { ...users[index], ...updates };
  return users[index];
}

export function listUsers() {
  return users;
}

export function createCourse(course) {
  courses.push(course);
  return course;
}

export function listCourses() {
  return courses;
}

export function findCourseById(id) {
  return courses.find((course) => course.id === id);
}

export function updateCourse(id, updates) {
  const index = courses.findIndex((course) => course.id === id);
  if (index === -1) return null;
  courses[index] = { ...courses[index], ...updates };
  return courses[index];
}

export function deleteCourse(id) {
  const index = courses.findIndex((course) => course.id === id);
  if (index === -1) return null;
  const [removed] = courses.splice(index, 1);
  return removed;
}
