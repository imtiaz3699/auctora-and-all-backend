import { UserApp, User } from "../../../models/user.model.js";
import Role from "../../../models/role.model.js";
export const authorizePermissions = (permission) => {

    return async (req, res, next) => {
        try {
            if (req.user.isSuperAdmin === true) {
                return next();
            }
            const userApp = await UserApp.findOne({
                email: req.user.email,
                appName: "auctionDashboard"
            })
            if (!userApp) {
                return res.status(403).json({
                    success: false,
                    message: "Dashboard access denied."
                })
            }

            const role = await Role.findById(userApp.roleId);

            if (!role) {
                return res.status(403).json({
                    success: false,
                    message: "Role not found.",
                })
            }
            if (role.permissions.includes('all')) {
                req.userApp = userApp;
                req.role = role;
                return next()
            }
            if (!role.permissions.includes(permission)) {
                return res.status(403).json({
                    success: false,
                    message: "You don't have permission to access this route."
                })
            }
            req.userApp = userApp;
            req.role = role;
            next();
        } catch (e) {
            console.log(e);
            return res.status(500).json({
                success: false,
                message: "Authorization failed."
            })
        }
    }
}