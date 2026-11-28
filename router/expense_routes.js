const express = require('express');

const router=express.Router();
const expController= require('../controllers/controller_expense.js');
const validateId=require('../middlewares/validateId.js');
const requireAuth = require('../middlewares/requireAuthenticate.js');

router.use(requireAuth);

router.get('/',expController.getall);
router.get("/:id",validateId,expController.getById);
router.get("/pet/id/:id",validateId,expController.getByPet);
router.get("/pet/name/:p_name",expController.getBypetName);
router.get("/total/:id",validateId,expController.getTotal);
router.get("/monthly/:id",validateId,expController.getMonthly);

router.post("/",expController.createExp);

router.patch("/:id",validateId,expController.updateExp);

router.delete("/:id",validateId,expController.deleteExp);

module.exports=router;