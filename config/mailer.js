const nodemailer=require('nodemailer');

//configure gmail as the email provider
const transporter=nodemailer.createTransport({service:'gmail',auth:{user:process.env.EMAIL_USER,pass:process.env.EMAIL_PASS}});

//this fct is reponsible for sending verification codes
async function sendVerificationCode(email,code)
{
      await transporter.sendMail({
        from:`Pet Care Manager <${process.env.EMAIL_USER}>`,
        to:email,
        subject:'Pet Care Manager - Password Reset',
        text:`Your verification code is: ${code}.
    This code expires in 10 minutes.
    If you did not request a password reset, please ignore this email.
    Pet Care Manager`
    });
}

module.exports={sendVerificationCode};