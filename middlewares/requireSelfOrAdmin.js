//to check if it's the user's account or they are an admin
function requireSelfOrAdmin(req,res,next)
{
    const id = req.validatedId;

    if(req.session.role === 'admin' || req.session.user_id === id)
    {
        return next();
    }
    return res.status(403).json({error:'Access denied'});
}

module.exports = requireSelfOrAdmin;