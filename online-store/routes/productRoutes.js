const express = require('express');
const router = express.Router();
const controller = require('../controllers/productController');
const { isAdmin } = require('../middleware/auth');
const { productValidation, idValidation, handleValidation } = require('../middleware/validation');

router.get('/products', controller.index);
router.get('/products/create', isAdmin, controller.showCreate);
router.post('/products', isAdmin, productValidation, handleValidation('products/create', 'values'), controller.create);
router.get('/products/:id/edit', isAdmin, idValidation, controller.showEdit);
router.post('/products/:id', isAdmin, idValidation, productValidation, handleValidation('products/edit', 'values'), controller.update);
router.post('/products/:id/delete', isAdmin, idValidation, controller.remove);
router.get('/products/:id', idValidation, controller.show);

module.exports = router;
