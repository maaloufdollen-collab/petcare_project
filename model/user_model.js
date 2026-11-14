const pool = require('../config/db');

async function findallUsers()
{
     const users=await pool.query('SELECT user_id,full_name,email FROM "user"');
     return users.rows;
}

async function findUserById(id)
{
             const result=await pool.query('SELECT user_id,full_name,email FROM "user" WHERE user_id=$1',[id]);
             return result.rows;
}

async function findUserByEmail(email)
{
      const log=await pool.query('SELECT * FROM "user" WHERE email=$1',[email]);
      return log.rows;
}

async function createUser(full_name,email,password_hash)
{
     const new_user=await pool.query('INSERT INTO "user"(full_name,email,password_hash)VALUES ($1,$2,$3) RETURNING user_id,full_name,email',[full_name,email,password_hash]);// values entered are full_name,email,password_hash
return new_user.rows[0];
}

async function findPassById(id)
{
      const pass=await pool.query('SELECT password_hash FROM "user" WHERE user_id=$1',[id]);
      return pass.rows[0];
}

async function updatePass(id,password_hash)
{
      const find=await pool.query('UPDATE "user" SET password_hash=$1 WHERE user_id=$2 RETURNING user_id',[password_hash,id]);
      return find.rows[0];
}

async function updateUser(full_name,email,id)
{
      const result=await pool.query('UPDATE "user" SET full_name = COALESCE($1, full_name), email = COALESCE($2, email) WHERE user_id = $3 RETURNING user_id, full_name, email',[full_name ?? null, email ?? null, id]);
      return result.rows[0];
}

async function saveChangedPass(email,code_hash)
{
      const result=await pool.query(`UPDATE "user" SET reset_code_hash=$1,reset_code_expires=NOW()+INTERVAL '10 minutes',reset_attempts=0 WHERE email=$2 RETURNING user_id`,[code_hash,email]);
      return result.rows[0];
}

async function findResetUser(email)
{
      const find=await pool.query(`SELECT user_id,password_hash,reset_code_hash,reset_code_Expires,reset_attempts FROM "user" WHERE email=$1`,[email]);
      return find.rows[0];
}

async function resetPass(email,code_hash,password_hash)
{
      const result=await pool.query(`UPDATE "user" SET password_hash=$1,reset_code_hash=NULL,reset_code_expires=NULL,reset_attempts=0 WHERE email=$2 AND reset_code_hash=$3 AND reset_code_expires>NOW() AND reset_attempts<5 RETURNING user_id`,[password_hash,email,code_hash]);
      return result.rows[0];
}

async function countincorrecttries(email)
{
      await pool.query(`UPDATE "user" SET reset_attempts=reset_attempts+1 WHERE email=$1`,[email]);
}

async function delUser(id)
{
       const result=await pool.query('DELETE FROM "user" WHERE user_id=$1 RETURNING user_id',[id]);
       return result.rows;
}

module.exports={findallUsers,findUserById,findUserByEmail,createUser,findPassById,updatePass,updateUser,saveChangedPass,findResetUser,resetPass,countincorrecttries,delUser};