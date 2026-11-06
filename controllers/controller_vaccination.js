const pool = require('../config/db');

async function getall(req, res)
{
    try{
        //pool.query is to send SQL query to PostgreSql
        const vaccinations = await pool.query(`SELECT v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id FROM "vaccination"`);
        res.json(vaccinations.rows); //send as a responce all the vaccinations retreived
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getByPet(req, res)
{
    try{
        const id = req.validatedId;
        const result = await pool.query(`SELECT v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id FROM "vaccination" WHERE p_id=$1`, [id]);
        res.json(result.rows); //to show all vaccinations of a certain pet using its id
    }catch(err){
        res.status(500).json({error:'A database error occurred'});
    }
}

async function getById(req,res)
{
    try{
        const id = req.validatedId;
        const result = await pool.query(`SELECT v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id FROM "vaccination" WHERE v_id=$1`, [id]);
        if(result.rows.length===0) //no id found
        {
            return res.status(404).json({error:'Vaccination not found'});
        }
        res.json(result.rows[0]); //returns the first matching value
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function getBypetName(req,res)
{
    try{
        const name = req.params.p_name;
        const result = await pool.query('SELECT "vaccination".* FROM "vaccination" JOIN "pets" ON "vaccination".p_id = "pets".p_id WHERE "pets".p_name=$1', [name]);
        if(result.rows.length===0) //no vaccinations found
        {
            return res.status(404).json({error:'Vaccination not found'});
        }
        res.json(result.rows); //to show all vaccinations of a certain pet using its name
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function create(req,res)
{
    try{
        //req.body is the data that the user sends 
        //here we are assigning what the user sends to each parameter
        const {vac_name, date_given, next_vaccine_date, p_id} = req.body;
        if(!vac_name || !date_given || !next_vaccine_date || !p_id) //if the user didnt enter one parameter
        {
            return res.status(400).json({error:'Missing fields'});
        }
        //insert in the database table what the user enters
        const new_vaccination = await pool.query(`INSERT INTO "vaccination" (vac_name, date_given, next_vaccine_date, p_id) VALUES ($1,$2,$3,$4) RETURNING v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id`, [vac_name, date_given, next_vaccine_date, p_id]);
        res.status(201).json(new_vaccination.rows[0]); //status 201 means created
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function update(req,res)
{
    try{
        const id = req.validatedId; //validate the id format
        const {vac_name, date_given, next_vaccine_date, p_id} = req.body;
        //if what entered is undefined
        if(vac_name===undefined && date_given===undefined && next_vaccine_date===undefined && p_id===undefined)
        {
            return res.status(400).json({error:'No fields to update'});
        }
        //COALESCE() is a function that returns the first value that is not null
        const result = await pool.query(`UPDATE "vaccination" SET vac_name=COALESCE($1, vac_name), date_given=COALESCE($2, date_given), next_vaccine_date=COALESCE($3, next_vaccine_date), p_id=COALESCE($4, p_id) WHERE v_id=$5 RETURNING v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id`, [vac_name ?? null, date_given ?? null, next_vaccine_date ?? null, p_id ?? null, id]);
        //vac_name ?? null => that if vac_name has a value use this value if not its equal to null
        if(result.rows.length===0)
        {
            return res.status(404).json({error:'Vaccination not found'});
        }
        res.json(result.rows[0]);
    }catch(err){
        res.status(500).json({error:'A database error occured'});
    }
}

async function deleteVaccination(req,res)
{
    try{
        const id = req.validatedId;
        const result = await pool.query(`DELETE FROM "vaccination" WHERE v_id=$1 RETURNING v_id`, [id]); //[id] at the end it means that the first value entered is id
        if(result.rows.length===0)
        {
            return res.status(404).json({error:'Vaccination not found'});
        }
        res.json({message:'Vaccination deleted successfully'});
    }catch(err){
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

module.exports = {getall, getByPet, getById, getBypetName, create, update, deleteVaccination};