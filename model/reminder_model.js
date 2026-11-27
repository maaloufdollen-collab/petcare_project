const pool = require('../config/db');

async function findall(user_id)
{
     const reminder=await pool.query(`SELECT r_id,r_reason,TO_CHAR(r_date,'YYYY-MM-DD')AS r_date,status,message,user_id FROM "reminder" WHERE user_id=$1`,[user_id]);
     return reminder.rows;
}

async function findReminderById(id,user_id)
{
     const result= await pool.query(`SELECT r_id,r_reason,TO_CHAR(r_date,'YYYY-MM-DD')AS r_date,status,message,user_id FROM "reminder" WHERE r_id=$1 AND user_id=$2`,[id,user_id]);
    return result.rows[0];
}

async function findReminderByStatus(status,user_id)
{
    const result=await pool.query(`SELECT r_id,r_reason,TO_CHAR(r_date,'YYYY-MM-DD')AS r_date,status,message,user_id FROM "reminder" WHERE status=$1 AND user_id=$2`,[status,user_id]);
    return result.rows;
}

async function findUpcoming(user_id)
{
    const result=await pool.query(`SELECT r_id,r_reason,TO_CHAR(r_date,'YYYY-MM-DD')AS r_date,status,message,user_id FROM "reminder" WHERE user_id=$1 AND r_date>=CURRENT_DATE AND status='Pending' ORDER BY r_date ASC`,[user_id]);
    return result.rows;
}

async function createReminder(r_reason,r_date,status,message,user_id)
{
    const result=await pool.query(`INSERT INTO "reminder"(r_reason,r_date,status,message,user_id) VALUES ($1,$2,$3,$4,$5) RETURNING r_id,r_reason,TO_CHAR(r_date,'YYYY-MM-DD') AS r_date,status,message,user_id`,[r_reason,r_date,status,message,user_id]);
    return result.rows[0];
}

async function updateReminder(r_reason,r_date,status,message,r_id,user_id)
{//COALESCE() for partial update in case the user doesnt need to update every field
    const result=await pool.query(`UPDATE "reminder" SET r_reason=COALESCE($1,r_reason),r_date=COALESCE($2,r_date),status=COALESCE($3,status),message=COALESCE($4,message) WHERE r_id=$5 AND user_id=$6 RETURNING r_id,r_reason,TO_char(r_date,'YYYY-MM-DD')AS r_date,status,message,user_id `,[r_reason??null,r_date??null,status??null,message??null,r_id,user_id]);
    return result.rows[0];
}

async function delReminder(r_id,user_id)
{
    const deleted=await pool.query(`DELETE FROM "reminder" WHERE r_id=$1 AND user_id=$2 RETURNING r_id`,[r_id,user_id]);
    return deleted.rows;
}
module.exports={findall,findReminderById,findReminderByStatus,findUpcoming,createReminder,updateReminder,delReminder};