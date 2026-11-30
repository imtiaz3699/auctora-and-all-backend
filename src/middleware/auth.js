import { verifyAccessToken } from "../utils/token.utils.js";
export const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        console.log(authHeader)
        if (!authHeader || !authHeader.startsWith("Bearer")) {
            return res.status(401).json({
                success: false,
                message: "Access token is required."
            })
        }
        const token = authHeader.split(" ")[1]
        const decoded = verifyAccessToken(token);
        
        req.user = decoded;
        next();
    } catch (e) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expire token."
        })
    }
}