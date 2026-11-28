const pool = require('../config/db');

async function findall(user_id)
{
    const feeding = await pool.query(`SELECT f.sc_id, f.food_name, f.food_type,f.quantity,TO_CHAR(f.feeding_time, 'HH24:MI') AS feeding_time,f.quantity_unit, f.p_id FROM "feeding_schedule" f JOIN "pets" p ON f.p_id = p.p_id WHERE p.user_id=$1 ORDER BY f.feeding_time ASC`,[user_id]);
    return feeding.rows; 
}

async function findByPetId(id,user_id)
{
    const result = await pool.query(`SELECT f.sc_id, f.food_name, f.food_type, f.quantity, TO_CHAR(f.feeding_time, 'HH24:MI') AS feeding_time, f.quantity_unit, f.p_id FROM "feeding_schedule" f JOIN "pets" p ON f.p_id=p.p_id WHERE f.p_id=$1 AND p.user_id=$2 ORDER BY f.feeding_time ASC`, [id,user_id]);
    return result.rows;
}

async function findByPetName(name,user_id)
{
    const result = await pool.query(`SELECT f.sc_id, f.food_name, f.food_type, f.quantity, TO_CHAR(f.feeding_time, 'HH24:MI') AS feeding_time, f.quantity_unit,f.p_id FROM "feeding_schedule" f JOIN "pets" p ON f.p_id = p.p_id WHERE p.p_name=$1 AND p.user_id=$2 ORDER BY f.feeding_time ASC`, [name,user_id]);
    return result.rows;
}

async function findByFeedId(id,user_id)
{
    const result = await pool.query(`SELECT f.sc_id, f.food_name, f.food_type, f.quantity, TO_CHAR(f.feeding_time, 'HH24:MI') AS feeding_time, f.quantity_unit, f.p_id FROM "feeding_schedule" f JOIN "pets" p ON f.p_id=p.p_id WHERE f.sc_id=$1 AND p.user_id=$2`, [id,user_id]);
    return result.rows[0];
}

async function createFeed(food_name, food_type, quantity, feeding_time, quantity_unit, p_id)
{
    const new_feeding_schedule = await pool.query(`INSERT INTO "feeding_schedule" (food_name, food_type, quantity, feeding_time, quantity_unit, p_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING sc_id, food_name, food_type, quantity, TO_CHAR(feeding_time, 'HH24:MI') AS feeding_time, quantity_unit, p_id`, [food_name, food_type, quantity, feeding_time, quantity_unit, p_id]);
    return new_feeding_schedule.rows[0];
}

async function updateFeed(food_name, food_type, quantity, feeding_time, quantity_unit, p_id, id,user_id)
{
    const result = await pool.query(`UPDATE "feeding_schedule" f SET food_name=COALESCE($1,f.food_name), food_type=COALESCE($2,f.food_type), quantity=COALESCE($3,f.quantity), feeding_time=COALESCE($4,f.feeding_time), quantity_unit=COALESCE($5,f.quantity_unit), p_id=COALESCE($6,f.p_id) FROM "pets" p WHERE f.p_id=p.p_id AND f.sc_id=$7 AND p.user_id=$8 AND EXISTS(SELECT 1 FROM "pets" pt WHERE pt.p_id=COALESCE($6,f.p_id) AND pt.user_id=$8) RETURNING f.sc_id, f.food_name, f.food_type, f.quantity, TO_CHAR(f.feeding_time, 'HH24:MI') AS feeding_time, f.quantity_unit,f.p_id `, [food_name ?? null, food_type ?? null, quantity ?? null, feeding_time ?? null, quantity_unit ?? null, p_id ?? null, id,user_id]);
    //food_name ?? null => that if food_name has a value use this value if not its equal to null
    return result.rows[0];
}

async function checkPetOwner(p_id,user_id)
{
    const check = await pool.query(`SELECT p_id FROM "pets" WHERE p_id=$1 AND user_id=$2`,[p_id,user_id]);

    return check.rows[0];
}

async function delFeed(id,user_id)
{
    const result = await pool.query(`DELETE FROM "feeding_schedule" f USING "pets" p WHERE f.p_id=p.p_id AND f.sc_id=$1 AND p.user_id=$2 RETURNING f.sc_id`, [id,user_id]); //[id] at the end it means that the first value entered is id
    return result.rows[0];
}

module.exports = {findall, findByPetId, findByPetName, findByFeedId, createFeed, updateFeed,checkPetOwner, delFeed};