const pool = require('../config/db');

async function findall(user_id)
{
     const apps=await pool.query(`SELECT a.ap_id,TO_CHAR(a.ap_date,'YYYY-MM-DD') AS ap_date,a.reason,a.status,a.p_id FROM "appointment" a JOIN "pets" p ON a.p_id=p.p_id WHERE p.user_id=$1`,[user_id]);
     return apps.rows;
}

async function findAppById(id,user_id)
{
     const result=await pool.query(`SELECT a.* FROM "appointment" a JOIN "pets" p ON a.p_id=p.p_id WHERE ap_id=$1 AND p.user_id=$2`,[id,user_id]);
     return result.rows[0];
}

async function findByPetId(id,user_id)
{
     const result=await pool.query(`SELECT  a.ap_id,TO_CHAR(a.ap_date, 'YYYY-MM-DD') AS ap_date,a.reason,a.status,a.p_id FROM "appointment" a JOIN "pets" p ON a.p_id=p.p_id WHERE a.p_id=$1 AND p.user_id=$2`,[id,user_id]);
     return result.rows;
}

async function createApp(ap_date,reason,status,p_id)
{
    const new_app=await pool.query(`INSERT INTO "appointment"(ap_date,reason,status,p_id) VALUES ($1,$2,$3,$4) RETURNING *`,[ap_date,reason,status,p_id]);
   
    return new_app.rows[0];
}

async function updateApp(ap_date,reason,status,id,user_id)
{
     const result=await pool.query('UPDATE "appointment" a SET ap_date = COALESCE($1,a.ap_date), reason= COALESCE($2, a.reason), status = COALESCE($3,a.status) FROM "pets" p  WHERE a.p_id=p.p_id AND a.ap_id=$4 AND p.user_id=$5 RETURNING a.*',[ap_date ?? null, reason ?? null, status ?? null, id,user_id]);
     return result.rows[0];
}

async function deleteApp(id,user_id)
{
      const result=await pool.query('DELETE FROM "appointment" a USING "pets" p WHERE a.p_id=p.p_id AND a.ap_id=$1 AND p.user_id=$2 RETURNING a.ap_id',[id,user_id]);//[id] at the end it means that the first value entered is id
     return result.rows;

}

module.exports={findall,findAppById,findByPetId,createApp,updateApp,deleteApp};