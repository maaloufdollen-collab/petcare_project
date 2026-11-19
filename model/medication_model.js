const pool=require('../config/db');

async function findall(user_id)
{
    const med = await pool.query(`SELECT m.med_id, m.med_name, m.dosage, m.times_per_day, TO_CHAR(m.start_date,'YYYY-MM-DD') AS start_date, TO_CHAR(m.end_date,'YYYY-MM-DD') AS end_date,m.dosage_unit,m.p_id FROM "medication" m JOIN "pets" p ON m.p_id=p.p_id WHERE p.user_id=$1`,[user_id]);
    return med.rows; 
}

async function findById(id,user_id)
{
    const med=await pool.query(`SELECT m.med_id,m.med_name,m.dosage,m.times_per_day,TO_CHAR(m.start_date,'YYYY-MM-DD') AS start_date, TO_CHAR(m.end_date,'YYYY-MM-DD')AS end_date,m.dosage_unit,m.p_id FROM "medication" m JOIN "pets" p ON m.p_id=p.p_id WHERE m.med_id=$1 AND p.user_id=$2`,[id,user_id]);
    return med.rows[0];//because med_id is a primary key and only one medication matches it
}

async function findByPetId(id,user_id)
{
    const med=await pool.query(`SELECT m.med_id,m.med_name,m.dosage,m.times_per_day,TO_CHAR(m.start_date,'YYYY-MM-DD') AS start_date, TO_CHAR(m.end_date,'YYYY-MM-DD')AS end_date,m.dosage_unit,m.p_id FROM "medication" m JOIN "pets" p ON m.p_id=p.p_id WHERE p.p_id=$1 AND p.user_id=$2`,[id,user_id]);
    return med.rows;
}

async function findByPetName(p_name,user_id)
{
    const med=await pool.query(`SELECT m.med_id,m.med_name,m.dosage,m.times_per_day,TO_CHAR(m.start_date,'YYYY-MM-DD') AS start_date, TO_CHAR(m.end_date,'YYYY-MM-DD')AS end_date,m.dosage_unit,m.p_id FROM "medication" m JOIN "pets" p ON m.p_id=p.p_id WHERE p.p_name=$1 AND p.user_id=$2`,[p_name,user_id]);
    return med.rows;
}

async function createMed(med_name,dosage,times_per_day,start_date,end_date,dosage_unit,p_id)
{
    const new_medic=await pool.query(`INSERT INTO "medication" (med_name,dosage,times_per_day,start_date,end_date,dosage_unit, p_id) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING med_id, med_name,dosage,times_per_day,start_date,end_date, dosage_unit, p_id`, [med_name,dosage,times_per_day,start_date,end_date,dosage_unit, p_id]);
    return new_medic.rows[0];
}

async function updateMed(med_name,dosage,times_per_day,start_date,end_date,dosage_unit,p_id,id)
{
     const result = await pool.query(`UPDATE "medication" SET med_name=COALESCE($1, med_name), dosage=COALESCE($2, dosage),times_per_day=COALESCE($3, times_per_day),start_date=COALESCE($4,start_date), end_date=COALESCE($5,end_date),dosage_unit=COALESCE($6,dosage_unit),p_id=COALESCE($7,p_id) WHERE med_id=$8 RETURNING med_id, med_name,dosage,times_per_day,start_date,end_date,dosage_unit, p_id `, [med_name ?? null,dosage?? null, times_per_day?? null,start_date?? null,end_date?? null,dosage_unit ?? null,p_id??null, id]);
    //med_name ?? null => that if med_name has a value use this value if not its equal to null
    return result.rows[0];
}

async function delMed(id,user_id)
{
    //to have access on the table pets we used Using
    const del=await pool.query(`DELETE FROM "medication" m USING "pets" p WHERE m.p_id=p.p_id AND m.med_id=$1 AND p.user_id=$2 RETURNING m.med_id`,[id,user_id]);
    return del.rows[0];
}

async function checkPetOwner(p_id,user_id)
{
    const check=await pool.query(`SELECT p_id FROM "pets" WHERE p_id=$1 AND user_id=$2`,[p_id,user_id]);
    return check.rows[0];
}

module.exports={findall,findById,findByPetId,findByPetName,createMed,updateMed,delMed,checkPetOwner};