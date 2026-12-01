const vacc_model=require('../model/vaccination_model');

async function getall(req, res)
{
    try{
        const user_id = req.session.user_id;
        const vaccinations = await vacc_model.findAll(user_id);
        res.json(vaccinations); //send as a response all the vaccinations retrieved
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByPet(req, res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const pet=await vacc_model.checkPetOwner(id,user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        const result = await vacc_model.findByPetId(id, user_id);
        res.json(result); //to show all vaccinations of a certain pet using its id
    }catch(err){
        res.status(500).json({error:'A database error occurred'});
    }
}

async function getById(req,res)
{
    try{
        const id = req.validatedId;
        const user_id = req.session.user_id;
        const result = await vacc_model.findByVaccId(id, user_id);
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
        const user_id = req.session.user_id;
        const result = await vacc_model.findByPetName(name, user_id);
        if(result.length===0) //no vaccinations found
        {
            return res.status(404).json({error:'Vaccination belonging to this pet was not found'});
        }
        res.json(result); //to show all vaccinations of a certain pet using its name
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

function getToday()
{
    const today=new Date();
    const year=today.getFullYear();
    const month=String(today.getMonth()+1).padStart(2,'0');
    const day=String(today.getDate()).padStart(2,'0');

    return `${year}-${month}-${day}`;
}

async function create(req,res)
{
    try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {vac_name, date_given, next_vaccine_date, p_id} = req.body;
        const user_id = req.session.user_id;
        if(!vac_name || !date_given || !next_vaccine_date || !p_id) //if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
        //check if the date given is in the future
        if(date_given>getToday())
        {
            return res.status(400).json({error:'Date given cannot be in the future'});
        }
        //Check the order od vaccination dates
        if(next_vaccine_date<date_given)
        {
            return res.status(400).json({error:'Next vaccination date cannot be before given date'});
        }
        //check if the pet belongs to the logged-in user
        const pet = await vacc_model.checkPetOwner(p_id, user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet was not found'});
        }
        //insert in the database table what the user enters
        const new_vaccination = await vacc_model.createVacc(vac_name, date_given, next_vaccine_date, p_id);
        res.status(201).json(new_vaccination); //status 201 means created
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function update(req,res)
{
    try{
        const id = req.validatedId; //validate the id format
        const user_id = req.session.user_id;
        const {vac_name, date_given, next_vaccine_date, p_id} = req.body;
        //if what entered is undefined
        if(vac_name===undefined && date_given===undefined && next_vaccine_date===undefined && p_id===undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        //check if the vaccination belongs to the logged-in user
        const vaccination = await vacc_model.findByVaccId(id, user_id);
        if(!vaccination)
        {
            return res.status(404).json({error:'Vaccination was not found'});
        }
        //Retreive the final dates after the update 
        const finalDateGiven=date_given??vaccination.date_given;
        const finalNext=next_vaccine_date??vaccination.next_vaccine_date;
        //Check if date given is in the future
        if(finalDateGiven>getToday())
        {
            return res.status(400).json({error:'Date given cannot be in the future'});
        }
        //Check the order of dates
        if(finalNext<finalDateGiven)
        {
            return res.status(400).json({error:'Next Vaccination date cannot be before given date'});
        }
        if(p_id !== undefined) //if the user entered a pet id
        {
            //check if the pet belongs to the logged-in user
            const pet = await vacc_model.checkPetOwner(p_id, user_id);
            if(!pet)
            {
                return res.status(404).json({error:'Pet was not found'});
            }
        }
        //COALESCE() is a function that returns the first value that is not null
        const result = await vacc_model.updateVacc(vac_name, date_given, next_vaccine_date, p_id, id);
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
        const user_id = req.session.user_id;
        const result = await vacc_model.delVacc(id, user_id);
        if(!result)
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