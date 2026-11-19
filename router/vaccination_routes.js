const express = require('express');

const router = express.Router();
const vaccinationController = require('../controllers/controller_vaccination');
const validateId = require('../middlewares/validateId');
const requireAuth = require('../middlewares/requireAuthenticate.js');

router.use(requireAuth);

router.get('/', vaccinationController.getall);
router.get('/pet/id/:id', validateId, vaccinationController.getByPet);
router.get('/pet/name/:p_name', vaccinationController.getBypetName);
router.get('/:id', validateId, vaccinationController.getById);

router.post('/', vaccinationController.create);

router.patch('/:id', validateId, vaccinationController.update);

router.delete('/:id', validateId, vaccinationController.deleteVaccination);

module.exports = router;