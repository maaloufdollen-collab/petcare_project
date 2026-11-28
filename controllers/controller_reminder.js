const reminder_model=require('../model/reminder_model');

async function getall (req, res) 
 {
  try{
    //pool.query is to send SQL query to PostgreSql
    const user_id=req.session.user_id;
    const reminder=await reminder_model.findall(user_id);
    res.json(reminder);//send as a response all the pets retrieved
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
                const result= await reminder_model.findReminderById(id,user_id);

                if(!result)
                {
                    return res.status(404).json({error:'Reminder not found'});
                }
               
                res.json(result);

    }
    catch(err)
    {
         res.status(500).json({error:'A database error occured'});
    }
}
async function getBystatus(req,res)
{
    try{
        const user_id=req.session.user_id;
        const status=req.query.status;
        if(!status)
        {
            return res.status(400).json({error:'Missing status'});
        }
        if(!['Pending','Completed','Cancelled'].includes(status))
        {
            return res.status(400).json({error:'Invalid status'});
        }
        const result=await reminder_model.findReminderByStatus(status,user_id);
        res.json(result);
    }
    catch(err)
    {
        res.status(500).json({error:'A database error occurred'});
    }
}
async function getUpcoming(req,res)
{
    try{
        const user_id=req.session.user_id;
        const result=await reminder_model.findUpcoming(user_id);
        res.json(result);
    }
    catch(err)
    {
        res.status(500).json({error:'A database error occurred'});
    }
}
async function create(req,res)
{
    try{
            //req.body is the data that the user sends 
            //here we are assigning what the user sends to each parameter
            const user_id=req.session.user_id;
            const {r_reason,r_date,status,message}=req.body;
            if(!r_reason||!r_date||!status||!message)//if the user didnt enter one parameter
            {
                return res.status(400).json({error:'Missing fields'});
            }
             if(!['Pending','Completed','Cancelled'].includes(status))
            {
            return res.status(400).json({error:'Invalid status'});
            }

             const new_reminder=await reminder_model.createReminder(r_reason,r_date,status,message,user_id);
                res.status(201).json(new_reminder);//status 201 means created
        }catch(err)
        {
            res.status(500).json({error:'A database error occured'});
        }
}

async function updateReminder(req,res)
{
    try{
        const id=req.validatedId;//validate the id format
        const user_id=req.session.user_id;
        const {r_reason,r_date,status,message}=req.body;

        //what entered is undefined
        if(r_reason===undefined && r_date === undefined && status===undefined && message === undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        if(status!==undefined && !['Pending','Completed','Cancelled'].includes(status))
        {
            return res.status(400).json({error:'Invalid status'});
        }
        //COALESCE() is a function that returns the first value that is not null
        const result=await reminder_model.updateReminder(r_reason,r_date,status,message,id,user_id);
        //p_name ?? null => that if p_name has a value use this value if not its equal to null

        if(!result)
        {
            return res.status(404).json({error:'Reminder not found'});
        }
        res.json(result);
    }catch(err)
    {
        res.status(500).json({error:'Database error has occured'});
    }
}
async function deleteReminder(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;

        const result=await reminder_model.delReminder(id,user_id);
        if(result.length===0)
        {
            return res.status(404).json({error:'Reminder not found'});
        }
        res.json({message:'Reminder deleted successfully'});
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}
async function generateAutomaticReminders(req, res)
{
    try
    {
        const user_id = req.session.user_id;
        // Generate reminders for the logged-in user
        await reminder_model.generateReminders(user_id);
        // Retrieve all pending reminders
        const reminders =await reminder_model.findReminderByStatus('Pending',user_id);
        res.json(reminders);
    }
    catch(err)
    {
        console.error(err);
        res.status(500).json({ error: 'Unable to generate reminders'});
    }
}

module.exports={getall,getById,getBystatus,getUpcoming,create,updateReminder,deleteReminder,generateAutomaticReminders};