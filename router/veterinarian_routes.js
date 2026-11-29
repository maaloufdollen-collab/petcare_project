const express = require('express');

const router = express.Router();
const vetController = require('../controllers/controller_veterinarian');
const validateId = require('../middlewares/validateId');
const requireAuth = require('../middlewares/requireAuthenticate');
const requireRole=require('../middlewares/requireRole');

router.use(requireAuth);

router.get('/', vetController.getall);
router.get('/:id', validateId, vetController.getById);

router.post('/', vetController.create);

router.patch('/:id', validateId,requireRole('admin'),vetController.update);

router.delete('/:id', validateId,requireRole('admin'), vetController.deleteVet);

module.exports = router;