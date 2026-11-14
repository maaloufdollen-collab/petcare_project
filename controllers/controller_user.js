const bcrypt = require('bcryptjs');//its for hashed password
const user_model = require('../model/user_model');
const crypto = require('crypto');

async function getall (req, res) 
{
  try{
    //pool.query is to send SQL query to PostgreSql
    const users=await user_model.findallUsers();
    res.json(users);//send as a response all the users retrieved
}catch(err)
{
    console.error(err);
    res.status(500).json({error:'A database error occured'});
}
}

async function getById(req,res)
{
    try{
        const id=req.validatedId;
        const result=await user_model.findUserById(id);
        if(result.length===0)//no id found
        {
            return res.status(404).json({error:'User not found'});
        } 
        res.json(result[0]);   
    }catch(err){
        res.status(500).json({error:'A database error occured'});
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
        const log=await user_model.findUserByEmail(email);

        if(log.length===0)//if no user with this email were found
        {
            return res.status(401).json({error:'Invalid email or password'});
        }
        const user=log[0];
        const match=await bcrypt.compare(password,user.password_hash);
        if(!match)
        {
            return res.status(401).json({error:'Invalid email or password'});
        }
        //req.session.regenerate() creates a new session ID after a successful login
        req.session.regenerate((err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({error: 'Session error'});
    }
    //Store the user's information in the session
    req.session.user_id = user.user_id;//associate the session id with the user id that is in the database 
    req.session.role = user.role;
    req.session.save((err) => {
       if(err){console.error(err);
    return res.status(500).json({error:'Session error'});
       }
        res.status(200).json({message:'Login successfully',
            user_id:user.user_id,
            full_name:user.full_name,
            email:user.email,
            role:user.role
        });
    });
});
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'A database error occured'});
    }
}

async function create(req,res) {
    try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {full_name,email,password}=req.body;
        if(!full_name||!email||!password)
        {
            return res.status(400).json({error:'Missing fields'});
        }
         const password_hash = await bcrypt.hash(password, 12);//to hash saved password

         //Insert in the database table what the user enters
         const new_user=await user_model.createUser(full_name,email,password_hash);
            res.status(201).json(new_user);//status 201=created
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function changePass(req,res)
{
    try{
        const id=req.validatedId;
        const {current_password,new_password}=req.body;

        if(!current_password||!new_password)
        {
            return res.status(400).json({error:'Missing field'});
        }

        const userPass=await user_model.findPassById(id);
        
        if(!userPass)
        {
            return res.status(404).json({error:'User not found'});
        }

        const match=await bcrypt.compare(current_password,userPass.password_hash);//the password entered matches the password in the database

        if(!match)
        {
            return res.status(401).json({error:'Password did not match'});
        }

        if(new_password.length<8)
        {
            return res.status(400).json({error:'Password must be at least 8 characters'});
        }

        const pass_hash=await bcrypt.hash(new_password,12);
        await user_model.updatePass(id,pass_hash);
        res.status(200).json({message:'Password succesfully changed'});
    
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'Database error occured'});
    }
}

async function forgotPass(req,res)
{
    try{
        const {email}=req.body;

        if(!email)
        {
            return res.status(400).json({error:'Email is required'});
        }

        const user=await user_model.findUserByEmail(email);

        if(user.length===0)
        {
            return res.status(200).json({message:'user belonging to this email was not found'});
        }

        const code=crypto.randomInt(0,10000).toString().padStart(6,'0');//crypto.randomInt it generates a random number between the two number we entered
        //.toString().padStart(6,'0') makes sure that the code contains 6 digits
        const code_hash=crypto.createHash('sha256').update(code).digest('hex');//it hashes the verification code before storing it in the database

        await user_model.saveChangedPass(email,code_hash);

        if(process.env.NODE_ENV!=='production')
        {
            console.log('Verification code:',code);
        }
        res.status(200).json({message:'A verification code was sent to the entered email'});
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'A database error ocurred'});
    }
}

async function resetPass(req,res) {
    try{
        const {email,code,new_password}=req.body;

        if(!email||!code||!new_password)
        {
            return res.status(400).json({error:'Missing fields'});
        }

        if(new_password.length<8)
        {
            return res.status(400).json({error:'Your password must be at least 8 characters'});
        }

        if(typeof code!=='string' || !/^\d{6}$/.test(code))
        {
            return res.status(400).json({error:'Invalid verification code'});
        }

        const user=await user_model.findResetUser(email);

        if(!user||!user.reset_code_hash)
        {
            return res.status(400).json({error:'Invalid or expired verification code'});
        }

        if(user.reset_attempts>=5)
        {
            return res.status(400).json({error:'Too many attempts. Request a new code'});
        }

        if(new Date(user.reset_code_expires)<=new Date())
        {
         return res.status(400).json({error:'Verification code expired'});
        }

        const code_hash=crypto.createHash('sha256').update(code).digest('hex');

             if(code_hash!==user.reset_code_hash)
        {
        await user_model.countincorrecttries(email);
        
        return res.status(400).json({error:'Incorrect verification code'});
        }
        const password_hash=await bcrypt.hash(new_password,12);
        const result=await user_model.resetPass(email,code_hash,password_hash);

        if(!result)
        {
            return res.status(400).json({error:'Invalid or expired verification code'});
        }

        res.status(200).json({
            message:'Password reset successfully'
        });
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'A database error occurred'});
    }
}

async function update(req,res)
{
    try{
        const id=req.validatedId;//validate the id format
        const {full_name,email}=req.body;
        
        if(full_name===undefined && email === undefined)
        {
            return res.status(400).json({error:'No fields to update'});//Bad request 
        }
        //COALESCE() is a function that returns the first value that is not null
        const result=await user_model.updateUser(full_name,email,id);
        //full_name ?? null means that if full_name has a value use it if not full_name is null
        
        if(!result)
        {
            return res.status(404).json({error:'User not found'});//request not found
        }
        res.json(result);
    }catch(err)
    {
        res.status(500).json({error:'Database error has occured'});
    }
}

async function deleteUser(req,res)
{
    try{
        const id=req.validatedId;
        const result=await user_model.delUser(id);
        if(result.length===0)
        {
            return res.status(404).json({error:'User not found'});
        }
        res.json({message:'User deleted successfully'});
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}
module.exports={getall, getById, login, create, changePass, forgotPass, resetPass, update, deleteUser};