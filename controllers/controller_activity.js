const activity_model = require('../model/activity_model');

async function getall(req, res)
{
    try{
        const user_id = req.session.user_id;
        const activities = await activity_model.findAll(user_id);
        res.json(activities); //send as a response all the activities retrieved
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByPet(req, res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const pet=await activity_model.checkPetOwner(id,user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        const result = await activity_model.findByPetId(id, user_id);
        res.json(result); //to show all activities of a certain pet using its id
    }catch(err){
        res.status(500).json({error:'A database error occurred'});
    }
}

async function getById(req,res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const result = await activity_model.findByActId(id, user_id);
        if(!result) //no id found
        {
            return res.status(404).json({error:'Activity not found'});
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
        const result = await activity_model.findByPetName(name, user_id);
        if(result.length===0) //no activities found
        {
            return res.status(404).json({error:'Activity belonging to this pet was not found'});
        }
        res.json(result); //to show all activities of a certain pet using its name
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function create(req,res)
{
    try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {act_type, act_date, act_time, duration, p_id} = req.body;
        const user_id = req.session.user_id;
        if(!act_type || !act_date || !act_time || !duration || !p_id) //if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
        if(!Number.isInteger(duration)||duration<=0)
        {
            return res.status(400).json({error:'Invalid duration'});
        }
        //check if the pet belongs to the logged-in user
        const pet = await activity_model.checkPetOwner(p_id, user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet was not found'});
        }
        //insert in the database table what the user enters
        const new_activity = await activity_model.createAct(act_type, act_date, act_time, duration, p_id);
        res.status(201).json(new_activity); //status 201 means created
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function update(req,res)
{
    try{
        const id = req.validatedId; //validate the id format
        const user_id = req.session.user_id;
        const {act_type, act_date, act_time, duration, p_id} = req.body;
        //if what entered is undefined
        if(act_type===undefined && act_date===undefined && act_time===undefined && duration===undefined && p_id===undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        if(duration!==undefined&&(!Number.isInteger(duration)||duration<=0))
        {
            return res.status(400).json({error:'Invalid duration'});
        }
        //check if the activity belongs to the logged-in user
        const activity = await activity_model.findByActId(id, user_id);
        if(!activity)
        {
            return res.status(404).json({error:'Activity was not found'});
        }
        if(p_id !== undefined) //if the user entered a pet id
        {
            //check if the pet belongs to the logged-in user
            const pet = await activity_model.checkPetOwner(p_id, user_id);
            if(!pet)
            {
                return res.status(404).json({error:'Pet was not found'});
            }
        }
        //COALESCE() is a function that returns the first value that is not null
        const result = await activity_model.updateAct(act_type, act_date, act_time, duration, p_id, id);
        if(!result)
        {
            return res.status(404).json({error:'Activity not found'});
        }
        res.json(result);
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function deleteActivity(req,res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const result = await activity_model.delAct(id, user_id);
        if(!result)
        {
            return res.status(404).json({error:'Activity not found'});
        }
        res.json({message:'Activity deleted successfully'});
    }catch(err){
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

module.exports = {getall, getByPet, getById, getBypetName, create, update, deleteActivity};