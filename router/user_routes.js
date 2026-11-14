const express = require('express');

const router=express.Router();

const requireAuth=require('../middlewares/requireAuthenticate.js');
const requireRole=require('../middlewares/requireRole.js');
const requireSelfOrAdmin=require('../middlewares/requireSelfOrAdmin.js');

const userController= require('../controllers/controller_user');
const validateId=require('../middlewares/validateId');

router.post('/login',userController.login);
router.post("/",userController.create);
router.post("/forgot-password",userController.forgotPass);//sends the verfication code but doesnt change the user's password

router.patch("/reset-password",userController.resetPass);//in case the user forgot their password

router.use(requireAuth);

router.get('/',requireRole('admin'),userController.getall);
router.get('/:id',validateId,requireSelfOrAdmin,userController.getById);

router.patch("/:id",validateId,requireSelfOrAdmin,userController.update);
router.patch("/:id/change-password",validateId,requireSelfOrAdmin,userController.changePass);//in case the user knows their old password but want to change it

router.delete("/:id",validateId,requireSelfOrAdmin,userController.deleteUser);

module.exports=router;