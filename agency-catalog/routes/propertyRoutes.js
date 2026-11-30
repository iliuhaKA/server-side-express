const express = require('express');
const router = express.Router();
const controller = require('../controllers/propertyController');
const { isAdmin } = require('../middleware/auth');
const { propertyValidation, idValidation, handleIdValidation, handlePropertyValidation } = require('../middleware/validation');

router.get('/properties', controller.index);
router.get('/properties/create', isAdmin, controller.showCreate);
router.post('/properties', isAdmin, propertyValidation, handlePropertyValidation('properties/create'), controller.create);
router.get('/properties/:id/edit', isAdmin, idValidation, handleIdValidation, controller.showEdit);
router.post('/properties/:id', isAdmin, idValidation, handleIdValidation, propertyValidation, handlePropertyValidation('properties/edit'), controller.update);
router.post('/properties/:id/delete', isAdmin, idValidation, handleIdValidation, controller.remove);
router.get('/properties/:id', idValidation, handleIdValidation, controller.show);

module.exports = router;
