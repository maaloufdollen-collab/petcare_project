const bcrypt = require('bcryptjs');
const usermodel=require('../model/user_model');

const MIN_PASSWORD_LENGTH=8;

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) =>
    {
    if(err) return reject(err); 
    resolve()});
  });
}

function destroySession(req) {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => {
    if(err)
    return reject(err);
     resolve()});
  });
}

async function signup(req,res)
{
  try{
 const { full_name, email, password } = req.body;

  if (!full_name|| !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  if(typeof full_name !=='string'||typeof email!=='string'||!full_name.trim()||!email.trim())
  {
    return res.status(400).json({error:'Invalid name or email'});
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({error: `password must be at least 8 characters` });
  }
  const normalizedEmail=normalizeEmail(email);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))
  {
    return res.status(400).json({error:'Invalid email address'});
  }
  //check if the email already exists
  const existingUser=await usermodel.findUserByEmail(normalizedEmail);
  if(existingUser)
  {
    return res.status(409).json({error:'This email is already registered'});
  }
  const passwordHash = await bcrypt.hash(password,12);

  const user = await usermodel.createUser(full_name.trim(),normalizedEmail, passwordHash);
  res.status(201).json(user);
}
catch(err)
{
  console.error(err);
  if(err.code === '23505')
  {
  return res.status(409).json({error:'This email is already registered'});
  }
  res.status(500).json({error:'Unable to create account'});
}
}

async function login(req,res)
{
    try{
     const {email,password}=req.body;

            if(!email||!password)//if either email or pass or both are missing
            {
                return res.status(400).json({error:'Missing fields'});
            }
            const log=await usermodel.findUserByEmail(normalizeEmail(email));
            if(!log)
            {
                return res.status(401).json({error:'Invalid email or password'});
            }

            const match=await bcrypt.compare(password,log.password_hash);
            if(!match)
            {
                return res.status(401).json({error:'Invalid email or password'});
            }
           //Regenerate the Session after a successfull update
            await regenerateSession(req);

        //Store the user's information in the session
        req.session.user_id =log.user_id;//associate the session id with the user id that is in the database 
        req.session.role = log.role;
        req.session.save((err) => {
       if(err){console.error(err);
        return res.status(500).json({error:'Session error'});
       }
        res.status(200).json({message:'Login successfully',
            user_id:log.user_id,
            full_name:log.full_name,
            email:log.email,
            role:log.role
        });
    });
}catch(err)
{
    res.status(500).json({error:'Authentication failed'});
}
}

async function logout(req, res) {
  try{// Delete the row in the "session" table. Even if the browser kept the
  // cookie, the id in it no longer matches anything, so it's useless.
  await destroySession(req);

  // Also ask the browser to drop the cookie. "connect.sid" is
  // express-session's default cookie name.
  res.clearCookie('connect.sid');
  res.status(204).end();
}
  catch(err)
  {
    res.status(500).json({error:'Logout failure'});
  }
}

module.exports={signup,login,logout};