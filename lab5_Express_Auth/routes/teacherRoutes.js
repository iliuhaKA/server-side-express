const express = require('express');
const {
    getTeachers,
    showCreateForm,
    addTeacher,
    getTeacherById,
    showEditForm,
    updateTeacher,
    deleteTeacher
} = require('../controllers/teacherController');
const { isAdmin } = require('../middleware/auth');
const { teacherValidation, handleTeacherValidation } = require('../middleware/validation');

const router = express.Router();

router.get('/teachers', getTeachers);
router.get('/teachers/new', isAdmin, showCreateForm);
router.post('/teachers', isAdmin, teacherValidation, handleTeacherValidation, addTeacher);
router.get('/teachers/:id', getTeacherById);
router.get('/teachers/:id/edit', isAdmin, showEditForm);
router.post('/teachers/:id/edit', isAdmin, teacherValidation, handleTeacherValidation, updateTeacher);
router.post('/teachers/:id/delete', isAdmin, deleteTeacher);

module.exports = router;
