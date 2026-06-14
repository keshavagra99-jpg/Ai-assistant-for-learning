import  jwt from 'jsonwebtoken';
import User from '../models/User.js';

//Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({id},process.env.JWT_SECRET,{
        expiresIn:process.env.JWT_EXPIRES || "7d",
    });
};

// @desc Register a new user
// @route POST /api/auth/register
// @access Public

export const register = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        // Check if user already exists
        const userExists = await User.findOne({
            $or: [{ email }]
        });

        if (userExists) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            });
        }

        // Create new user
        const user = await User.create({
            username,
            email,
            password
        });

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user
        });

    } catch (error) {
        next(error);
    }
};


//@desc login user
//@route POST /api/auth/login
//@access Public

export const login = async (req,res,next)=>{    
       try{
        const { email, password } = req.body;

        // Check if email and password are provided
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password"
            });
        }

        // Find user & select password field
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Generate token
        const token = generateToken(user._id);

        // Remove password from user object before sending
        const userObj = user.toObject();
        delete userObj.password;

        res.status(200).json({
            success: true,
            token,
            user: userObj
        });
    }catch(error){
        next(error);
    }
};

//@desc get user profile
//@route GET /api/auth/profile
//@access Private
export const getProfile = async (req,res,next)=>{
       try{
        const user = await User.findById(req.user.id);
        res.status(200).json({
            success: true,
            user
        });
    }catch(error){
        next(error);
    }
};


//@desc update user profile
//@route PUT /api/auth/profile
//@access Private
export const updateProfile = async (req,res,next)=>{
       try{
        const { username, email, profileImage } = req.body;
        
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (username) user.username = username;
        if (email) user.email = email;
        if (profileImage !== undefined) user.profileImage = profileImage;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });
    }catch(error){
        next(error);
    }
};

//@desc change user password    
//@route POST /api/auth/change-password
//@access Private
export const changePassword = async (req,res,next)=>{
       try{
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide current and new password"
            });
        }

        const user = await User.findById(req.user.id).select('+password');
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Verify current password
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });
    }catch(error){
        next(error);
    }
};

