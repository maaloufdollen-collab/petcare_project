const express = require('express');

const router=express.Router();
const medController= require('../controllers/controller_medication.js');
const validateId=require('../middlewares/validateId.js');
const requireAuth = require('../middlewares/requireAuthenticate.js');

router.use(requireAuth);

router.get('/', medController.getall);
router.get('/:id',validateId,medController.getById);
router.get('/pet/:id',validateId,medController.getByPetId);
router.get('/pet/name/:p_name',medController.getByPetName);

router.post("/",medController.create);

router.patch("/:id",validateId,medController.updateMed);

router.delete("/:id",validateId,medController.deleteMedication);

module.exports=router;