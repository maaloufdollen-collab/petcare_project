function validateId(req,res,next)//route middleware
{
    const id = Number(req.params.id);
    if(!Number.isInteger(id)||id<=0)
    {
       return res.status(400).json({error:"Id not valid"});
    }
    req.validatedId=id;
    next();
}

module.exports=validateId;