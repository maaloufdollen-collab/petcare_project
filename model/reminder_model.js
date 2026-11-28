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
    const result=await pool.query(`SELECT r_id,r_reason,TO_CHAR(r_date,'YYYY-MM-DD')AS r_date,status,message,user_id,p_id,source_type,source_id,TO_CHAR(r_time,'HH24:MI')AS r_time FROM "reminder" WHERE status=$1 AND user_id=$2 ORDER BY r_date ASC, r_time ASC NULLS LAST`,[status,user_id]);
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

//To automatically create reminders from other db tables
async function generateReminders(user_id)
{
    //With creates a common table expression here automatic_reminders has all the recors that require a reminder
    //ON CONFLICT prevents duplicate ECLUDED -> new vals that we need to insert
    const result = await pool.query(`

        WITH automatic_reminders AS ( 

            SELECT
                p.user_id,
                p.p_id,
                'vaccination' AS source_type,
                v.v_id AS source_id,
                'Vaccination' AS r_reason,
                v.next_vaccine_date AS r_date,
                NULL::TIME AS r_time,
                CONCAT(
                    p.p_name,
                    ' is due for the ',
                    v.vac_name,
                    ' vaccination on ',
                    v.next_vaccine_date
                ) AS message

            FROM "vaccination" v
            JOIN "pets" p ON v.p_id = p.p_id

            WHERE p.user_id = $1
            AND v.next_vaccine_date <= CURRENT_DATE + 7
            UNION ALL
            SELECT
                p.user_id,
                p.p_id,
                'appointment',
                a.ap_id,
                'Appointment',
                a.ap_date,
                NULL::TIME,
                CONCAT(
                    p.p_name,
                    ' has an appointment on ',
                    a.ap_date,
                    '. Reason: ',
                    a.reason
                )

            FROM "appointment" a
            JOIN "pets" p ON a.p_id = p.p_id

            WHERE p.user_id = $1
            AND a.status = 'Scheduled'
            AND a.ap_date <= CURRENT_DATE + 1


            UNION ALL
            SELECT
                p.user_id,
                p.p_id,
                'medication',
                m.med_id,
                'Medication',
                m.end_date,
                NULL::TIME,
                CONCAT(
                    p.p_name,
                    '''s treatment with ',
                    m.med_name,
                    ' ends on ',
                    m.end_date
                )

            FROM "medication" m
            JOIN "pets" p ON m.p_id = p.p_id

            WHERE p.user_id = $1
            AND m.end_date = CURRENT_DATE
            UNION ALL
            SELECT
                p.user_id,
                p.p_id,
                'feeding',
                f.sc_id,
                'Feeding',
                CURRENT_DATE,
                f.feeding_time,
                CONCAT(
                    'It is time to feed ',
                    p.p_name,
                    '. Food: ',
                    f.food_name,
                    '. Quantity: ',
                    f.quantity,
                    ' ',
                    f.quantity_unit
                )

            FROM "feeding_schedule" f
            JOIN "pets" p ON f.p_id = p.p_id

            WHERE p.user_id = $1
            AND f.feeding_time <= LOCALTIME

        ),
        removed_reminders AS (

            DELETE FROM "reminder" r  WHERE r.user_id = $1 AND r.status = 'Pending' AND r.source_type IN ('vaccination','appointment','medication','feeding')

            AND NOT EXISTS (
                SELECT 1
                FROM automatic_reminders ar
                WHERE ar.user_id = r.user_id
                AND ar.source_type = r.source_type
                AND ar.source_id = r.source_id
                AND ar.r_date = r.r_date
            )
            RETURNING r.r_id
        )
        INSERT INTO "reminder" (user_id,p_id,source_type,source_id,r_reason,r_date,r_time,message,status)
        SELECT user_id,p_id,source_type,source_id,r_reason,r_date,r_time,message,'Pending' FROM automatic_reminders
        ON CONFLICT (user_id,source_type,source_id,r_date)
        DO UPDATE SET p_id = EXCLUDED.p_id,r_reason = EXCLUDED.r_reason,r_time = EXCLUDED.r_time,message = EXCLUDED.message WHERE "reminder".status = 'Pending' RETURNING r_id`, [user_id]);

    return result.rows;
}//we created a reminder for each reason vaccine, medication etc UNION ALL combines the results of multiple SELECT in one result
module.exports={findall,findReminderById,findReminderByStatus,findUpcoming,createReminder,updateReminder,delReminder,generateReminders};