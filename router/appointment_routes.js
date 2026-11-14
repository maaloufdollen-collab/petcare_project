const express = require('express');

const router=express.Router();
const appController= require('../controllers/controller_appointment.js');
const validateId=require('../middlewares/validateId.js');

router.get('/', appController.getall);
router.get('/:id',validateId,appController.getById);
router.get('/pet/id/:id',validateId,appController.getByPetId);

router.post("/",appController.createApp);

router.patch("/:id",validateId,appController.updateApp);

router.delete("/:id",validateId,appController.deleteApp);

module.exports=router;