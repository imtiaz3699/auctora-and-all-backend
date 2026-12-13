import { User, UserApp } from '../../../models/user.model.js'
import mongoose from "mongoose"
export const createDashboardUser = async (req, res) => {
    const { fullName, email, password, appName, roleId } = req.body;
    const session = await mongoose.startSession();
    try {
        const errors = {};
        if (!fullName) {
            errors.fullName = "Full name is required."
        }
        if (!email) {
            errors.email = "Email is required."
        }
        if (!password) {
            errors.password = "Password is required."
        }
        if (!appName) {
            errors.appName = "Appname is required."
        }
        if (!roleId) {
            errors.roleId = "RoleId is required."
        }
        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                success: false,
                errors
            })
        }


        await session.withTransaction(async () => {
            const userAppExists = await UserApp.findOne({ email, appName }).session(session);

            if (userAppExists) {
                res.status(400).json({
                    success: false,
                    message: "User already exists for this app."
                })

            }
            let user = await User.findOne({ email }).session(session);
            if (!user) {
                if (roleId && !mongoose.Types.ObjectId.isValid(roleId)) {
                    return res.status(400).json({
                        success: false,
                        message: "Please select a correct role."
                    })
                }
                const users = await User.create([{ fullName, email, password, appName: [appName] }], { session });
                user = users[0]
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
            await UserApp.create([{ email, appName, roleId }], { session })
        })
        return res.status(201).json({
            success: true,
            message: "User registerd sucessfully."
        })

    } catch (error) {
        console.log(error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message
        });
    } finally {
        await session.endSession();
    }
}


export const updateUser = async (req, res) => {
    const { id } = req.params;
    const session = await mongoose.startSession();
    if (!req.body) {
        res.status(400).json({
            success: false,
            message: "Request body is empty."
        })
    }
    try {
        const { fullName, email, password, roleId } = req.body;
        if (roleId && !mongoose.Types.ObjectId.isValid(roleId)) {
            return res.status(400).json({
                success: false,
                message: "Please select correct role."
            })
        }
        await session.withTransaction(async () => {

            const user = await User.findById(id).session(session);

            if (!user) {
                const error = new Error("User not found.");
                error.statusCode = 404;
                throw error;
            }

            // Update user details
            const userData = {};

            if (fullName) userData.fullName = fullName;
            if (email) userData.email = email;
            if (password) userData.password = password;

            if (Object.keys(userData).length) {
                await User.findByIdAndUpdate(
                    id,
                    { $set: userData },
                    { session, runValidators: true }
                );
            }

            // Update application role

            await UserApp.findOneAndUpdate(
                {
                    email: user.email,
                    appName: "auctionDashboard"
                },
                {
                    $set: { roleId }
                },
                {
                    session,
                    runValidators: true
                }
            );

            if (email) {
                await UserApp.findOneAndUpdate(
                    {
                        email: user.email,
                        appName: "auctionDashboard"
                    },
                    {
                        $set: { email }
                    },
                    {
                        session,
                        runValidators: true
                    }
                );
            }
        });

        return res.status(200).json({
            success: true,
            message: "User updated successfully."
        });

    } catch (e) {
        console.log(e);

        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "Server error"
        });

    } finally {
        await session.endSession();
    }
};


export const getAllUsers = async (req, res) => {
    const { email, name, status } = req.query;
    const page = parseInt(req.query.page || 1);
    const limit = parseInt(req.query.limit || 10);

    const skip = (page - 1) * limit;
    try {
        const [users, total] = await Promise.all([
            User.aggregate([
                {
                    $match: {
                        appName: {
                            $in: ["auction", "auctionDashboard"]
                        },
                        ...(name && {
                            fullName: {
                                $regex: name,
                                $options: "i"
                            }
                        }),
                        ...(email && {
                            email: {
                                $regex: email,
                                $options: "i"
                            }
                        }),
                        ...(status !== undefined && status !== null && {
                            status: status === "true"
                        })
                    },

                },
                {
                    $sort: { createdAt: -1 }
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                },
                {
                    $lookup: {
                        from: "userapps",
                        localField: "email",
                        foreignField: "email",
                        as: "userApps"
                    }
                },
                {
                    $lookup: {
                        from: "roles",
                        localField: "userApps.roleId",
                        foreignField: "_id",
                        as: "roles"
                    }
                },
                {
                    $unwind: {
                        path: "$roles",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        fullName: 1,
                        email: 1,
                        appName: 1,
                        createdAt: 1,
                        status: 1,
                        roles: 1,
                    }
                },
                // {
                //     $unwind: "$userApps"
                // }
            ]),
            User.countDocuments({
                appName: {
                    $in: ["auction", "auctionDashboard"]
                }
            })
        ])


        return res.status(200).json({
            success: true,
            data: users,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page < Math.ceil(total / limit),
                hasPrevPage: page > 1
            }
        })
    } catch (e) {
        console.log(e)
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "Server error"

        })
    }
}



export const deleteUser = async (req, res) => {
    const { id } = req.params;
    const { appName } = req.body;

    const session = await mongoose.startSession();

    try {
        // Prevent deleting yourself
        if (req.user.id.toString() === id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete yourself."
            });
        }

        await session.withTransaction(async () => {
            const user = await User.findOneAndUpdate(
                { _id: id, appName },
                { $pull: { appName } },
                { new: true, session }
            );

            if (!user) {
                const error = new Error("User does not exist in this application.");
                error.statusCode = 404;
                throw error;
            }

            // Delete only this application's association
            await UserApp.findOneAndDelete({
                email: user.email,
                appName
            }).session(session);

            // Delete the main user if no applications remain
            if (user.appName.length === 0) {
                await User.findByIdAndDelete(user._id).session(session);
            }
        });

        return res.status(200).json({
            success: true,
            message: "User deleted successfully."
        });

    } catch (e) {
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message
        });
    } finally {
        await session.endSession();
    }
};



