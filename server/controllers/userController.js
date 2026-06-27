const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const{getDB}=require('../config/db');
const{sendVerificationEmail,sendEmail}=require("../services/sendermail");
const registerUser=async(req,res)=>{
    try{
        const {name,email,password,role,phone_number}=req.body;
        const db=getDB();
        const normalizedEmail=email.toLowerCase();
        const existingUser=await db.collection('users').findOne({email});
        if(existingUser){
            return res.status(400).json({message: 'User already exists'});
        }
        const hashedPassword=await bcrypt.hash(password,10);
        const result=await db.collection('users').insertOne({
            name,
            email:normalizedEmail,
            password:hashedPassword,
            phone_number:phone_number || " ",
            role:role||"user",
            isVerified:false,
            createdAt:new Date()
        });
        const token=jwt.sign(
            {userId:result.insertedId,email:normalizedEmail},
            process.env.JWT_SECRET,
            {expiresIn:'1d'}
        );
        await sendVerificationEmail(normalizedEmail,name,token);
        res.status(201).json({
            message: 'User registered successfully',
            userId:result.insertedId});
    }catch(error){
        res.status(500).json({
            message: 'Server error',
            error:error.message})
    }
};
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role
    },
    "access_secret_key",
    { expiresIn: '15m' }
  );
};
    const generateRefreshToken=(user)=>{
        return jwt.sign(
            {
                id:user._id,
                email:user.email,
                role:user.role
            },
            "refresh_secret_key",
            {expiresIn:'7d'}
        );
    };
    const loginUser=async(req,res)=>{
        try{
            const {email,password}=req.body;
            const db=getDB();
            const user=await
db.collection('users').findOne({email:email.toLowerCase()});
            if(!user){
                return res.status(400).json({message: "Invalid email"});
            }

            const isMatch=await bcrypt.compare(password,user.password);
            if(!isMatch){
                return res.status(400).json({message: "Invalid password"});
            }
            const accessToken = generateToken(user);
            const refreshToken = generateRefreshToken(user);
            await db.collection('users').updateOne({_id:user._id},
                {$set:{refreshToken:refreshToken}}
            );
            res.status(200).json({
                message: "Login successful",
                accessToken,
                refreshToken,
                user:{
                    id:user._id,
                    name:user.name,
                    email:user.email,
                    role:user.role
                }
            });
        }catch(error){
            res.status(500).json({message: 'Server error',error:error.message});
        }
    };
    const refreshToken=async(req,res)=> {
        try {
            const {refreshToken}=req.body;
            if(!refreshToken){
                return res.status(401).json({message: 'Refresh tokenrequired' } ) ;
            }
        let decoded;
        try{
            decoded=jwt.verify(refreshToken,"refresh_secret_key");
        }
        catch(err){
            return res.status(401).json({message: 'Invalid or expiredrefresh token'});
        }
        const db=getDB();
        const user=await
db.collection('users').findOne({email:decoded.email,refreshToken:refreshToken});
        if(!user){
            return res.status(401).json({message: 'Invalid refresh token'});
        }
        const newAccessToken = generateToken(user);
        const newRefreshToken = generateRefreshToken(user);
        await db.collection('users').updateOne({_id:user._id},{$set:{refreshToken:newRefreshToken}});
        res.status(200).json({
            accessToken:newAccessToken,
            refreshToken:newRefreshToken,
        });
    }
    catch(error){
        res.status(500).json({
            message:"Server error during refresh",
            error:error.message
        });
    }
};
module.exports = { loginUser, registerUser, refreshToken };