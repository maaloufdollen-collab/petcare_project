const express = require('express');

const router = express.Router();
const allergyController = require('../controllers/controller_allergy');
const validateId = require('../middlewares/validateId');
const requireAuth = require('../middlewares/requireAuthenticate');

router.use(requireAuth);

router.get('/', allergyController.getall);
router.get('/pet/id/:id', validateId, allergyController.getByPet);
router.get('/pet/name/:p_name', allergyController.getBypetName);
router.get('/:id', validateId, allergyController.getById);

router.post('/', allergyController.create);

router.patch('/:id', validateId, allergyController.update);

router.delete('/:id', validateId, allergyController.deleteAllergy);

module.exports = router;