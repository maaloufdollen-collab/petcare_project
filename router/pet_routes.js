const express = require('express');

const router=express.Router();
const petController= require('../controllers/controller_pet.js');
const validateId=require('../middlewares/validateId');

router.get('/', petController.getall);
router.get('/user/id/:id',validateId,petController.getByUser);
router.get('/:id',validateId,petController.getById);
router.get('/user/name/:full_name',petController.getByuserName);

router.post("/",petController.create);

router.patch("/:id",validateId,petController.update);

router.delete("/:id",validateId,petController.deletePet);

module.exports=router;