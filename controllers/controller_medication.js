const medication_model=require('../model/medication_model');

async function getall(req,res)
{
    try{
        const user_id=req.session.user_id;
        const med=await medication_model.findall(user_id);
        res.json(med);
    }
    catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function getById(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;

        const result=await medication_model.findById(id,user_id);
        
        if(!result)
        {
            return res.status(404).json({error:'Medication not found'});
        }
        res.json(result);
    }
    catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByPetId(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;

        const pet=await medication_model.checkPetOwner(id,user_id);
        if(!pet)
        {
            returnres.status(404).json({error:'Pet not found'});
        }
        const result=await medication_model.findByPetId(id,user_id);
        
       
        res.json(result);
    }catch(err)
    {
        res.status(500).json({error:'A database error ocurred'});
    }
}

async function getByPetName(req,res)
{
    try{
        const p_name=req.params.p_name;
        //if two different users have the same pet name so it wont give both
        const user_id=req.session.user_id;

        const result=await medication_model.findByPetName(p_name,user_id);
        if(result.length===0)
        {
            return res.status(404).json({error:'Medication belonging to this pet name was not found'});
        }
        res.json(result);
    }catch(err)
    {
        res.status(500).json({error:'A database error has ocurred'});
    }
}

async function create(req,res)
{
    try{
        const user_id = req.session.user_id;
    
        const{med_name,dosage,times_per_day,start_date,end_date,dosage_unit,p_id}=req.body;

        if(!med_name||dosage==null||times_per_day==null||!start_date||!end_date||!dosage_unit||p_id==null)
        {
           return res.status(400).json({error:'Missing fields'});
        }
        //Check if the pet belongs to the logged-in user
        const pet=await medication_model.checkPetOwner(p_id,user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet was not found'});
        }
        const result=await medication_model.createMed(med_name,dosage,times_per_day,start_date,end_date,dosage_unit,p_id);
        res.status(201).json(result);
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'A database error occured'});
    }
}

async function updateMed(req,res) {
    try{
        const id = req.validatedId; //validate the id format
        const user_id=req.session.user_id;

        const {med_name, dosage,times_per_day,start_date,end_date,dosage_unit, p_id} = req.body;
        //if what entered is undefined
        if(med_name===undefined && dosage===undefined && times_per_day===undefined && start_date===undefined && end_date===undefined &&dosage_unit===undefined&& p_id===undefined)
        {
          return res.status(400).json({error:'No fields to update'});
        }
        //Checks if the medication belongs to the pet whom owner logged in 
        const medication=await medication_model.findById(id,user_id);
        if(!medication)
        {
            return res.status(404).json({error:'Medication was not found'});
        }
         if(p_id !== undefined)//if the user entered a pet id
        {
            const pet = await medication_model.checkPetOwner(p_id,user_id);//if pet id was found we check if the logged in user is it's owner
            if(!pet)
            {
                return res.status(404).json({error:'Pet not found'});
            }
        }
        
        const result = await medication_model.updateMed(med_name, dosage, times_per_day, start_date,end_date,dosage_unit, p_id, id);
        //we check if the update updated the medication for eg if i deleted the medication 10 then i forgot and wanted to update something about medication 10
        if(!result)
        {
          return res.status(404).json({error:'Medication not found'});
        }
        res.json(result);
      }catch(err){
        res.status(500).json({error:'A database error occured'});
      }
}

async function deleteMedication(req,res)
{
    try{
        const id = req.validatedId;
        const user_id=req.session.user_id;

        const result = await medication_model.delMed(id,user_id);
        if(!result)
        {
          return res.status(404).json({error:'Medication not found'});
        }
        res.json({message:'Medication deleted successfully'});
      }catch(err){
        console.error(err);
        res.status(500).json({error:'Database error'});
      }
}

module.exports={getall,getById,getByPetId,getByPetName,create,updateMed,deleteMedication};