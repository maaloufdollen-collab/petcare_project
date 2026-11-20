const express = require('express');

const router = express.Router();
const activityController = require('../controllers/controller_activity');
const validateId = require('../middlewares/validateId');
const requireAuth = require('../middlewares/requireAuthenticate');

router.use(requireAuth);

router.get('/', activityController.getall);
router.get('/pet/id/:id', validateId, activityController.getByPet);
router.get('/pet/name/:p_name', activityController.getBypetName);
router.get('/:id', validateId, activityController.getById);

router.post('/', activityController.create);

router.patch('/:id', validateId, activityController.update);

router.delete('/:id', validateId, activityController.deleteActivity);

module.exports = router;