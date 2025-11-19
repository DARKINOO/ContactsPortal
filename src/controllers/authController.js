const User = require('../models/User');
const jwt = require('jsonwebtoken');

//generate jwt token
const generateToken = (userId)=>{
    return jwt.sign({id: userId}, process.env.JWT_SECRET, {
        expiresIn: '7d'
    });
};

//register user
exports.register = async(req,res)=>{
    try{
        const {firstName, lastName, email, role, password} = req.body;

        //check if user exists
        let user = await User.findOne({email});
        if(user){
            return  res.status(400).json({message: 'User already exists'});
        }

        const newUser = await User.create({
            firstName,
            lastName,
            email,
            role,
            password,
        });
        const token = generateToken(newUser._id);

        res.status(201).json({
            data:{
                id: newUser._id,
                firstName: newUser.firstName,
                lastName: newUser.lastName,
                email: newUser.email,
                role : newUser.role
            },
            token
        });
    } catch(error){
        console.error(error);
        res.status(500).json({message: 'Server error'});
    }
};

//login user
exports.login = async(req,res)=>{
    try{
        const{email, password} = req.body;

        //validate input
        if(!email || !password){
            return res.status(400).json({message: 'Please provide email and password'});
        }
          
        const user = await User.findOne({email});
        if(!user || !(await user.comparePassword(password))){
            return res.status(401).json({message: 'Invalid email or password'});
        }

        user.lastlogin = new Date();
        await user.save();
        const token = generateToken(user._id);

        res.status(200).json({
            data:{
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role : user.role
            },
            token
        });
    } catch(error){
        console.error(error);
        res.status(500).json({message: 'Server error'});
    }
};

//get current user
exports.getMe = async(req,res)=>{
    res.json({
        data: req.user
    });
};