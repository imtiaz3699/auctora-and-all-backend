import { User, UserApp } from "../models/user.model.js";

export const signup = async (req, res) => {
    if (!req.body) {
        return res.status(400).json({
            success: false,
            message: "Request body is required."
        })
    }
    try {
        const { fullName, email, password, appName } = req.body;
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
