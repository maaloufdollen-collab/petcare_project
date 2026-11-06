const express = require('express');

const router = express.Router();
const vaccinationController = require('../controllers/controller_vaccination');
const validateId = require('../middlewares/validateId');

router.get('/', vaccinationController.getall);
router.get('/pet/id/:id', validateId, vaccinationController.getByPet);
router.get('/:id', validateId, vaccinationController.getById);
router.get('/pet/name/:p_name', vaccinationController.getBypetName);

router.post('/', vaccinationController.create);

router.patch('/:id', validateId, vaccinationController.update);

router.delete('/:id', validateId, vaccinationController.deleteVaccination);

module.exports = router;