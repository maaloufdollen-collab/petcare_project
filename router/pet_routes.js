const express = require('express');

const router=express.Router();

const requireAuth=require('../middlewares/requireAuthenticate.js');
const requireRole=require('../middlewares/requireRole.js');

const petController= require('../controllers/controller_pet.js');
const validateId=require('../middlewares/validateId');

router.use(requireAuth);

router.get('/', petController.getall);
router.get('/name',petController.getByname);
router.get('/user/id/:id',validateId,petController.getByUser);
router.get('/:id',validateId,petController.getById);
router.get('/user/name/:full_name',petController.getByuserName);
router.get('/:id/age',validateId,petController.calculateAge);
router.get('/:id/life-stage',validateId,petController.PetLifeStage);
router.get('/profile/:id', validateId, petController.showProfile);
router.get('/view/:id', validateId, (req, res) => {
res.render('pet_profile', {id: req.validatedId});
});

router.post("/",petController.create);

router.patch("/:id",validateId,petController.update);

router.delete("/:id",validateId,petController.deletePet);

module.exports=router;