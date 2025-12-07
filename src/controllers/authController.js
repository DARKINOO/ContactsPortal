const { prisma } = require('../config/database');
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const generateToken = (id)=>{
    return jwt.sign({id: id}, process.env.JWT_SECRET, {
        expiresIn: '7d'
    });
};

//register user
exports.register = async(req,res)=>{
    try{
        const {firstName, lastName, email, role, password} = req.body;

        const existiingUser = await prisma.user.findUnique({
            where: {email: email},
        });

        if(existiingUser){
            return res.status(400).json({message: 'User already exists'});
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data:{
                firstName: firstName,
                lastName: lastName,
                email: email,
                role: role || 'user',
                password: hashedPassword,
            },
        });
        const token = generateToken(newUser.id);

        res.status(201).json({
            data:{
                id: newUser.id,
                firstName: newUser.firstName,
                lastName: newUser.lastName,
                email: newUser.email,
                role: newUser.role
            },
            token
        });
    } catch(error){
        console.error(error);
        res.status(500).json({message: 'Server error'});
    }
}

//login user
exports.login = async(req,res)=>{
    try{
        const{email, password} = req.body;
        if(!email || !password){
            return res.status(400).json({message: 'Please provide email and password'});
        }
        const user = await prisma.user.findUnique({
            where: {email: email},
        })
        if(!user){
            return res.status(401).json({message: 'Invalid email or password'});
        }
        const passMatch = await bcrypt.compare(password, user.password);
        if(!passMatch){
            return res.status(401).json({message: 'Invalid email or password'});
        }

        //Update last login
        await prisma.user.update({
            where: {id: user.id},
            data: {lastLogin: new Date()},
        });
        const token = generateToken(user.id);

        res.status(200).json({
            data:{
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role
            },
            token
        });
    } catch(error){
        console.error(error);
        res.status(500).json({message: 'Server error'});
    }
}

//get current user
exports.getMe = async(req,res)=>{
  try{
    res.json({
        data: req.user
    });
} catch(error){
    console.error(error);
    res.status(500).json({message: 'Server error'});
}}
