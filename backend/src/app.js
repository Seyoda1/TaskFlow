
const express = require("express");
const cors = require("cors");

const app = express();

// Routes
const authRoutes = require("./routes/auth.routes");
const taskRoutes = require("./routes/task.routes");
const { protect } = require("./middlewares/auth.middleware");
const categoryRoutes = require("./routes/category.routes");


// Middlewares
app.use(cors());
app.use(express.json());

// Routes Registration
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/categories", categoryRoutes);

// Home Route
app.get("/", (req, res) => {
    res.json({
        message: "TaskFlow API is running!"
    });
});

// Protected Test Route
app.get("/api/auth/me", protect, (req, res) => {
    res.json({
        message: "Access granted",
        user: req.user
    });
});

module.exports = app;
