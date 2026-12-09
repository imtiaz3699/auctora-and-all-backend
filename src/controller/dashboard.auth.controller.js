import { User, UserApp } from "../models/user.model.js"
import mongoose from "mongoose"
import { generateAccessToken, generateDashboardAccessToken, generateDashboardRefreshToken, generateRefreshToken, verifyRefreshToken } from "../utils/token.utils.js"
import { Auction } from "../models/auction.model.js";
import { permission } from "../config/permissions.js";



export const signupDashboard = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { fullName, email, password, appName } = req.body;

        const error = {};

        if (!fullName) error.fullName = "Full name is required.";
        if (!email) error.email = "Email is required.";
        if (!password) error.password = "Password is required.";
        if (!appName) error.appName = "App name is required.";

        if (Object.keys(error).length > 0) {
            return res.status(400).json({ success: false, error });
        }
        await session.withTransaction(async () => {

            const existingUserApp = await UserApp.findOne({
                email,
                appName,
            }).session(session);

            if (existingUserApp) {
                throw new Error("Already registered for this application.");
            }
            let user = await User.findOne({ email }).session(session);
            if (!user) {
                const users = await User.create([{ fullName, email, password, appName: [appName],isSuperAdmin:true }], { session });
                user = users[0];
            } else {
                user = await User.findByIdAndUpdate(user._id, {
                    $addToSet: { appName }
                },
                    {
                        new: true,
                        session
                    }
                )
            }
            await UserApp.create([{ email, appName }], { session })

        });
        return res.status(201).json({
            success: true,
            message: "User registered successfully.",
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            message: e.message
        });
    } finally {
        await session.endSession();
    }
};


export const loginDashboard = async (req, res) => {
    if (!req.body) {
        return res.status(400).json({
            success: false,
            message: "Request body cannot be undefined."
        })
    }
    try {
        const { email, password, appName } = req.body;
        if (!email || !password || !appName) {
            return res.status(400).json({
                success: false,
                message: "Email or password or app name are required."
            })
        }

        const user = await User.findOne({ email })
        console.log(user,'fasdlfjashdlkfjshadljkfha')
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Account does not exists."
            })
        }

        const isPasswordCorrect = await user.comparePassword(password);
        if (!isPasswordCorrect) {
            return res.status(400).json({
                success: false,
                message: "Password is incorrect."
            })
        }
        const userApp = await UserApp.findOne({
            email,
            appName
        })

        const accessToken = generateDashboardAccessToken(user);
        const refreshToken = generateDashboardRefreshToken(user._id);

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 1000,
            path: "/"
        })

        return res.status(200).json({
            success: true,
            message: "Login Successfull",
            data: {
                accessToken,
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    appName: user.appName
                }
            }
        })

    } catch (e) {
        return res.status(500).json({
            success: "False",
            message: `${e.message}`
        })
    }
}

export const getAllUsers = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = Math.ceil((page - 1) * limit);
    const { search, status } = req.query;
    try {
        const filter = {};
        if (search) {
            filter.$or = [
                { fullName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ]
        }
        if (status) {
            filter.status = status;
        }

        const allUsers = await User.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)

        const totalUsers = await User.countDocuments();

        return res.status(200).json({
            success: true,
            data: allUsers,
            pagination: {
                totalUsers,
                currentPage: page,
                totalPages: Math.ceil(totalUsers / limit),
                limit,
            }
        })
    } catch (e) {
        console.log(e);
        return res.sttatus(500).json({
            success: false,
            message: "Server error."
        })
    }
}







