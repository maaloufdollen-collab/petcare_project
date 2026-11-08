const express = require('express');

const router=express.Router();
const userController= require('../controllers/controller_user');
const validateId=require('../middlewares/validateId');

router.get('/', userController.getall);
router.get('/:id',validateId,userController.getById);

router.post('/login',userController.login);
router.post("/",userController.create);
router.post("/forgot-password",userController.forgotPass);//sends the verfication code but doesnt change the user's password

router.patch("/reset-password",userController.resetPass);//in case the user forgot their password

router.patch("/:id",validateId,userController.update);
router.patch("/:id/change-password",validateId,userController.changePass);//in case the user knows their old password but want to change it

router.delete("/:id",validateId,userController.deleteUser);

module.exports=router;