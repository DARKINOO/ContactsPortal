require('dotenv').config();
const express = require('express');
const path = require('path');
const authRoutes = require('./src/routes/authRoutes');


const app = express();
const PORT = process.env.PORT || 5000;

const cors = require("cors");
app.use(cors());

//connectDB();

app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(express.static('views'));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/user/login.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/user/login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/user/signup.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/user/dashboard.html'));
});

//admin
app.get('/admin', (req, res)=>{
    res.sendFile(path.join(__dirname, 'views/admin/dashboard.html'));
})


app.use('/api/auth', authRoutes);
app.use('/api/contacts', require('./src/routes/contactRoutes'));
app.use('/api/import', require('./src/routes/importRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));

// Global Error Handler
app.use((err,req,res,next)=>{
    console.log(err.stack);
    res.status(500).json({message: 'Something went wrong!'
    });
});

app.listen(PORT, ()=>{
    console.log(`Server is running on http://localhost:${PORT}`);
});