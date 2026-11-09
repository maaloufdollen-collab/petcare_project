const pool = require('../config/db');
const appointment_model=require('../model/appointment_model');

async function getall (req, res) 
 {
  try{
    //pool.query is to send SQL query to PostgreSql
    const apps=await appointment_model.findall();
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
        const result=await appointment_model.findAppById(id);
        if(!result)//no id found
        {
            return res.status(404).json({error:'Appointment not found'});
        } 
        res.json(result);//returns the first matching value
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function createApp(req,res)
{ try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {ap_date,reason,status,p_id}=req.body;
        if(!ap_date||!reason||!status||!p_id)//if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
         //Insert in the database table what the user enters
         const new_app=await appointment_model.createApp( ap_date,reason,status || 'Scheduled',p_id);
            res.status(201).json(new_app);//status 201 means created
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }

}

async function deleteApp(req,res)
{
    try{
        const id=req.validatedId;
        const result=await appointment_model.deleteApp(id);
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

module.exports={getall,getById,createApp,deleteApp};