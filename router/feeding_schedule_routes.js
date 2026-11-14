const express = require('express');

const router = express.Router();

const requireAuth=require('../middlewares/requireAuthenticate');

const feedingController = require('../controllers/controller_feeding');
const validateId = require('../middlewares/validateId');


router.use(requireAuth);

router.get('/', feedingController.getall);
router.get('/pet/id/:id', validateId, feedingController.getByPet);
router.get('/pet/name/:p_name', feedingController.getBypetName);
router.get('/:id', validateId, feedingController.getById);

router.post('/',feedingController.create);

router.patch('/:id', validateId, feedingController.update);

router.delete('/:id', validateId, feedingController.deleteFeedingSchedule);

module.exports = router;