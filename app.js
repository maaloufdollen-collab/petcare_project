const express=require('express');
const app = express();
const path=require('path');
const pool = require('./config/db');

app.set('view engine','ejs');
app.set('views',path.join(__dirname,'view'));

app.use(express.static(path.join(__dirname,'public')));

const requireAuth=require('./middlewares/requireAuthenticate');
const userRoutes=require('./router/user_routes');
const petRoutes=require('./router/pet_routes');
const vaccinationRoutes = require('./router/vaccination_routes');
const appointmentRoutes=require('./router/appointment_routes');
const feedingRoutes = require('./router/feeding_schedule_routes');
const medicationRoutes=require('./router/medication_routes');
const activityRoutes = require('./router/activity_routes');
const allergyRoutes = require('./router/allergy_routes');
const reminderRoutes=require('./router/reminder_routes');
const recordRoutes = require('./router/medical_record_routes');
const expenseRoutes=require('./router/expense_routes');
const vetRoutes = require('./router/veterinarian_routes');

app.use(express.json());//middleware to parse JSON body

app.get('/',(req,res)=>{
    res.json({welcome: 'Welcome to Pet Care Manager'});
});
const session = require('express-session');

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {httpOnly: true,sameSite: 'lax',secure: process.env.NODE_ENV === 'production', maxAge: 24 * 60 * 60 * 1000}
}));

app.use('/user', userRoutes);
app.use('/pet', petRoutes);
app.use('/vaccination', vaccinationRoutes);
app.use('/appointment', appointmentRoutes);
app.use('/feeding_schedule', feedingRoutes);
app.use('/medication', medicationRoutes);
app.use('/activity', activityRoutes);
app.use('/allergy', allergyRoutes);
app.use('/reminder', reminderRoutes);
app.use('/record', recordRoutes);
app.use('/expense',expenseRoutes);
app.use('/veterinarian', vetRoutes);

app.get('/login',(req,res)=>{
     res.render('login');
    });

app.get('/signup',(req,res)=>{
    res.render('signup');
});

app.get('/dashboard',requireAuth,(req,res)=>{
    res.render('dashboard',{full_name: 'Pet Lover'
    });
});
// Express's own catch-all for anything that didn't match a route above
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

module.exports = app;