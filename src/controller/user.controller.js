import { User, UserApp } from "../models/user.model.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/token.utils.js";

export const signup = async (req, res) => {
    if (!req.body) {
        return res.status(400).json({
            success: false,
            message: "Request body is required."
        })
    }
    try {
        const { fullName, email, password, appName } = req.body;
        if (appName !== "auctora") {
            return res.status(400).json({
                success: false,
                message: "Invalid application name."
            })
        }
        if (!fullName) {
            return res.status(400).json({
                success: false,
                message: "Full name, email,appName and password are required."
            })
        }

        const existingUserApp = await UserApp.findOne({
            email,
            appName,
        })
        if (existingUserApp) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered for this application...",
            })
        }
        await UserApp.create({
            email,
            appName,
        })
        const user = await User.create({
            fullName,
            email,
            password,
            appName,
        })
        return res.status(201).json({
            success: true,
            message: "User registered successfully."
        })

    } catch (e) {
        if (e.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered for this application."
            })
        }
        return res.status(500).json({
            success: false,
            message: "Something went wrong.",
            error: e.message,
        });
    }
}


export const login = async (req, res) => {
    try {
        const { email, password, appName } = req.body;
        if (appName !== "auctora") {
            return res.status(400).json({
                success: false,
                message: "Invalid application name."
            })
        }
        if (!email || !password || !appName) {
            return res.status(400).json({
                success: false,
                message: "Email or password or app name are required."
            })
        }
        const user = await User.findOne({
            email,
            appName
        })
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid email, password or application."
            })
        }
        const isPasswordCorrect = await user.comparePassword(password);

        if (!isPasswordCorrect) {
            return res.status(400).json({
                success: false,
                message: "Invalid email, password or application."
            })
        }
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user._id);
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 1000,
            path: "/",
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
                    appName: user.appName,
                },
            }
        })
    } catch (e) {
        return res.status(500).json({
            success: "False",
            message: `${e.message}`
        })
    }
}



export const getRefreshedAccessToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Please login again.",
            })
        }

        const decoded = verifyRefreshToken(refreshToken);

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists."
            })
        }

        const accessToken = generateAccessToken(user);

        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully.",
            data: {
                accessToken: accessToken,
                user,
            }
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: e.message
        })
    }
}


export const logout = async (req, res) => {
    try {
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
        })
        return res.status(200).json({
            success: true,
            message: "Logout successful.",
        });
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: e.message,
        });
    }
}