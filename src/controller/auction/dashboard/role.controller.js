
import Role from "../../../models/role.model.js";
import { permission as dashboardPermissions, permission } from '../../../config/permissions.js'
import mongoose from "mongoose";



export const createRole = async (req, res) => {
    if (!req.body) {
        return res.status(400).json({
            success: false,
            messsage: "Request body is requird."
        })
    }
    try {
        const { name, appName, permissions: selectedPermissions } = req.body;
        const errors = {};

        if (!name?.trim()) errors.name = "Role Name is required."
        if (!appName) errors.appName = "Application name is required."

        if (!Array.isArray(selectedPermissions)) {
            errors.permissions = "Permissions must be an array."
        }

        if (Object.keys(errors).length) {
            return res.status(400).json({
                success: false,
                errors,
            })
        }
        const appPermissions = dashboardPermissions[appName];
        if (!appPermissions) {
            return res.status(400).json({
                success: false,
                message: "Invalid application."
            })
        }
        const allowedPermissions = Object.values(appPermissions)
            .flatMap(group => group?.permissions?.map(p => p.value));
        console.log(allowedPermissions,'fasdlfjsda')
        const invalidPermissions = selectedPermissions.filter(permission => !allowedPermissions.includes(permission))

        if (invalidPermissions.length) {
            return res.status(400).json({
                success: false,
                message: "Invalid permissions selected.",
                invalidPermissions,
            })
        }
        const existingRole = await Role.findOne({
            name: name.trim(),
            appName
        })
        if (existingRole) {
            return res.status(409).json({
                success: false,
                message: "Role already exists for this application."
            })
        }
        const role = await Role.create({
            name: name.trim(),
            appName,
            permissions: [...new Set(selectedPermissions)]
        })

        return res.status(201).json({
            success: true,
            message: "Role created successfully.",
            data: role,
        })

    } catch (e) {
        return res.status(500).json({
            success: false,
            message: `Server error. ${e}`
        })
    }
}


export const updateRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, appName, permissions: selectedPermissions } = req.body;

        const errors = {};

        if (!name?.trim()) errors.name = "Role Name is required.";
        if (!appName) errors.appName = "Application name is required.";

        if (!Array.isArray(selectedPermissions)) {
            errors.permissions = "Permissions must be an array.";
        }

        if (Object.keys(errors).length) {
            return res.status(400).json({
                success: false,
                errors,
            });
        }

        // Check if role exists
        const existingRole = await Role.findById(id);

        if (!existingRole) {
            return res.status(404).json({
                success: false,
                message: "Role not found."
            });
        }

        // Validate application
        const appPermissions = dashboardPermissions[appName];

        if (!appPermissions) {
            return res.status(400).json({
                success: false,
                message: "Invalid application."
            });
        }

        // Validate permissions
        const allowedPermissions = Object.values(appPermissions)
            .flatMap(group => group.permissions.map(p => p.value));

        const invalidPermissions = selectedPermissions.filter(
            permission => !allowedPermissions.includes(permission)
        );

        if (invalidPermissions.length) {
            return res.status(400).json({
                success: false,
                message: "Invalid permissions selected.",
                invalidPermissions,
            });
        }

        // Check duplicate role name (excluding current role)
        const duplicateRole = await Role.findOne({
            _id: { $ne: id },
            name: name.trim(),
            appName
        });

        if (duplicateRole) {
            return res.status(409).json({
                success: false,
                message: "Role already exists for this application."
            });
        }

        // Update role
        existingRole.name = name.trim();
        existingRole.appName = appName;
        existingRole.permissions = [...new Set(selectedPermissions)];

        await existingRole.save();

        return res.status(200).json({
            success: true,
            message: "Role updated successfully.",
            data: existingRole,
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            message: `Server error. ${e}`
        });
    }
};

export const getAllRoles = async (req, res) => {
    try {
        const roles = await Role.find({
            appName: "auctionDashboard",
        })
            .select("name appName permissions createdAt updatedAt")
            .sort({ createdAt: -1 })
        return res.status(200).json({
            success: true,
            message: "Roles fetched successfully.",
            data: roles
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }
}


export const deleteRole = async (req, res) => {
    try {
        const { roleId } = req.params;

        if (!roleId) {
            return res.status(400).json({
                success: false,
                message: "Role ID is required."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(roleId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role ID."
            });
        }

        const role = await Role.findOne({
            _id: roleId,
            appName: "auctionDashboard"
        });

        if (!role) {
            return res.status(404).json({
                success: false,
                message: "Role not found."
            });
        }

        await Role.findByIdAndDelete(roleId);

        return res.status(200).json({
            success: true,
            message: "Role deleted successfully."
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            message: `Server error. ${e.message}`
        });
    }
};



export const getPermissions = async (req, res) => {
    try {
        const permissions = permission.auctionDashboard;
        return res.status(200).json({
            success: true,
            message: "Permissions fetched.",
            permissions: permissions
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }
}