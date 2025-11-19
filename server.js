require('dotenv').config();
const express = require('express');
const connectDB = require('./src/config/database');
const path = require('path');
const authRoutes = require('./src/routes/authRoutes');


const app = express();
const PORT = process.env.PORT || 5000;

const cors = require("cors");
app.use(cors());

connectDB();

app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/user/dashboard.html'));
});

app.use('/api/auth', authRoutes);
app.use('/api/contacts', require('./src/routes/contactRoutes'));


app.use((err,req,res,next)=>{
    console.log(err.stack);
    res.status(500).json({message: 'Something went wrong!'
    });
});

app.listen(PORT, ()=>{
    console.log(`Server is running on http://localhost:${PORT}`);
});