const express = require('express');
const router = express.Router();
const controller = require('../controllers/categoryController');
const { isAdmin } = require('../middleware/auth');
const { categoryValidation, idValidation, handleValidation } = require('../middleware/validation');

router.get('/categories', controller.index);
router.get('/categories/create', isAdmin, controller.showCreate);
router.post('/categories', isAdmin, categoryValidation, handleValidation('categories/create', 'values'), controller.create);
router.get('/categories/:id/edit', isAdmin, idValidation, controller.showEdit);
router.post('/categories/:id', isAdmin, idValidation, categoryValidation, handleValidation('categories/edit', 'values'), controller.update);
router.post('/categories/:id/delete', isAdmin, idValidation, controller.remove);
router.get('/categories/:id', idValidation, controller.show);

module.exports = router;
