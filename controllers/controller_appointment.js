const appointment_model=require('../model/appointment_model');
const pet_model=require('../model/pet_model');

async function getall (req, res) 
 {
  try{
    //pool.query is to send SQL query to PostgreSql
    const user_id=req.session.user_id;
    const apps=await appointment_model.findall(user_id);
    res.json(apps);//send as a responce all the pets retreived
}catch(err)
{
    res.status(500).json({error:'A database error occured'});
}
}

async function getById(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const result=await appointment_model.findAppById(id,user_id);
        if(!result)//no id found
        {
            return res.status(404).json({error:'Appointment not found'});
        } 
        res.json(result);//returns the first matching value
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByPetId(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const result=await appointment_model.findByPetId(id,user_id);
        res.json(result);
    }catch(err)
    {
        
        res.status(500).json({error:'A database error has occured'});
    }
}

async function createApp(req,res)
{ try{
    const user_id=req.session.user_id;
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {ap_date,reason,status,p_id}=req.body;
        if(!ap_date||!reason||!status||!p_id)//if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
        const pet=await pet_model.findPetById(p_id,user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
         //Insert in the database table what the user enters
         const new_app=await appointment_model.createApp( ap_date,reason,status || 'Scheduled',p_id);
            res.status(201).json(new_app);//status 201 means created
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }

}

async function updateApp(req,res)
{
    try{
        const id=req.validatedId;//validate the id format
       const user_id=req.session.user_id;
        const {ap_date,reason,status}=req.body;
        
        if(ap_date===undefined && reason === undefined && status === undefined)
        {
            return res.status(400).json({error:'No fields to update'});//Bad request 
        }
        //COALESCE() is a function that returns the first value that is not null
        const result=await appointment_model.updateApp(ap_date,reason,status,id,user_id);
        //full_name ?? null means that if full_name has a value use it if not full_name is null
        
        if(!result)
        {
            return res.status(404).json({error:'Appointment not found'});//request not found
        }
        res.json(result);
    }catch(err)
    {
        res.status(500).json({error:'Database error has occured'});
    }
}

async function deleteApp(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const result=await appointment_model.deleteApp(id,user_id);
        if(result.length===0)
        {
            return res.status(404).json({error:'Appointment not found'});
        }
        res.json({message:'Appointment deleted successfully'});
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

module.exports={getall,getById,getByPetId,createApp,updateApp,deleteApp};