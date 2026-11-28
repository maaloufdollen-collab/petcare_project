const pool = require('../config/db');

async function findAll(user_id)
{
    const records = await pool.query(`SELECT mr.mr_id, mr.prev_treatments, mr.diagnosis, TO_CHAR(mr.visit_date, 'YYYY-MM-DD') AS visit_date, mr.p_id, mr.vet_id FROM "medical_record" mr JOIN "pets" p ON mr.p_id = p.p_id WHERE p.user_id=$1`, [user_id]);
    return records.rows;
}

async function findByPetId(id, user_id)
{
    const result = await pool.query(`SELECT mr.mr_id, mr.prev_treatments, mr.diagnosis, TO_CHAR(mr.visit_date, 'YYYY-MM-DD') AS visit_date, mr.p_id, mr.vet_id FROM "medical_record" mr JOIN "pets" p ON mr.p_id = p.p_id WHERE p.p_id=$1 AND p.user_id=$2`, [id, user_id]);
    return result.rows;
}

async function findByVetId(id, user_id)
{
    const result = await pool.query(`SELECT mr.mr_id, mr.prev_treatments, mr.diagnosis, TO_CHAR(mr.visit_date, 'YYYY-MM-DD') AS visit_date, mr.p_id, mr.vet_id FROM "medical_record" mr JOIN "pets" p ON mr.p_id = p.p_id WHERE mr.vet_id=$1 AND p.user_id=$2`, [id, user_id]);
    return result.rows;
}

async function findByRecId(id, user_id)
{
    const result = await pool.query(`SELECT mr.mr_id, mr.prev_treatments, mr.diagnosis, TO_CHAR(mr.visit_date, 'YYYY-MM-DD') AS visit_date, mr.p_id, mr.vet_id FROM "medical_record" mr JOIN "pets" p ON mr.p_id = p.p_id WHERE mr.mr_id=$1 AND p.user_id=$2`, [id, user_id]);
    return result.rows[0];
}

async function findByPetName(name, user_id)
{
    const result = await pool.query(`SELECT mr.mr_id, mr.prev_treatments, mr.diagnosis, TO_CHAR(mr.visit_date, 'YYYY-MM-DD') AS visit_date, mr.p_id, mr.vet_id FROM "medical_record" mr JOIN "pets" p ON mr.p_id = p.p_id WHERE p.p_name=$1 AND p.user_id=$2`, [name, user_id]);
    return result.rows;
}

async function findByVetName(name, user_id)
{
    const result = await pool.query(`SELECT mr.mr_id, mr.prev_treatments, mr.diagnosis, TO_CHAR(mr.visit_date, 'YYYY-MM-DD') AS visit_date, mr.p_id, mr.vet_id FROM "medical_record" mr JOIN "pets" p ON mr.p_id = p.p_id JOIN "veterinarian" v ON mr.vet_id = v.vet_id WHERE v.vet_name=$1 AND p.user_id=$2`, [name, user_id]);
    return result.rows;
}

async function createRec(prev_treatments, diagnosis, visit_date, p_id, vet_id)
{
    const new_record = await pool.query(`INSERT INTO "medical_record" (prev_treatments, diagnosis, visit_date, p_id, vet_id) VALUES($1,$2,$3,$4,$5) RETURNING mr_id, prev_treatments, diagnosis, TO_CHAR(visit_date, 'YYYY-MM-DD') AS visit_date, p_id, vet_id`, [prev_treatments, diagnosis, visit_date, p_id, vet_id]);
    return new_record.rows[0];
}

async function updateRec(prev_treatments, diagnosis, visit_date, p_id, vet_id, id)
{
    const result = await pool.query(`UPDATE "medical_record" SET prev_treatments=COALESCE($1, prev_treatments), diagnosis=COALESCE($2, diagnosis), visit_date=COALESCE($3, visit_date), p_id=COALESCE($4, p_id), vet_id=COALESCE($5, vet_id) WHERE mr_id=$6 RETURNING mr_id, prev_treatments, diagnosis, TO_CHAR(visit_date, 'YYYY-MM-DD') AS visit_date, p_id, vet_id`, [prev_treatments ?? null, diagnosis ?? null, visit_date ?? null, p_id ?? null, vet_id ?? null, id]);
    return result.rows[0];
}

async function delRec(id, user_id)
{
    const result = await pool.query(`DELETE FROM "medical_record" mr USING "pets" p WHERE mr.p_id = p.p_id AND mr.mr_id=$1 AND p.user_id=$2 RETURNING mr.mr_id`, [id, user_id]);
    return result.rows[0];
}

async function checkPetOwner(p_id, user_id)
{
    const check = await pool.query(`SELECT p_id FROM "pets" WHERE p_id=$1 AND user_id=$2`, [p_id, user_id]);
    return check.rows[0];
}

async function findVetById(vet_id)
{
    const check = await pool.query(`SELECT vet_id FROM "veterinarian" WHERE vet_id=$1`, [vet_id]);
    return check.rows[0];
}

module.exports = {findAll, findByPetId, findByVetId, findByRecId, findByPetName, findByVetName, createRec, updateRec, delRec, checkPetOwner, findVetById};