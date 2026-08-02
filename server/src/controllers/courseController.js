import { randomUUID } from 'crypto';
import { createCourse, deleteCourse, findCourseById, listCourses, updateCourse } from '../data/userStore.js';

function buildCourseResponse(course, user) {
  const base = {
    ...course,
    isEnrolled: course.students?.includes(user?.id),
    canEdit: user ? course.instructor === user.id : false,
  };

  return base;
}

export const courseController = {
  listCourses: (req, res) => {
    const { category, minPrice, maxPrice, search } = req.query;
    let filtered = listCourses();

    if (category) {
      filtered = filtered.filter((course) => course.category.toLowerCase() === category.toLowerCase());
    }

    if (minPrice) {
      filtered = filtered.filter((course) => course.price >= Number(minPrice));
    }

    if (maxPrice) {
      filtered = filtered.filter((course) => course.price <= Number(maxPrice));
    }

    if (search) {
      const query = search.toLowerCase();
      filtered = filtered.filter((course) => course.title.toLowerCase().includes(query) || course.description.toLowerCase().includes(query));
    }

    res.status(200).json({ courses: filtered.map((course) => buildCourseResponse(course, req.user)) });
  },

  getMyCourses: (req, res) => {
    const myCourses = listCourses().filter((course) => course.instructor === req.user.id);
    res.status(200).json({ courses: myCourses.map((course) => buildCourseResponse(course, req.user)) });
  },

  getCourse: (req, res) => {
    const course = findCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    return res.status(200).json({ course: buildCourseResponse(course, req.user) });
  },

  createCourse: (req, res) => {
    const { title, description, price, category, modules } = req.body;
    if (!title || !description || !price || !category) {
      return res.status(400).json({ message: 'Title, description, price and category are required' });
    }

    const course = createCourse({
      id: randomUUID(),
      title,
      description,
      price: Number(price),
      category,
      modules: modules || [],
      instructor: req.user.id,
      students: [],
      reviews: [],
    });

    return res.status(201).json({ course: buildCourseResponse(course, req.user) });
  },

  updateCourse: (req, res) => {
    const course = findCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own courses' });
    }

    const updated = updateCourse(req.params.id, req.body);
    return res.status(200).json({ course: buildCourseResponse(updated, req.user) });
  },

  deleteCourse: (req, res) => {
    const course = findCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own courses' });
    }

    deleteCourse(req.params.id);
    return res.status(200).json({ message: 'Course deleted successfully' });
  },

  enrollCourse: (req, res) => {
    const course = findCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.students.includes(req.user.id)) {
      return res.status(400).json({ message: 'You are already enrolled' });
    }

    course.students.push(req.user.id);
    return res.status(200).json({ course: buildCourseResponse(course, req.user) });
  },

  addReview: (req, res) => {
    const course = findCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (!course.students.includes(req.user.id)) {
      return res.status(403).json({ message: 'You must be enrolled to review' });
    }

    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required' });
    }

    course.reviews.push({ id: randomUUID(), user: req.user.id, rating: Number(rating), comment });
    return res.status(201).json({ course: buildCourseResponse(course, req.user) });
  },
};
