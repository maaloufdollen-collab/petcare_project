const feeding_model = require('../model/feeding_model');

async function getall (req, res) 
{
  try{
    const feeding = await feeding_model.findall();
    res.json(feeding); //send as a response all the feeding schedules retrieved
}catch(err)
{
    console.error(err);
    res.status(500).json({error:'A database error occured'});
}
}

module.exports = {getall};