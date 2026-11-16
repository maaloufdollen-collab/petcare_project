const pool = require('../config/db');

async function findall(user_id)
{
     const pets=await pool.query(`SELECT p_id, p_name, breed, species, TO_CHAR(birthday, 'YYYY-MM-DD') AS birthday, gender, weight, user_id FROM "pets" WHERE user_id=$1`,[user_id]);
     return pets.rows;
}

async function findPetsByUser(id)
{
     const result= await pool.query(`SELECT p_id, p_name, breed, species, TO_CHAR(birthday, 'YYYY-MM-DD') AS birthday, gender, weight, user_id FROM "pets" WHERE user_id=$1`,[id]);
    return result.rows;
}

async function findPetById(id,user_id)
{
     const result=await pool.query(`SELECT p_id, p_name, breed, species, TO_CHAR(birthday, 'YYYY-MM-DD') AS birthday, gender, weight, user_id FROM "pets" WHERE p_id=$1 AND user_id=$2`,[id,user_id]);
     return result.rows[0];
}

async function findPetByName(name,user_id)
{
    const result=await pool.query(`SELECT * FROM "pets" WHERE p_name=$1 AND user_id=$2`,[name,user_id]);
    return result.rows[0];
}
async function findPetByUserName(name,user_id)
{
    const result=await pool.query(`SELECT p."p_id",p."p_name",p."breed",p."species",TO_CHAR(p."birthday",'YYYY-MM-DD')AS birthday,p."gender",p."weight",p."user_id" FROM "pets" p JOIN "user" us ON p.user_id=us.user_id WHERE us.full_name=$1 AND p.user_id=$2`,[name,user_id]);
    return result.rows;
}

async function createPet(p_name,breed,species,birthday,gender,weight,user_id)
{
    const new_pet=await pool.query(`INSERT INTO "pets"(p_name,breed,species,birthday,gender,weight,user_id) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING p_id`,[p_name,breed,species,birthday,gender,weight,user_id]);
    const result=await pool.query(`SELECT p_id,p_name,breed,species,TO_CHAR(birthday,'YYYY-MM-DD') AS birthday,gender,weight,user_id FROM "pets" WHERE p_id=$1`,[new_pet.rows[0].p_id]);

    return result.rows[0];
}

async function updatePet(p_name,breed,species,birthday,gender,weight,id,user_id)
{
      const result=await pool.query('UPDATE "pets" SET p_name = COALESCE($1, p_name), breed = COALESCE($2, breed), species = COALESCE($3, species), birthday = COALESCE($4, birthday), gender = COALESCE($5, gender), weight = COALESCE($6, weight) WHERE p_id=$7 AND user_id=$8 RETURNING p_id',[p_name ?? null, breed ?? null, species ?? null, birthday ?? null, gender ?? null, weight ?? null, id,user_id]);
      if(result.rows.length===0)
    {
        return null;
    }
    const updated=await pool.query(`SELECT p_id,p_name,breed,species,TO_CHAR(birthday,'YYYY-MM-DD') AS birthday,gender,weight,user_id FROM "pets" WHERE p_id=$1 AND user_id=$2`,[id,user_id]);

    return updated.rows[0];
}

async function calculatePetAge(id,user_id)
{
    const result=await pool.query(`SELECT p_id,p_name,TO_CHAR(birthday,'YYYY-MM-DD')AS birthday, EXTRACT(YEAR FROM AGE(CURRENT_DATE,birthday))AS age FROM "pets" WHERE p_id=$1 AND user_id=$2`,[id,user_id]);
    return result.rows[0];
}//AGE(CURRENT_DATE,birthday)calculates the time between today's date and the pet's birthday EXTRACT => Extract only the number of completed years

async function findPetLifeStage(id,user_id)
{
     const result=await pool.query(`SELECT p_id,p_name,species,TO_CHAR(birthday,'YYYY-MM-DD')AS birthday, EXTRACT(YEAR FROM AGE(CURRENT_DATE,birthday))AS age FROM "pets" WHERE p_id=$1 AND user_id=$2`,[id,user_id]);
    return result.rows[0];
}

async function delPet(id,user_id)
{
     const result=await pool.query('DELETE FROM "pets" WHERE p_id=$1 AND user_id=$2 RETURNING p_id',[id,user_id]);//[id] at the end it means that the first value entered is id
     return result.rows;
}
module.exports={findall,findPetsByUser,findPetById,findPetByUserName,findPetByName,createPet,updatePet,calculatePetAge,findPetLifeStage,delPet};