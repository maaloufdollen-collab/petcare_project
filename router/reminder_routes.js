const express=require('express');
const router=express.Router();

const reminderController=require('../controllers/controller_reminder');
const requireAuth=require('../middlewares/requireAuthenticate');
const validateId=require('../middlewares/validateId');

router.use(requireAuth);

router.get('/',reminderController.getall);
router.get('/status',reminderController.getBystatus);
router.get('/upcoming',reminderController.getUpcoming);
router.get('/:id',validateId,reminderController.getById);

router.post("/",reminderController.create);
router.post('/generate',reminderController.generateAutomaticReminders);

router.patch("/:id",validateId,reminderController.updateReminder);

router.delete("/:id",validateId,reminderController.deleteReminder);

module.exports=router;