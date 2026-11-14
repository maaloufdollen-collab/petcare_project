const medication_model=require('../model/medication_model');

async function getall(req,res)
{
    try{
        const med=await medication_model.findall();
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
        const result=await medication_model.findById(id);
        
        if(result.length===0)
        {
            return res.status(404).json({error:'A database error occured'});
        }
        res.json(result);
    }
    catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}

async function create(req,res)
{
    try{
        const{med_name,dosage,times_per_day,start_date,end_date,dosage_unit,p_id}=req.body;
        if(!med_name||dosage===null||times_per_day===null||!start_date||!end_date||!dosage_unit||p_id===null)
        {
           return res.status(400).json({error:'Missing fields'});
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
        const {med_name, dosage,times_per_day,start_date,end_date,dosage_unit, p_id} = req.body;
        //if what entered is undefined
        if(med_name===undefined && dosage===undefined && times_per_day===undefined && start_date===undefined && end_date===undefined &&dosage_unit===undefined&& p_id===undefined)
        {
          return res.status(400).json({error:'No fields to update'});
        }
        //COALESCE() is a function that returns the first value that is not null
        const result = await medication_model.updateMed(med_name, dosage, times_per_day, start_date,end_date,dosage_unit, p_id, id);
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
        const result = await medication_model.delMed(id);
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

module.exports={getall,getById,create,updateMed,deleteMedication};