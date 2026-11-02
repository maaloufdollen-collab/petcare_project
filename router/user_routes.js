const express = require('express');

const router=express.Router();
const userController= require('../controllers/controller_user');
const validateId=require('../middlewares/validateId');

router.get('/', userController.getall);
router.get('/:id',validateId,userController.getById);

router.post("/",userController.create);

router.patch("/:id",validateId,userController.update);

router.delete("/:id",validateId,userController.deleteUser);

module.exports=router;