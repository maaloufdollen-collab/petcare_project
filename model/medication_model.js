const pool=require('../config/db');

async function findall()
{
    const med = await pool.query(`SELECT med_id, med_name, dosage, times_per_day, start_date, end_date,dosage_unit, p_id FROM "medication"`);
    return med.rows; 
}
async function findById(id)
{
    const med=await pool.query(`SELECT med_id, med_name, dosage, times_per_day, start_date, end_date,dosage_unit, p_id FROM "medication" WHERE med_id=$1`,[id])
    return med.rows[0];//because med_id is a primary key and only one medication matches it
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

async function delMed(id)
{
    const del=await pool.query(`DELETE FROM "medication" WHERE med_id=$1 RETURNING med_id`,[id]);
    return del.rows[0];
}

module.exports={findall,findById,createMed,updateMed,delMed};