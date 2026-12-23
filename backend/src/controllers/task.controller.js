const prisma = require("../config/database");

// Create Task Controller
const createTask = async (req, res) => {
    try {
        const { title, description, priority, dueDate, categoryId } = req.body;

        // Check title
        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        // Check if category belongs to logged-in user
        if (categoryId) {
            const category = await prisma.category.findFirst({
                where: {
                    id: categoryId,
                    userId: req.user.userId
                }
            });

            if (!category) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }
        }

        // Create task
        const task = await prisma.task.create({
            data: {
                title: title.trim(),
                description,
                priority,
                dueDate: dueDate ? new Date(dueDate) : null,
                categoryId: categoryId || null,

                // Link task to logged-in user
                userId: req.user.userId
            }
        });

        res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create task"
        });
    }
};

// Get All Tasks Controlle

const getTasks = async (req, res) => {
    try {
        const { search, status, priority } = req.query;

        // Allowed values
        const allowedStatuses = ["TODO", "IN_PROGRESS", "DONE"];
        const allowedPriorities = ["LOW", "MEDIUM", "HIGH"];

        // Validate status
        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status value"
            });
        }

        // Validate priority
        if (priority && !allowedPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid priority value"
            });
        }

        const tasks = await prisma.task.findMany({
            where: {
                userId: req.user.userId,

                ...(search && {
                    title: {
                        contains: search,
                        mode: "insensitive"
                    }
                }),

                ...(status && { status }),

                ...(priority && { priority })
            },
            include: {
                category: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.status(200).json({
            message: "Tasks retrieved successfully",
            tasks
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve tasks"
        });
    }
};

// Update Task Controller
const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, status, priority, dueDate } = req.body;

        // Check if task exists and belongs to user
        const existingTask = await prisma.task.findFirst({
            where: {
                id,
                userId: req.user.userId
            }
        });

        if (!existingTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        // Update task
        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                title,
                description,
                status,
                priority,
                dueDate: dueDate ? new Date(dueDate) : null
            }
        });

        res.status(200).json({
            message: "Task updated successfully",
            task: updatedTask
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update task"
        });
    }
};

// Delete Task Controller
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if task exists and belongs to user
        const existingTask = await prisma.task.findFirst({
            where: {
                id,
                userId: req.user.userId
            }
        });

        if (!existingTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        // Delete task
        await prisma.task.delete({
            where: { id }
        });

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete task"
        });
    }
};



module.exports = {
    createTask,
    getTasks,
    updateTask,
    deleteTask };