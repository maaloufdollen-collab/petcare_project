const express = require('express');

const router=express.Router();

const requireAuth=require('../middlewares/requireAuthenticate.js');
const requireRole=require('../middlewares/requireRole.js');
const requireSelfOrAdmin=require('../middlewares/requireSelfOrAdmin.js');

const userController= require('../controllers/controller_user');
const validateId=require('../middlewares/validateId');
const authController=require('../controllers/controller_authorization.js');
const {rateLimit}=require('express-rate-limit');

// Limit password reset email requests
const forgotPasswordLimiter=rateLimit({
    windowMs:15*60*1000,
    max:5,
    message:{
        error:'Too many requests. Please try again in 15 minutes.'
    }
});

// Limit verification code attempts
const resetPasswordLimiter=rateLimit({
    windowMs:15*60*1000,
    max:10,
    message:{
        error:'Too many attempts. Please try again in 15 minutes.'
    }
});

router.post('/login',authController.login);
router.post('/logout',requireAuth,authController.logout);
router.post("/",authController.signup);
router.post("/forgot-password",forgotPasswordLimiter,userController.forgotPass);

router.patch("/reset-password",resetPasswordLimiter,userController.resetPass);

router.use(requireAuth);

router.get('/dashboard',userController.showDashboard);
router.get('/',requireRole('admin'),userController.getall);
router.get('/:id',validateId,requireSelfOrAdmin,userController.getById);

router.patch("/:id",validateId,requireSelfOrAdmin,userController.update);
router.patch("/:id/change-password",validateId,requireSelfOrAdmin,userController.changePass);//in case the user knows their old password but want to change it

router.delete("/:id",validateId,requireSelfOrAdmin,userController.deleteUser);

module.exports=router;