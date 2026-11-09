const pool = require('../config/db');

async function findall()
{
     const apps=await pool.query(`SELECT * FROM "appointment"`);
     return apps.rows;
}

async function findAppById(id)
{
     const result=await pool.query(`SELECT * FROM "appointment" WHERE ap_id=$1`,[id]);
     return result.rows[0];
}

async function createApp(ap_date,reason,status,p_id)
{
    const new_app=await pool.query(`INSERT INTO "appointment"(ap_date,reason,status,p_id) VALUES ($1,$2,$3,$4) RETURNING *`,[ap_date,reason,status,p_id]);
   
    return new_app.rows[0];
}

async function deleteApp(id)
{
      const result=await pool.query('DELETE FROM "appointment" WHERE ap_id=$1 RETURNING ap_id',[id]);//[id] at the end it means that the first value entered is id
     return result.rows;

}

module.exports={findall,findAppById,createApp,deleteApp};