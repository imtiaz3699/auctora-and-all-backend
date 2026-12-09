import jwt from 'jsonwebtoken'

export const generateDashboardAccessToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            email: user.email,
            appName: user.appName,
            isSuperAdmin: user.isSuperAdmin,
        },
        process.env.ACCESS_TOKEN_DASHBOARD_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m"
        }
    );
}

export const generateDashboardRefreshToken = (id) => {
    return jwt.sign(
        {
            id: id,
        },
        process.env.REFRESH_TOKEN_DASHBOARD_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d",
        }
    )
}
export const generateAccessToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            email: user.email,
            appName: user.appName,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m"
        }
    );
}
export const generateRefreshToken = (id) => {
    return jwt.sign(
        {
            id: id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d",
        }
    )
}

export const verifyAccessToken = (token) => {
    return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
}
export const verifyRefreshToken = (token) => {
    return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
}
export const verifyDashboardRefreshToken = (token) => {
    return jwt.verify(token, process.env.REFRESH_TOKEN_DASHBOARD_SECRET);
}
export const verfiyDashboardAccessToken = (token) => {
    return jwt.verify(token, process.env.ACCESS_TOKEN_DASHBOARD_SECRET);
}

