const express = require('express');

const router = express.Router();
const recordController = require('../controllers/controller_record');
const validateId = require('../middlewares/validateId');
const requireAuth = require('../middlewares/requireAuthenticate');

router.use(requireAuth);

router.get('/', recordController.getall);
router.get('/pet/id/:id', validateId, recordController.getByPet);
router.get('/pet/name/:p_name', recordController.getBypetName);
router.get('/vet/id/:id', validateId, recordController.getByVet);
router.get('/vet/name/:vet_name', recordController.getByvetName);
router.get('/:id', validateId, recordController.getById);

router.post('/', recordController.create);

router.patch('/:id', validateId, recordController.update);

router.delete('/:id', validateId, recordController.deleteRecord);

module.exports = router;