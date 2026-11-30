const express = require('express');
const router = express.Router();
const controller = require('../controllers/agentController');
const { isAdmin } = require('../middleware/auth');
const { agentValidation, idValidation, handleIdValidation, handleValidation } = require('../middleware/validation');

router.get('/agents', controller.index);
router.get('/agents/create', isAdmin, controller.showCreate);
router.post('/agents', isAdmin, agentValidation, handleValidation('agents/create', 'values'), controller.create);
router.get('/agents/:id/edit', isAdmin, idValidation, handleIdValidation, controller.showEdit);
router.post('/agents/:id', isAdmin, idValidation, handleIdValidation, agentValidation, handleValidation('agents/edit', 'values'), controller.update);
router.post('/agents/:id/delete', isAdmin, idValidation, handleIdValidation, controller.remove);
router.get('/agents/:id', idValidation, handleIdValidation, controller.show);

module.exports = router;
