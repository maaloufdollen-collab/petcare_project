const pet_model=require('../model/pet_model');

async function getall (req, res) 
 {
  try{
    //pool.query is to send SQL query to PostgreSql
    const user_id=req.session.user_id;
    const pets=await pet_model.findall(user_id);
    res.json(pets);//send as a response all the pets retrieved
}catch(err)
{
    res.status(500).json({error:'A database error occured'});
}
}

async function getByUser(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;

        if(id!=Number(user_id))//the id is different then the user who logged in
        {
            return res.status(403).json({error:'Access denied'});
        }
        const result= await pet_model.findPetsByUser(id,user_id);
        res.json(result);
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getById(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;

        const result=await pet_model.findPetById(id,user_id);
        if(!result)//no id found
        {
            return res.status(404).json({error:'Pet not found'});
        } 
        res.json(result);//returns the first matching value
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByname(req,res)
{
    try{
        const name=req.query.name;
        const user_id=req.session.user_id;
        if(!name||!name.trim())
        {
            return res.status(400).json({error:'Pet name is required'});
        }

        const result=await pet_model.findPetByName(name.trim(),user_id);
        if(!result)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        res.json(result);
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByuserName(req,res)
{
    try{
        const name=req.params.full_name;
        const user_id=req.session.user_id;

        const result=await pet_model.findPetByUserName(name,user_id);
        if(result.length===0)//no pets found
        {
            return res.status(404).json({error:'Pet not found'});
        }
        res.json(result);//user might have multiple pets that's why we wrote .rows and not .rows[0]
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}
async function showProfile(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const pet=await pet_model.findPetById(id,user_id);

        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        return res.json(pet);
    }catch(err)
    {
        console.error(err);
        return res.status(500).json({error:'Sevrer error'});
    }
}

async function create(req,res) {
    try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const user_id=req.session.user_id;
        const {p_name,breed,species,birthday,gender,weight}=req.body;
        if(!p_name||!breed||!species||!birthday||!gender||weight==null)//if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
         //Insert in the database table what the user enters
         const new_pet=await pet_model.createPet(p_name,breed,species,birthday,gender,weight,user_id);
            res.status(201).json(new_pet);//status 201 means created
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function update(req,res)
{
    try{
        const id=req.validatedId;//validate the id format
        const user_id=req.session.user_id;
        const {p_name,breed,species,birthday,gender,weight}=req.body;

        //what entered is undefined
        if(p_name===undefined && breed === undefined && species===undefined && birthday === undefined && gender ===undefined && weight ===undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        //COALESCE() is a function that returns the first value that is not null
        const result=await pet_model.updatePet(p_name,breed,species,birthday,gender,weight,id,user_id);
        //p_name ?? null => that if p_name has a value use this value if not its equal to null

        if(!result)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        res.json(result);
    }catch(err)
    {
        res.status(500).json({error:'Database error has occured'});
    }
}

async function calculateAge(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const result=await pet_model.calculatePetAge(id,user_id);
        
        if(!result)
        {
           return res.status(404).json({error:'Pet not found'});
        }

        res.json(result);
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function PetLifeStage(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;

        const pet=await pet_model.findPetLifeStage(id,user_id);

        if(!pet)
        {
           return res.status(404).json({error:'Pet not found'});
        }

        const age=pet.age;
        const species=pet.species.toLowerCase();
        let life_stage;
        if(species==='dog')
        {
            if(age<1)
                life_stage='Puppy';
            else if(age<7)
                life_stage='Adult';
            else life_stage='Senior';
        }
        else if(species==='cat')
        {
            if(age<1)
                life_stage='Kitten';
            else if(age<11)
                life_stage='Adult';
            else life_stage='Senior';
        }
        else{
            life_stage='Not classified';
        }
        res.json({...pet,life_stage:life_stage});//life_stage:life_stage first one is the name the second one is the variable stored "Senior"etc
        //...pet spread operator it includes all the propeties from pet object
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function deletePet(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;

        const result=await pet_model.delPet(id,user_id);
        if(result.length===0)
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
module.exports={getall, getByUser, getById,getByname, getByuserName,showProfile, create, update,calculateAge,PetLifeStage,deletePet};