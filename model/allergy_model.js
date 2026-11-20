const pool = require('../config/db');

async function findAll(user_id)
{
    const allergies = await pool.query(`SELECT a.al_id, a.al_name, a.al_type, a.severity, a.p_id FROM "allergies" a JOIN "pets" p ON a.p_id = p.p_id WHERE p.user_id=$1`, [user_id]);
    return allergies.rows;
}

async function findByPetId(id, user_id)
{
    const result = await pool.query(`SELECT a.al_id, a.al_name, a.al_type, a.severity, a.p_id FROM "allergies" a JOIN "pets" p ON a.p_id = p.p_id WHERE p.p_id=$1 AND p.user_id=$2`, [id, user_id]);
    return result.rows; //to show all allergies of a certain pet using its id
}

async function findByAlId(id, user_id)
{
    const result = await pool.query(`SELECT a.al_id, a.al_name, a.al_type, a.severity, a.p_id FROM "allergies" a JOIN "pets" p ON a.p_id = p.p_id WHERE a.al_id=$1 AND p.user_id=$2`, [id, user_id]);
    return result.rows[0];
}

async function findByPetName(name, user_id)
{
    const result = await pool.query(`SELECT a.al_id, a.al_name, a.al_type, a.severity, a.p_id FROM "allergies" a JOIN "pets" p ON a.p_id = p.p_id WHERE p.p_name=$1 AND p.user_id=$2`, [name, user_id]);
    return result.rows;
}

async function createAl(al_name, al_type, severity, p_id)
{
    const new_allergy = await pool.query(`INSERT INTO "allergies" (al_name, al_type, severity, p_id) VALUES ($1,$2,$3,$4) RETURNING al_id, al_name, al_type, severity, p_id`, [al_name, al_type, severity, p_id]);
    return new_allergy.rows[0];
}

async function updateAl(al_name, al_type, severity, p_id, id)
{
    const result = await pool.query(`UPDATE "allergies" SET al_name=COALESCE($1, al_name), al_type=COALESCE($2, al_type), severity=COALESCE($3, severity), p_id=COALESCE($4, p_id) WHERE al_id=$5 RETURNING al_id, al_name, al_type, severity, p_id`, [al_name ?? null, al_type ?? null, severity ?? null, p_id ?? null, id]);
    //al_name ?? null => that if al_name has a value use this value if not its equal to null
    return result.rows[0];
}

async function delAl(id, user_id)
{
    const result = await pool.query(`DELETE FROM "allergies" a USING "pets" p WHERE a.p_id = p.p_id AND a.al_id=$1 AND p.user_id=$2 RETURNING a.al_id`, [id, user_id]);
    return result.rows[0];
}

async function checkPetOwner(p_id, user_id)
{
    const check = await pool.query(`SELECT p_id FROM "pets" WHERE p_id=$1 AND user_id=$2`, [p_id, user_id]);
    return check.rows[0];
}

module.exports = {findAll, findByPetId, findByAlId, findByPetName, createAl, updateAl, delAl, checkPetOwner};