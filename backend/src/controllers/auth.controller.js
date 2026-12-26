
const prisma = require("../config/database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const isValidEmail = (email) => /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email);

// Register Controller
const register = async (req, res) => {
    try {
        const { name: rawName, email: rawEmail, password } = req.body ?? {};
        const name = typeof rawName === "string" ? rawName.trim() : "";
        const email = typeof rawEmail === "string" ? rawEmail.trim() : "";

        // Check required fields
        if (!name || !email || typeof password !== "string" || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                message: "Invalid email format"
            });
        }

        if (Array.from(password).length < 8 || Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Password must be at least 8 characters and at most 72 UTF-8 bytes"
            });
        }

        // Check if email already exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        let user;
        try {
            user = await prisma.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword
                }
            });
        } catch (error) {
            if (error?.code === "P2002") {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }
            throw error;
        }

        // Return response without password
        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};


// Login Controller
const login = async (req, res) => {
    try {
        const { email: rawEmail, password } = req.body ?? {};
        const email = typeof rawEmail === "string" ? rawEmail.trim() : "";

        // Check required fields
        if (!email || typeof password !== "string" || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                message: "Invalid email format"
            });
        }

        // Find user by email
        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password with hashed password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT Token
        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = { register, login };