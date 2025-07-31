const jwt=require('jsonwebtoken');
const User=require('../models/User');

const auth=async(req,res,next)=>{
    try{
        const token=req.header('Authorization')?.replace('Bearer ',"");
        if(!token){
            return res.status(401).send({error:"Authentication required"});
        }
        const decoded=jwt.verify(token,process.env.JWT_SECRET);
        const user=await User.findById(decoded.userId).select('-password');
        if(!user|| !user.isActive){
            return res.status(401).json({message:"user not found"});
        }
        req.user=user;
        next();
    }catch(err){
        console.error(err);
        res.status(401).json({message:"Token is invalid or expired"});
    }
}
module.exports = auth;