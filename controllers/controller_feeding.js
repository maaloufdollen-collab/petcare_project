const feeding_model = require('../model/feeding_model');

async function getall (req, res) 
{
  try{
    const feeding = await feeding_model.findall();
    res.json(feeding); //send as a response all the feeding schedules retrieved
  }catch(err){
    console.error(err);
    res.status(500).json({error:'A database error occured'});
  }
}

async function getByPet(req, res)
{
  try{
    const id = req.validatedId;
    const result = await feeding_model.findByPetId(id);
    res.json(result); //to show all feeding schedules of a certain pet using its id
  }catch(err){
    res.status(500).json({error:'A database error occurred'});
  }
}

async function getBypetName(req,res)
{
  try{
    const name = req.params.p_name;
    const result = await feeding_model.findByPetName(name);
    if(result.length===0) //no feeding schedules found
      {
        return res.status(404).json({error:'Feeding schedule not found'});
      }
    res.json(result); //to show all feeding schedules of a certain pet using its name
  }catch(err){
    res.status(500).json({error:'A database error occured'});
  }
}

async function getById(req,res)
{
  try{
    const id = req.validatedId;
    const result = await feeding_model.findByFeedId(id);
    if(!result) //no id found
      {
        return res.status(404).json({error:'Feeding schedule not found'});
      }
    res.json(result); //returns the first matching value
  }catch(err){
    res.status(500).json({error:'A database error occured'});
  }
}

async function create(req,res)
{
  try{
    //req.body is the data that the user sends 
    //here we are assigning what the user sends to each parameter
    const {food_name, food_type, quantity, feeding_time, quantity_unit, p_id} = req.body;
    if(!food_name || !food_type || !quantity || !feeding_time || !quantity_unit || !p_id) //if the user didnt enter one parameter
    {
      return res.status(400).json({error:'Missing fields'});
    }
    //insert in the database table what the user enters
    const new_feeding_schedule = await feeding_model.createFeed(food_name, food_type, quantity, feeding_time, quantity_unit, p_id);
    res.status(201).json(new_feeding_schedule); //status 201 means created
  }catch(err){
    res.status(500).json({error:'A database error occured'});
  }
}

async function update(req,res)
{
  try{
    const id = req.validatedId; //validate the id format
    const {food_name, food_type, quantity, feeding_time, quantity_unit, p_id} = req.body;
    //if what entered is undefined
    if(food_name===undefined && food_type===undefined && quantity===undefined && feeding_time===undefined && quantity_unit===undefined && p_id===undefined)
    {
      return res.status(400).json({error:'No fields to update'});
    }
    //COALESCE() is a function that returns the first value that is not null
    const result = await feeding_model.updateFeed(food_name, food_type, quantity, feeding_time, quantity_unit, p_id, id);
    if(!result)
    {
      return res.status(404).json({error:'Feeding schedule not found'});
    }
    res.json(result);
  }catch(err){
    res.status(500).json({error:'A database error occured'});
  }
}

async function deleteFeedingSchedule(req,res)
{
  try{
    const id = req.validatedId;
    const result = await feeding_model.delFeed(id);
    if(result.length===0)
    {
      return res.status(404).json({error:'Feeding schedule not found'});
    }
    res.json({message:'Feeding schedule deleted successfully'});
  }catch(err){
    console.error(err);
    res.status(500).json({error:'Database error'});
  }
}

module.exports = {getall, getByPet, getBypetName, getById, create, update, deleteFeedingSchedule};