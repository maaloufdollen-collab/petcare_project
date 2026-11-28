const allergy_model = require('../model/allergy_model');

async function getall(req, res)
{
    try{
        const user_id = req.session.user_id;
        const allergies = await allergy_model.findAll(user_id);
        res.json(allergies); //send as a response all the allergies retrieved
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByPet(req, res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const pet=await allergy_model.checkPetOwner(id,user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        const result = await allergy_model.findByPetId(id, user_id);
        res.json(result); //to show all allergies of a certain pet using its id
    }catch(err){
        res.status(500).json({error:'A database error occurred'});
    }
}

async function getById(req,res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const result = await allergy_model.findByAlId(id, user_id);
        if(!result) //no id found
        {
            return res.status(404).json({error:'Allergy not found'});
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
        const user_id = req.session.user_id;
        const result = await allergy_model.findByPetName(name, user_id);
        if(result.length===0) //no allergies found
        {
            return res.status(404).json({error:'Allergy belonging to this pet was not found'});
        }
        res.json(result); //to show all allergies of a certain pet using its name
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function create(req,res)
{
    try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {al_name, al_type, severity, p_id} = req.body;
        const user_id = req.session.user_id;
        if(!al_name || !al_type || !severity || !p_id) //if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
        if(!['Mild','Moderate','Severe'].includes(severity))
        {
            return res.status(400).json({error:'Invalid severity'});
        }
        //check if the pet belongs to the logged-in user
        const pet = await allergy_model.checkPetOwner(p_id, user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet was not found'});
        }
        //insert in the database table what the user enters
        const new_allergy = await allergy_model.createAl(al_name, al_type, severity, p_id);
        res.status(201).json(new_allergy); //status 201 means created
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function update(req,res)
{
    try{
        const id = req.validatedId; //validate the id format
        const user_id = req.session.user_id;
        const {al_name, al_type, severity, p_id} = req.body;
        //if what entered is undefined
        if(al_name===undefined && al_type===undefined && severity===undefined && p_id===undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        if(severity!==undefined && !['Mild','Moderate','Severe'].includes(severity))
        {
            return res.status(400).json({error:'Invalid Severity'});
        }
        //check if the allergy belongs to the logged-in user
        const allergy = await allergy_model.findByAlId(id, user_id);
        if(!allergy)
        {
            return res.status(404).json({error:'Allergy was not found'});
        }
        if(p_id !== undefined) //if the user entered a pet id
        {
            //check if the pet belongs to the logged-in user
            const pet = await allergy_model.checkPetOwner(p_id, user_id);
            if(!pet)
            {
                return res.status(404).json({error:'Pet was not found'});
            }
        }
        //COALESCE() is a function that returns the first value that is not null
        const result = await allergy_model.updateAl(al_name, al_type, severity, p_id, id);
        if(!result)
        {
            return res.status(404).json({error:'Allergy not found'});
        }
        res.json(result);
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function deleteAllergy(req,res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const result = await allergy_model.delAl(id, user_id);
        if(!result)
        {
            return res.status(404).json({error:'Allergy not found'});
        }
        res.json({message:'Allergy deleted successfully'});
    }catch(err){
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

module.exports = {getall, getByPet, getById, getBypetName, create, update, deleteAllergy};