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

const router = express.Router();

router.get('/teachers', getTeachers);
router.get('/teachers/new', showCreateForm);
router.post('/teachers', addTeacher);
router.get('/teachers/:id', getTeacherById);
router.get('/teachers/:id/edit', showEditForm);
router.post('/teachers/:id/edit', updateTeacher);
router.post('/teachers/:id/delete', deleteTeacher);

module.exports = router;
