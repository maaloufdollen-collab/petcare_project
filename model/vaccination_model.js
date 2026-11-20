const pool = require('../config/db');

async function findAll(user_id)
{
     const vaccinations = await pool.query(`SELECT v.v_id, v.vac_name, TO_CHAR(v.date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(v.next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, v.p_id FROM "vaccination" v JOIN "pets" p ON v.p_id = p.p_id WHERE p.user_id=$1`, [user_id]);
     return vaccinations.rows;
}

async function findByPetId(id, user_id)
{
     const result = await pool.query(`SELECT v.v_id, v.vac_name, TO_CHAR(v.date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(v.next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, v.p_id FROM "vaccination" v JOIN "pets" p ON v.p_id = p.p_id WHERE p.p_id=$1 AND p.user_id=$2`, [id, user_id]);
     return result.rows; //to show all vaccinations of a certain pet using its id
}

async function findByVaccId(id, user_id)
{
     const result = await pool.query(`SELECT v.v_id, v.vac_name, TO_CHAR(v.date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(v.next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, v.p_id FROM "vaccination" v JOIN "pets" p ON v.p_id = p.p_id WHERE v.v_id=$1 AND p.user_id=$2`, [id, user_id]);
     return result.rows[0];
}

async function findByPetName(name, user_id)
{
     const result = await pool.query(`SELECT v.v_id, v.vac_name, TO_CHAR(v.date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(v.next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, v.p_id FROM "vaccination" v JOIN "pets" p ON v.p_id = p.p_id WHERE p.p_name=$1 AND p.user_id=$2`, [name, user_id]);
     return result.rows;
}

async function createVacc(vac_name, date_given, next_vaccine_date, p_id)
{
     const new_vaccination = await pool.query(`INSERT INTO "vaccination" (vac_name, date_given, next_vaccine_date, p_id) VALUES ($1,$2,$3,$4) RETURNING v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id`, [vac_name, date_given, next_vaccine_date, p_id]);
     return new_vaccination.rows[0];
}

async function updateVacc(vac_name, date_given, next_vaccine_date, p_id, id)
{
     const result = await pool.query(`UPDATE "vaccination" SET vac_name=COALESCE($1, vac_name), date_given=COALESCE($2, date_given), next_vaccine_date=COALESCE($3, next_vaccine_date), p_id=COALESCE($4, p_id) WHERE v_id=$5 RETURNING v_id, vac_name, TO_CHAR(date_given,'YYYY-MM-DD') AS date_given, TO_CHAR(next_vaccine_date,'YYYY-MM-DD') AS next_vaccine_date, p_id`, [vac_name ?? null, date_given ?? null, next_vaccine_date ?? null, p_id ?? null, id]);
     //vac_name ?? null => that if vac_name has a value use this value if not its equal to null
     return result.rows[0];
}

async function delVacc(id, user_id)
{
     const result = await pool.query(`DELETE FROM "vaccination" v USING "pets" p WHERE v.p_id = p.p_id AND v.v_id=$1 AND p.user_id=$2 RETURNING v.v_id`, [id, user_id]);
     return result.rows[0];
}

async function checkPetOwner(p_id, user_id)
{
     const check = await pool.query(`SELECT p_id FROM "pets" WHERE p_id=$1 AND user_id=$2`, [p_id, user_id]);
     return check.rows[0];
}

module.exports={findAll, findByPetId, findByVaccId, findByPetName, createVacc, updateVacc, delVacc, checkPetOwner};