const record_model = require('../model/record_model');

async function getall(req, res)
{
    try{
        const user_id = req.session.user_id;
        const records = await record_model.findAll(user_id);
        res.json(records); //send as a response all the medical records retrieved
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByPet(req, res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const pet = await record_model.checkPetOwner(id, user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        const result = await record_model.findByPetId(id, user_id);
        res.json(result); //to show all medical records of a certain pet using its id
    }catch(err){
        res.status(500).json({error:'A database error occurred'});
    }
}

async function getByVet(req, res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const result = await record_model.findByVetId(id, user_id);
        if(result.length === 0)
        {
            return res.status(404).json({error:'No medical records found for this veterinarian'});
        }
        res.json(result); //to show all medical records done by a certain vet using its id
    }catch(err){
        res.status(500).json({error:'A database error occurred'});
    }
}

async function getById(req, res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const result = await record_model.findByRecId(id, user_id);
        if(!result) //no id found
        {
            return res.status(404).json({error:'Medical record not found'});
        }
        res.json(result); //returns the first matching value
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getBypetName(req, res)
{
    try{
        const name = req.params.p_name;
        const user_id = req.session.user_id;
        const result = await record_model.findByPetName(name, user_id);
        if(result.length===0) //no medical records found
        {
            return res.status(404).json({error:'Medical record belonging to this pet was not found'});
        }
        res.json(result); //to show all medical records of a certain pet using its name
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByvetName(req, res)
{
    try{
        const name = req.params.vet_name;
        const user_id = req.session.user_id;
        const result = await record_model.findByVetName(name, user_id);
        if(result.length === 0) //no medical records found
        {
            return res.status(404).json({error:'No medical records found for this veterinarian'});
        }
        res.json(result); //to show all medical records done by a certain vet using its name
    }catch(err){
        res.status(500).json({error:'A database error occurred'});
    }
}

async function create(req, res)
{
    try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {prev_treatments, diagnosis, visit_date, p_id, vet_id} = req.body;
        const user_id = req.session.user_id;
        if(!prev_treatments || !diagnosis || !visit_date || !p_id || !vet_id) //if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
        //check if the pet belongs to the logged-in user
        const pet = await record_model.checkPetOwner(p_id, user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet was not found'});
        }
        //check if veterinarian exists
        const vet = await record_model.findVetById(vet_id);
        if(!vet)
        {
            return res.status(404).json({error:'Veterinarian not found'});
        }
        //insert in the database table what the user enters
        const new_record = await record_model.createRec(prev_treatments, diagnosis, visit_date, p_id, vet_id);
        res.status(201).json(new_record); //status 201 means created
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function update(req,res)
{
    try{
        const id = req.validatedId; //validate the id format
        const user_id = req.session.user_id;
        const {prev_treatments, diagnosis, visit_date, p_id, vet_id} = req.body;
        //if what entered is undefined
        if(prev_treatments===undefined && diagnosis===undefined && visit_date===undefined && p_id===undefined && vet_id===undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        //check if the medical record belongs to the logged-in user
        const record = await record_model.findByRecId(id, user_id);
        if(!record)
        {
            return res.status(404).json({error:'Medical record was not found'});
        }
        if(p_id !== undefined) //if the user entered a pet id
        {
            //check if the pet belongs to the logged-in user
            const pet = await record_model.checkPetOwner(p_id, user_id);
            if(!pet)
            {
                return res.status(404).json({error:'Pet was not found'});
            }
        }
        if(vet_id !== undefined) //if the user entered a vet id
        {
            const vet = await record_model.findVetById(vet_id);
            if(!vet)
            {
                return res.status(404).json({error:'Veterinarian not found'});
            }
        }
        //COALESCE() is a function that returns the first value that is not null
        const result = await record_model.updateRec(prev_treatments, diagnosis, visit_date, p_id, vet_id, id);
        if(!result)
        {
            return res.status(404).json({error:'Medical record not found'});
        }
        res.json(result);
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function deleteRecord(req,res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const result = await record_model.delRec(id, user_id);
        if(!result)
        {
            return res.status(404).json({error:'Medical record not found'});
        }
        res.json({message:'Medical record deleted successfully'});
    }catch(err){
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

module.exports = {getall, getByPet, getByVet, getById, getBypetName, getByvetName, create, update, deleteRecord};