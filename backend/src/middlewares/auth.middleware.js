const jwt = require("jsonwebtoken");

// Verify JWT Token
const protect = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Check token existence
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access denied. No token provided."
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (
            !decoded ||
            typeof decoded !== "object" ||
            Array.isArray(decoded) ||
            typeof decoded.userId !== "string" ||
            !decoded.userId.trim()
        ) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        // Store user data in request
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = { protect };