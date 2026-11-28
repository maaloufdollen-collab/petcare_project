const pool = require('../config/db');

async function findAll()
{
    const vets = await pool.query(`SELECT vet_id, vet_name, phone, email, clinic_name, address FROM "veterinarian"`);
    return vets.rows;
}

async function findById(id)
{
    const result = await pool.query(`SELECT * FROM "veterinarian" WHERE vet_id=$1`, [id]);
    return result.rows[0];
}

async function createVet(vet_name, phone, email, clinic_name, address)
{
    const new_vet = await pool.query(`INSERT INTO "veterinarian" (vet_name, phone, email, clinic_name, address) VALUES ($1,$2,$3,$4,$5) RETURNING *`, [vet_name, phone, email, clinic_name, address]);
    return new_vet.rows[0];
}

async function updateVet(vet_name, phone, email, clinic_name, address, id)
{
    const result = await pool.query(`UPDATE "veterinarian" SET vet_name=COALESCE($1, vet_name), phone=COALESCE($2, phone), email=COALESCE($3, email), clinic_name=COALESCE($4, clinic_name), address=COALESCE($5, address) WHERE vet_id=$6 RETURNING *`, [vet_name ?? null, phone ?? null, email ?? null, clinic_name ?? null, address ?? null, id]);
    return result.rows[0];
}

async function delVet(id)
{
    const result = await pool.query(`DELETE FROM "veterinarian" WHERE vet_id=$1 RETURNING vet_id`, [id]);
    return result.rows[0];
}

module.exports = {findAll, findById, createVet, updateVet, delVet};