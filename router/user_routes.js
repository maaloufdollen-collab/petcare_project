const express = require('express');

const router=express.Router();

const requireAuth=require('../middlewares/requireAuthenticate.js');
const requireRole=require('../middlewares/requireRole.js');
const requireSelfOrAdmin=require('../middlewares/requireSelfOrAdmin.js');

const userController= require('../controllers/controller_user');
const validateId=require('../middlewares/validateId');
const authController=require('../controllers/controller_authorization.js');

router.post('/login',authController.login);
router.post('/logout',requireAuth,authController.logout);
router.post("/",authController.signup);
router.post("/forgot-password",userController.forgotPass);//sends the verfication code but doesnt change the user's password

router.patch("/reset-password",userController.resetPass);//in case the user forgot their password

router.use(requireAuth);

router.get('/dashboard',userController.showDashboard);
router.get('/',requireRole('admin'),userController.getall);
router.get('/:id',validateId,requireSelfOrAdmin,userController.getById);

router.patch("/:id",validateId,requireSelfOrAdmin,userController.update);
router.patch("/:id/change-password",validateId,requireSelfOrAdmin,userController.changePass);//in case the user knows their old password but want to change it

router.delete("/:id",validateId,requireSelfOrAdmin,userController.deleteUser);

module.exports=router;