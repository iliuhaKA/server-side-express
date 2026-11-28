const express = require('express');
const {
    getCourses, getCourseById, updateCourse, deleteCourse,
    addCourse, showCreateForm, showEditForm
} = require('../controllers/courseController');
const validateCourse = require('../middleware/validateCourse');
const { isAdmin } = require('../middleware/auth');
const { courseValidation, handleCourseValidation } = require('../middleware/validation');

const router = express.Router();

router.get('/', (req, res) => res.redirect('/courses'));
router.get('/courses', getCourses);
router.get('/courses/new', isAdmin, showCreateForm);
router.post('/courses', isAdmin, courseValidation, handleCourseValidation, validateCourse, addCourse);
router.get('/courses/:id', getCourseById);
router.get('/courses/:id/edit', isAdmin, showEditForm);
router.post('/courses/:id/edit', isAdmin, courseValidation, handleCourseValidation, validateCourse, updateCourse);
router.post('/courses/:id/delete', isAdmin, deleteCourse);

module.exports = router;
