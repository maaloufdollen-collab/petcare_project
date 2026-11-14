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

async function findByPetId(id)
{
     const result=await pool.query(`SELECT * FROM "appointment" WHERE p_id=$1`,[id]);
     return result.rows;
}

async function createApp(ap_date,reason,status,p_id)
{
    const new_app=await pool.query(`INSERT INTO "appointment"(ap_date,reason,status,p_id) VALUES ($1,$2,$3,$4) RETURNING *`,[ap_date,reason,status,p_id]);
   
    return new_app.rows[0];
}

async function updateApp(ap_date,reason,status,id)
{
     const result=await pool.query('UPDATE "appointment" SET ap_date = COALESCE($1,ap_date), reason= COALESCE($2, reason), status = COALESCE($3, status) WHERE ap_id=$4 RETURNING *',[ap_date ?? null, reason ?? null, status ?? null, id]);
     return result.rows[0];
}

async function deleteApp(id)
{
      const result=await pool.query('DELETE FROM "appointment" WHERE ap_id=$1 RETURNING ap_id',[id]);//[id] at the end it means that the first value entered is id
     return result.rows;

}

module.exports={findall,findAppById,findByPetId,createApp,updateApp,deleteApp};