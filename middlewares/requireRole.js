//to check if the user is an admin or a user
function requireRole(role)
{
    return function(req, res, next)
    {
        if (!req.session || !req.session.user_id)
        {
            return res.status(401).json({error: 'You must log in first'});
        }//401 unauthorized
        if (req.session.role !== role)
        {
            return res.status(403).json({error: 'Access denied'});
        }//403:forbidden 
        next();
    };
}

module.exports = requireRole;