const pool = require('../config/db');

async function findall()
{
    const feeding = await pool.query(`SELECT sc_id, food_name, food_type, quantity, TO_CHAR(feeding_time, 'HH24:MI') AS feeding_time, quantity_unit, p_id FROM "feeding_schedule"`);
    return feeding.rows; 
}

module.exports = {findall};