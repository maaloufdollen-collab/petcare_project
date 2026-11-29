const bcrypt = require('bcryptjs');//its for hashed password
const user_model = require('../model/user_model');
const pet_model=require('../model/pet_model');
const {sendVerificationCode}=require('../config/mailer');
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
        if(!result)//no id found
        {
            return res.status(404).json({error:'User not found'});
        } 
        res.json(result);   
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

// async function create(req,res) {
//     try{
//         //req.body is the data that the user sends 
//         //here we are assigning what the user sends to each parameter
//         const {full_name,email,password}=req.body;
//         if(!full_name||!email||!password)
//         {
//             return res.status(400).json({error:'Missing fields'});
//         }
//          const password_hash = await bcrypt.hash(password, 12);//to hash saved password

//          //Insert in the database table what the user enters
//          const new_user=await user_model.createUser(full_name,email,password_hash);
//             res.status(201).json(new_user);//status 201=created
//     }catch(err)
//     {
//         res.status(500).json({error:'A database error occured'});
//     }
// }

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
        const {email:enteredEmail}=req.body;

        //Check if the user entered an email
        if(typeof enteredEmail!=='string'||!enteredEmail.trim())
        {
            return res.status(400).json({error:'email is required'});
        }

        //Normalize the email
        const email=enteredEmail.trim().toLowerCase();
        //Validate email format
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        {
            return res.status(400).json({error:'Invalid email address'});
        }

        const user=await user_model.findUserByEmail(email);

        if(!user)
        {
            return res.status(200).json({message:'user belonging to this email was not found'});
        }

        //Generate a random six-digit verification code
        const code=crypto.randomInt(0,1000000).toString().padStart(6,'0');//crypto.randomInt it generates a random number between the two number we entered
        //.toString().padStart(6,'0') makes sure that the code contains 6 digits
        const code_hash=crypto.createHash('sha256').update(code).digest('hex');//it hashes the verification code before storing it in the database

        await user_model.saveChangedPass(email,code_hash);

        await sendVerificationCode(email,code);

        res.status(200).json({message:'A verification code was sent to the entered email'});
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'A database error ocurred'});
    }
}

async function resetPass(req,res) {
    try{
        const {email:enteredEmail,code,new_password}=req.body;

        //Validate required fields
        if(typeof enteredEmail!=='string'||!enteredEmail.trim()||!code||!new_password)
        {
            return res.status(400).json({error:'Must enter all the required fields'});
        }
        //Normalize the email
        const email=enteredEmail.trim().toLocaleLowerCase();
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        {
            return res.status(400).json({error:'Invalid email address'});
        }

        if(typeof new_password!=='string'||new_password.length<8)
        {
            return res.status(400).json({error:'Password must be at least 8 characters'});
        }

        if(typeof code!=='string'||!/^\d{6}$/.test(code))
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

        //hash the entered verification code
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

        res.status(200).json({message:'Password reset successfully'});
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'A database error occurred'});
    }
}

async function showDashboard(req,res)
{
    try
    {
        // Get the logged-in user's ID from the session
        const user_id=req.session.user_id;
        
         // Get the logged-in user's name
        const user = await user_model.findUserById(req.session.user_id);

        
        if(!user)
        {
            return res.status(404).send('User not found');
        }
          // Get all pets belonging to this user
        const pets=await pet_model.findall(user_id);

        res.render('dashboard',{full_name:user.full_name,pets:pets
        });
    }
    catch(err)
    {
        console.error(err);
        return res.status(500).send('Server error');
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
module.exports={getall, getById,changePass, forgotPass, resetPass,showDashboard, update, deleteUser};