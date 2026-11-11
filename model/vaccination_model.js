const pool = require('../config/db');

async function findAll()
{
     const vaccinations = await pool.query(`SELECT v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id FROM "vaccination"`);
     return vaccinations.rows;
}

async function findByPetId(id)
{
     const result = await pool.query(`SELECT v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id FROM "vaccination" WHERE p_id=$1`, [id]);
     return result.rows; //to show all vaccinations of a certain pet using its id
}

async function findByVaccId(id)
{
     const result = await pool.query(`SELECT v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id FROM "vaccination" WHERE v_id=$1`, [id]);
     return result.rows[0];
}

async function findByPetName(name)
{
    const result = await pool.query(`SELECT "vaccination".v_id, "vaccination".vac_name, TO_CHAR("vaccination".date_given,'YYYY-MM-DD') AS date_given, TO_CHAR("vaccination".next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, "vaccination".p_id FROM "vaccination" JOIN "pets" ON "vaccination".p_id = "pets".p_id WHERE "pets".p_name=$1`, [name]);
    return result.rows;
}

async function createVacc(vac_name,date_given,next_vaccine_date,p_id)
{
      const new_vaccination = await pool.query(`INSERT INTO "vaccination" (vac_name, date_given, next_vaccine_date, p_id) VALUES ($1,$2,$3,$4) RETURNING v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id`, [vac_name, date_given, next_vaccine_date, p_id]);
      return new_vaccination.rows[0];
}

async function updateVacc(vac_name,date_given,next_vaccine_date,p_id,id) {
     const result = await pool.query(`UPDATE "vaccination" SET vac_name=COALESCE($1, vac_name), date_given=COALESCE($2, date_given), next_vaccine_date=COALESCE($3, next_vaccine_date), p_id=COALESCE($4, p_id) WHERE v_id=$5 RETURNING v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id`, [vac_name ?? null, date_given ?? null, next_vaccine_date ?? null, p_id ?? null, id]);
        //vac_name ?? null => that if vac_name has a value use this value if not its equal to null
     return result.rows[0];
}

async function delVacc(id)
{
     const result = await pool.query(`DELETE FROM "vaccination" WHERE v_id=$1 RETURNING v_id`, [id]); //[id] at the end it means that the first value entered is id
     return result.rows[0];
}

module.exports={findAll, findByPetId, findByVaccId, findByPetName, createVacc, updateVacc, delVacc};