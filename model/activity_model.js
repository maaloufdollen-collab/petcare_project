const pool = require('../config/db');

async function findAll(user_id)
{
    const activities = await pool.query(`SELECT a.act_id, a.act_type, TO_CHAR(a.act_date,'YYYY-MM-DD') AS act_date, TO_CHAR(a.act_time, 'HH24:MI') AS act_time, a.duration, a.p_id FROM "activities" a JOIN "pets" p ON a.p_id = p.p_id WHERE p.user_id=$1 ORDER BY a.act_date DESC, a.act_time DESC`, [user_id]);
    return activities.rows;
}

async function findByPetId(id, user_id)
{
    const result = await pool.query(`SELECT a.act_id, a.act_type, TO_CHAR(a.act_date,'YYYY-MM-DD') AS act_date, TO_CHAR(a.act_time, 'HH24:MI') AS act_time, a.duration, a.p_id FROM "activities" a JOIN "pets" p ON a.p_id = p.p_id WHERE p.p_id=$1 AND p.user_id=$2 ORDER BY a.act_date DESC, a.act_time DESC`, [id, user_id]);
    return result.rows; //to show all activities of a certain pet using its id
}

async function findByActId(id, user_id)
{
    const result = await pool.query(`SELECT a.act_id, a.act_type, TO_CHAR(a.act_date,'YYYY-MM-DD') AS act_date, TO_CHAR(a.act_time, 'HH24:MI') AS act_time, a.duration, a.p_id FROM "activities" a JOIN "pets" p ON a.p_id = p.p_id WHERE a.act_id=$1 AND p.user_id=$2`, [id, user_id]);
    return result.rows[0];
}

async function findByPetName(name, user_id)
{
    const result = await pool.query(`SELECT a.act_id, a.act_type, TO_CHAR(a.act_date,'YYYY-MM-DD') AS act_date, TO_CHAR(a.act_time, 'HH24:MI') AS act_time, a.duration, a.p_id FROM "activities" a JOIN "pets" p ON a.p_id = p.p_id WHERE p.p_name=$1 AND p.user_id=$2 ORDER BY a.act_date DESC, a.act_time DESC`, [name, user_id]);
    return result.rows;
}

async function createAct(act_type, act_date, act_time, duration, p_id)
{
    const new_activity = await pool.query(`INSERT INTO "activities" (act_type, act_date, act_time, duration, p_id) VALUES ($1,$2,$3,$4,$5) RETURNING act_id, act_type, TO_CHAR(act_date,'YYYY-MM-DD') AS act_date, TO_CHAR(act_time, 'HH24:MI') AS act_time, duration, p_id`, [act_type, act_date, act_time, duration, p_id]);
    return new_activity.rows[0];
}

async function updateAct(act_type, act_date, act_time, duration, p_id, id)
{
    const result = await pool.query(`UPDATE "activities" SET act_type=COALESCE($1, act_type), act_date=COALESCE($2, act_date), act_time=COALESCE($3, act_time), duration=COALESCE($4, duration), p_id=COALESCE($5, p_id) WHERE act_id=$6 RETURNING act_id, act_type, TO_CHAR(act_date,'YYYY-MM-DD') AS act_date, TO_CHAR(act_time, 'HH24:MI') AS act_time, duration, p_id`, [act_type ?? null, act_date ?? null, act_time ?? null, duration ?? null, p_id ?? null, id]);
    //act_type ?? null => that if act_type has a value use this value if not its equal to null
    return result.rows[0];
}

async function delAct(id, user_id)
{
    const result = await pool.query(`DELETE FROM "activities" a USING "pets" p WHERE a.p_id = p.p_id AND a.act_id=$1 AND p.user_id=$2 RETURNING a.act_id`, [id, user_id]);
    return result.rows[0];
}

async function checkPetOwner(p_id, user_id)
{
    const check = await pool.query(`SELECT p_id FROM "pets" WHERE p_id=$1 AND user_id=$2`, [p_id, user_id]);
    return check.rows[0];
}

module.exports = {findAll, findByPetId, findByActId, findByPetName, createAct, updateAct, delAct, checkPetOwner};