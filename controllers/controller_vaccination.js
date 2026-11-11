const pool = require('../config/db');
const vacc_model=require('../model/vaccination_model');

async function getall(req, res)
{
    try{
        //pool.query is to send SQL query to PostgreSql
        const vaccinations = await vacc_model.findAll();
        res.json(vaccinations); //send as a response all the vaccinations retrieved
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByPet(req, res)
{
    try{
        const id = req.validatedId;
        const result = await vacc_model.findByPetId(id);
        res.json(result); //to show all vaccinations of a certain pet using its id
    }catch(err){
        res.status(500).json({error:'A database error occurred'});
    }
}

async function getById(req,res)
{
    try{
        const id = req.validatedId;
        const result = await vacc_model.findByVaccId(id);
        if(!result) //no id found
        {
            return res.status(404).json({error:'Vaccination not found'});
        }
        res.json(result); //returns the first matching value
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getBypetName(req,res)
{
    try{
        const name = req.params.p_name;
        const result = await vacc_model.findByPetName(name);
        if(result.length===0) //no vaccinations found
        {
            return res.status(404).json({error:'Vaccination not found'});
        }
        res.json(result); //to show all vaccinations of a certain pet using its name
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function create(req,res)
{
    try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {vac_name, date_given, next_vaccine_date, p_id} = req.body;
        if(!vac_name || !date_given || !next_vaccine_date || !p_id) //if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
        //insert in the database table what the user enters
        const new_vaccination = await vacc_model.createVacc(vac_name,date_given,next_vaccine_date,p_id);
        res.status(201).json(new_vaccination); //status 201 means created
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function update(req,res)
{
    try{
        const id = req.validatedId; //validate the id format
        const {vac_name, date_given, next_vaccine_date, p_id} = req.body;
        //if what entered is undefined
        if(vac_name===undefined && date_given===undefined && next_vaccine_date===undefined && p_id===undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        //COALESCE() is a function that returns the first value that is not null
        const result = await vacc_model.updateVacc(vac_name,date_given,next_vaccine_date,p_id,id);
        if(!result)
        {
            return res.status(404).json({error:'Vaccination not found'});
        }
        res.json(result);
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function deleteVaccination(req,res)
{
    try{
        const id = req.validatedId;
        const result = await vacc_model.delVacc(id);
        if(result.length===0)
        {
            return res.status(404).json({error:'Vaccination not found'});
        }
        res.json({message:'Vaccination deleted successfully'});
    }catch(err){
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

module.exports = {getall, getByPet, getById, getBypetName, create, update, deleteVaccination};