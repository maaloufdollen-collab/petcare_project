const pool = require('../config/db');

async function findall(user_id)
{
    const exp = await pool.query(`SELECT e.expense_id,e.expense_type,e.amount,TO_CHAR(e.expense_date,'YYYY-MM-DD') AS expense_date,e.description,e.p_id FROM "expense" e JOIN "pets" p ON e.p_id=p.p_id WHERE p.user_id=$1 ORDER BY e.expense_date DESC`,[user_id]);
    return exp.rows; 
}

async function findExpById(id,user_id)
{
     const result=await pool.query(`SELECT e.expense_id,e.expense_type,e.amount,TO_CHAR(e.expense_date,'YYYY-MM-DD') AS expense_date,e.description,e.p_id FROM "expense" e JOIN "pets" p ON e.p_id=p.p_id WHERE e.expense_id=$1 AND p.user_id=$2`,[id,user_id]);
     return result.rows[0];
}

async function findExpByPetId(id,user_id)
{
     const result=await pool.query(`SELECT e.expense_id,e.expense_type,e.amount,TO_CHAR(e.expense_date,'YYYY-MM-DD') AS expense_date,e.description,e.p_id FROM "expense" e JOIN "pets" p ON e.p_id=p.p_id WHERE p.p_id=$1 AND p.user_id=$2 ORDER BY e.expense_date DESC`,[id,user_id]);
     return result.rows;
}

async function findBypetName(name,user_id)
{
    const result=await pool.query(`SELECT e.expense_id,e.expense_type,e.amount,TO_CHAR(e.expense_date,'YYYY-MM-DD') AS expense_date,e.description,e.p_id FROM "expense" e JOIN "pets" p ON e.p_id=p.p_id WHERE p.p_name=$1 AND p.user_id=$2 ORDER BY e.expense_date DESC`,[name,user_id]);
    return result.rows;
}

async function createExpense(expense_type,amount,expense_date,description,p_id)
{
     const new_exp=await pool.query(`INSERT INTO "expense"(expense_type,amount,expense_Date,description,p_id) VALUES ($1,$2,$3,$4,$5) RETURNING expense_id,expense_type,amount,TO_CHAR(expense_date,'YYYY-MM-DD') AS expense_date,description,p_id`,[expense_type,amount,expense_date,description,p_id]);
    return new_exp.rows[0];
}

async function updateExpense(expense_type,amount,expense_date,description,id,user_id)
{
    const result=await pool.query(`UPDATE "expense" e SET expense_type = COALESCE($1,e.expense_type), amount= COALESCE($2, e.amount), expense_date = COALESCE($3,e.expense_date), description= COALESCE($4,e.description) FROM "pets" p  WHERE e.p_id=p.p_id AND e.expense_id=$5 AND p.user_id=$6 RETURNING  e.expense_id,e.expense_type,e.amount,TO_CHAR(e.expense_date,'YYYY-MM-DD') AS expense_date,e.description,e.p_id`,[expense_type ?? null,amount ?? null,expense_date ?? null,description ?? null ,id,user_id]);
    return result.rows[0];
}

async function CheckPetOwner(p_id,user_id)
{
     const check = await pool.query(`SELECT p_id FROM "pets" WHERE p_id=$1 AND user_id=$2`,[p_id,user_id]);
        return check.rows[0];
}

async function deleteExpense(id,user_id)
{
     const result=await pool.query('DELETE FROM "expense" e USING "pets" p WHERE e.p_id=p.p_id AND e.expense_id=$1 AND p.user_id=$2 RETURNING e.expense_id',[id,user_id]);//[id] at the end it means that the first value entered is id
     return result.rows[0];
}

async function getTotalExpenses(p_id,user_id)
{
    const total=await pool.query(`SELECT COALESCE(SUM(e.amount),0) AS total_expenses FROM "expense" e JOIN "pets" p ON e.p_id=p.p_id WHERE p.p_id=$1 AND p.user_id=$2`,[p_id,user_id]);
    return total.rows[0];
}

async function getMonthlyExpenses(p_id,user_id)
{
    const total=await pool.query(` SELECT COALESCE(SUM(e.amount),0) AS monthly_exp FROM "expense" e JOIN "pets" p ON e.p_id=p.p_id WHERE p.p_id=$1 AND p.user_id=$2 AND DATE_TRUNC('month',e.expense_date)= DATE_TRUNC('month',CURRENT_DATE)`,[p_id,user_id]);
    return total.rows[0];
}

module.exports={findall,findBypetName,findExpById,findExpByPetId,getMonthlyExpenses,getTotalExpenses,deleteExpense,createExpense,updateExpense,CheckPetOwner};


