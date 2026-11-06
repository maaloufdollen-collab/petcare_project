const express=require('express');
const app = express();
const userRoutes=require('./router/user_routes');
const petRoutes=require('./router/pet_routes');
const vaccinationRoutes = require('./router/vaccination_routes');

app.use(express.json());//middleware to parse JSON body

app.get('/',(req,res)=>{
    res.json({welcome: 'Welcome to Pet Care Manager'});
});

app.use('/user',userRoutes);
app.use('/pet',petRoutes);
app.use('/vaccination',vaccinationRoutes);

// Express's own catch-all for anything that didn't match a route above
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

module.exports = app;