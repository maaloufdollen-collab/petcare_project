const express = require('express');

const router=express.Router();
const medController= require('../controllers/controller_medication.js');
const validateId=require('../middlewares/validateId.js');

router.get('/', medController.getall);
router.get('/:id',validateId,medController.getById);

router.post("/",medController.create);

router.patch("/:id",validateId,medController.updateMed);

router.delete("/:id",validateId,medController.deleteMedication);

module.exports=router;