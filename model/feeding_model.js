const pool = require('../config/db');

async function findall()
{
    const feeding = await pool.query(`SELECT sc_id, food_name, food_type, quantity, TO_CHAR(feeding_time, 'HH24:MI') AS feeding_time, quantity_unit, p_id FROM "feeding_schedule"`);
    return feeding.rows; 
}

async function findByPetId(id)
{
    const result = await pool.query(`SELECT sc_id, food_name, food_type, quantity, TO_CHAR(feeding_time, 'HH24:MI') AS feeding_time, quantity_unit, p_id FROM "feeding_schedule" WHERE p_id=$1`, [id]);
    return result.rows;
}

async function findByPetName(name)
{
    const result = await pool.query(`SELECT "feeding_schedule".sc_id, "feeding_schedule".food_name, "feeding_schedule".food_type, "feeding_schedule".quantity, TO_CHAR("feeding_schedule".feeding_time, 'HH24:MI') AS feeding_time, "feeding_schedule".quantity_unit, "feeding_schedule".p_id FROM "feeding_schedule" JOIN "pets" ON "feeding_schedule".p_id = "pets".p_id WHERE "pets".p_name=$1`, [name]);
    return result.rows;
}

async function findByFeedId(id)
{
    const result = await pool.query(`SELECT sc_id, food_name, food_type, quantity, TO_CHAR(feeding_time, 'HH24:MI') AS feeding_time, quantity_unit, p_id FROM "feeding_schedule" WHERE sc_id=$1`, [id]);
    return result.rows[0];
}

async function createFeed(food_name, food_type, quantity, feeding_time, quantity_unit, p_id)
{
    const new_feeding_schedule = await pool.query(`INSERT INTO "feeding_schedule" (food_name, food_type, quantity, feeding_time, quantity_unit, p_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING sc_id, food_name, food_type, quantity, TO_CHAR(feeding_time, 'HH24:MI') AS feeding_time, quantity_unit, p_id`, [food_name, food_type, quantity, feeding_time, quantity_unit, p_id]);
    return new_feeding_schedule.rows[0];
}

async function updateFeed(food_name, food_type, quantity, feeding_time, quantity_unit, p_id, id)
{
    const result = await pool.query(`UPDATE "feeding_schedule" SET food_name=COALESCE($1, food_name), food_type=COALESCE($2, food_type), quantity=COALESCE($3, quantity), feeding_time=COALESCE($4, feeding_time), quantity_unit=COALESCE($5, quantity_unit), p_id=COALESCE($6, p_id) WHERE sc_id=$7 RETURNING sc_id, food_name, food_type, quantity, TO_CHAR(feeding_time, 'HH24:MI') AS feeding_time, quantity_unit, p_id `, [food_name ?? null, food_type ?? null, quantity ?? null, feeding_time ?? null, quantity_unit ?? null, p_id ?? null, id]);
    //food_name ?? null => that if food_name has a value use this value if not its equal to null
    return result.rows[0];
}

async function delFeed(id)
{
    const result = await pool.query(`DELETE FROM "feeding_schedule" WHERE sc_id=$1 RETURNING sc_id`, [id]); //[id] at the end it means that the first value entered is id
    return result.rows[0];
}

module.exports = {findall, findByPetId, findByPetName, findByFeedId, createFeed, updateFeed, delFeed};