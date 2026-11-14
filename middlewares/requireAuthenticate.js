//to check if the user is logged in
function requireAuth(req, res, next)
{
    if (!req.session || !req.session.user_id)
    {
        //401:unauthorized
        return res.status(401).json({error: 'You must log in first'});
    }

    next();
}

module.exports = requireAuth;