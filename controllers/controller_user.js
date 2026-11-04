const express = require('express');
const pool = require('../config/db');
const bcrypt = require('bcryptjs');//its for hashed password


async function getall (req, res) 
 {
  try{
    //pool.query is to send SQL query to PostgreSql
    const users=await pool.query('SELECT user_id,full_name,email FROM "user"');
    res.json(users.rows);//send as a response all the users retreived
}catch(err)
{
    res.status(500).json({error:'An database error occured'});
}
}

async function getById(req,res)
{
    try{
        const id=req.validatedId;
        const result=await pool.query('SELECT user_id,full_name,email FROM "user" WHERE user_id=$1',[id]);
        if(result.rows.length===0)//no id found
        {
            return res.status(404).json({error:'User not found'});
        } 
        res.json(result.rows[0]);   
    }catch(err){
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
         const new_user=await pool.query('INSERT INTO "user" (full_name,email,password_hash)VALUES ($1,$2,$3) RETURNING user_id,full_name,email',[full_name,email,password_hash]);// values entered are full_name,email,password_hash
            res.status(201).json(new_user.rows[0]);//status 201=created
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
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
        //COALESCE() is a function that return the first value that is not null
        const result=await pool.query('UPDATE "user" SET full_name = COALESCE($1, full_name),email = COALESCE($2, email) WHERE user_id = $3 RETURNING user_id, full_name, email',[full_name ?? null, email ?? null, id]);
        //full_name ?? null means that if full_name has a value use it idf not full_name is null
        
        if(result.rows.length===0)
        {
            return res.status(404).json({error:'User not found'});//request not found
        }
        res.json(result.rows[0]);
    }catch(err)
    {
        res.status(500).json({error:'Database error has occured'});
    }
}

async function deleteUser(req,res)
{
    try{
        const id=req.validatedId;
        const result=await pool.query('DELETE FROM "user" WHERE user_id=$1 RETURNING user_id',[id]);
        if(result.rows.length===0)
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
module.exports={getall,getById,create,update,deleteUser};