const vet_model = require('../model/veterinarian_model');

async function getall(req, res)
{
    try{
        const vets = await vet_model.findAll();
        res.json(vets); //send as a response all the vets retrieved
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getById(req, res)
{
    try{
        const id = req.validatedId;
        const result = await vet_model.findById(id);
        if(!result)
        {
            return res.status(404).json({error:'Veterinarian not found'});
        }
        res.json(result); //find the vet by its id
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function create(req, res)
{
    try{
        const {vet_name, phone, email, clinic_name, address} = req.body;
        if(!vet_name || !phone || !email || !clinic_name || !address) //all fields are required
        {
            return res.status(400).json({error:'Missing fields'});
        }
        const new_vet = await vet_model.createVet(vet_name, phone, email, clinic_name, address);
        res.status(201).json(new_vet);
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function update(req, res)
{
    try{
        const id = req.validatedId;
        const {vet_name, phone, email, clinic_name, address} = req.body;
        if(vet_name===undefined && phone===undefined && email===undefined && clinic_name===undefined && address===undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        const vet = await vet_model.findById(id);
        if(!vet)
        {
            return res.status(404).json({error:'Veterinarian was not found'});
        }
        const result = await vet_model.updateVet(vet_name, phone, email, clinic_name, address, id);
        if(!result)
        {
            return res.status(404).json({error:'Veterinarian not found'});
        }
        res.json(result);
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function deleteVet(req, res)
{
    try{
        const id = req.validatedId;
        const result = await vet_model.delVet(id);
        if(!result)
        {
            return res.status(404).json({error:'Veterinarian not found'});
        }
        res.json({message:'Veterinarian deleted successfully'});
    }catch(err){
        console.error(err);

         if(err.code === '23503')
        {
            return res.status(409).json({error:'Cannot delete this veterinarian because they are associated with existing medical records'});
        }
        res.status(500).json({error:'Database error'});
    }
}

module.exports = {getall, getById, create, update, deleteVet};