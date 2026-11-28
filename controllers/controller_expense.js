const expenseModel=require('../model/expense_model');

async function getall (req, res) 
{
  try{
    const user_id=req.session.user_id;
    const exp= await expenseModel.findall(user_id);
    res.json(exp); 
  }catch(err){
    console.error(err);
    res.status(500).json({error:'A database error occured'});
  }
}

async function getById(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const result=await expenseModel.findExpById(id,user_id);
        if(!result)//no id found
        {
            return res.status(404).json({error:'Expense not found'});
        } 
        res.json(result);//returns the first matching value
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getBypetName(req,res)
{
  try{
    const name = req.params.p_name;
    const user_id=req.session.user_id;
    const result = await expenseModel.findBypetName(name,user_id);
    if(result.length===0) //no feeding schedules found
      {
        return res.status(404).json({error:'Expense not found'});
      }
    res.json(result); //to show all feeding schedules of a certain pet using its name
  }catch(err){
    res.status(500).json({error:'A database error occured'});
  }
}

async function getByPet(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const pet=await expenseModel.CheckPetOwner(id,user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        const result=await expenseModel.findExpByPetId(id,user_id);
        res.json(result);
        }catch(err)
        {
            res.status(500).json({error:'A database error has occured'});
        }

}

async function createExp(req,res)
{ try{
    const user_id=req.session.user_id;
       
        const {expense_type,amount,expense_date,description,p_id}=req.body;
        if(!expense_type||amount==null||!expense_date||!description||!p_id)//if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
         if(!Number.isFinite(Number(amount)) || Number(amount)<=0)
        {
            return res.status(400).json({error:'Amount must be greater than zero'});
        }
        const pet=await expenseModel.CheckPetOwner(p_id,user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
         //Insert in the database table what the user enters
         const new_exp=await expenseModel.createExpense(expense_type,amount,expense_date,description,p_id);
        res.status(201).json(new_exp);//status 201 means created
    }catch(err)
    {
        res.status(500).json({error:'A database error occured'});
    }
}
async function updateExp(req,res)
{
    try{
        const id=req.validatedId;//validate the id format
       const user_id=req.session.user_id;
        const {expense_type,amount,expense_date,description}=req.body;
        
        if(expense_type===undefined && amount=== undefined && expense_date === undefined && description === undefined)
        {
            return res.status(400).json({error:'No fields to update'});//Bad request 
        }
          if(amount!==undefined &&(!Number.isFinite(Number(amount)) || Number(amount)<=0))
        {
            return res.status(400).json({error:'Amount must be greater than zero'});
        }
        //COALESCE() is a function that returns the first value that is not null
        const result=await expenseModel.updateExpense(expense_type,amount,expense_date,description,id,user_id);
        //full_name ?? null means that if full_name has a value use it if not full_name is null
        if(!result)
        {
            return res.status(404).json({error:'Expense not found'});//request not found
        }
        res.json(result);
    }catch(err)
    {
        res.status(500).json({error:'Database error has occured'});
    }
}

async function deleteExp(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const result=await expenseModel.deleteExpense(id,user_id);
        if(!result)
        {
            return res.status(404).json({error:'Expense not found'});
        }
        res.json({message:'Expense deleted successfully'});
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

async function getTotal(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const pet=await expenseModel.CheckPetOwner(id,user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        const total=await expenseModel.getTotalExpenses(id,user_id);
        res.json(total);
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'A database error occurred'});
    }
}

async function getMonthly(req,res)
{
    try{
        const id=req.validatedId;
        const user_id=req.session.user_id;
        const pet=await expenseModel.CheckPetOwner(id,user_id);
        if(!pet)
        {
            return res.status(404).json({error:'Pet not found'});
        }
        const total=await expenseModel.getMonthlyExpenses(id,user_id);
        res.json(total);
    }catch(err)
    {
        console.error(err);
        res.status(500).json({error:'A database error occurred'});
    }
}

module.exports={getall,getById,getByPet,getBypetName,getTotal,getMonthly,createExp,updateExp,deleteExp}