const express = require('express');
const pool = require('../config/db');

async function getall (req, res) 
 {
  try{
    //pool.query is to send SQL query to PostgreSql
    const pets=await pool.query(`SELECT p_id, p_name, breed, species,TO_CHAR(birthday, 'YYYY-MM-DD') AS birthday, gender, weight, user_id FROM "pets"`);
    res.json(pets.rows);//send as a responce all the users retreived
}catch(err)
{
    res.status(500).json({error:'An database error occured'});
}
}

async function getByUser(req,res)
{
    try{
        const id=req.validatedId;
        const result= await pool.query(`SELECT p_id, p_name, breed, species,TO_CHAR(birthday, 'YYYY-MM-DD') AS birthday, gender, weight, user_id FROM "pets" WHERE user_id=$1`,[id]);
        res.json(result.rows[0]);   
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}
async function getById(req,res)
{
    try{
        const id=req.validatedId;
        const result=await pool.query(`SELECT p_id, p_name, breed, species,TO_CHAR(birthday, 'YYYY-MM-DD') AS birthday, gender, weight, user_id FROM "pets" WHERE p_id=$1`,[id]);
        if(result.rows.length===0)//no id found
        {
            return res.status(404).json({error:'Pet not found'});
        } 
        res.json(result.rows[0]);   //returns the first matching value
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByuserName(req,res)
{
    try{
        const name=req.params.full_name;
        const result=await pool.query('SELECT "pets".* FROM "pets" JOIN "user" ON "pets".user_id="user".user_id WHERE "user".full_name=$1 ',[name]);
        if(result.rows.length===0)//no pets found
        {
            return res.status(404).json({error:'Pet not found'});
        }res.json(result.rows);//user might have multiple pets that's why we wrote .rows and not rows[0]
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function create(req,res) {
    try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {p_name,breed,species,birthday,gender,weight,user_id}=req.body;
        if(!p_name||!breed||!species||!birthday||!gender||!weight||!user_id)//if the user didnt enter one para
        {
            return res.status(400).json({error:'Missing fields'});
        }
         //Insert in the database table what the user enters
         const new_pet=await pool.query('INSERT INTO "pets"(p_name,breed,species,birthday,gender,weight,user_id)VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',[p_name,breed,species,birthday,gender,weight,user_id]);
            res.status(201).json(new_pet.rows[0]);//status 201 means created
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function update(req,res)
{
    try{
        const id=req.validatedId;//validate the id format
        const {p_name,breed,species,birthday,gender,weight}=req.body;

        //what entered is undefined
        if(p_name===undefined && breed === undefined &&species===undefined && birthday === undefined && gender ===undefined && weight ===undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        //COALESCE() is a function that return the first value that is not null
        const result=await pool.query('UPDATE "pets" SET p_name = COALESCE($1, p_name),breed = COALESCE($2, breed),species = COALESCE($3, species),birthday = COALESCE($4, birthday),gender = COALESCE($5, gender),weight = COALESCE($6, weight) WHERE p_id=$7 RETURNING *',[p_name ?? null,breed ?? null, species ?? null,birthday ??null ,gender ??null ,weight ??null ,id]);
        //p_name ?? null => that if p_name has a value use this value if not its equal to null

        if(result.rows.length===0)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        res.json(result.rows[0]);
    }catch(err)
    {
        res.status(500).json({error:'Database error has occured'});
    }
}

async function deletePet(req,res)
{
    try{
        const id=req.validatedId;
        const result=await pool.query('DELETE FROM "pets" WHERE p_id=$1 RETURNING p_id',[id]);//[id] at the end it means that the first value entered is id
        if(result.rows.length===0)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        res.json({message:'Pet deleted successfully'});
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}
module.exports={getall,getByUser,getById,getByuserName,create,update,deletePet};