const prisma = require("../config/database");

const isValidPriority = (value) => ["LOW", "MEDIUM", "HIGH"].includes(value);
const isValidStatus = (value) => ["TODO", "IN_PROGRESS", "DONE"].includes(value);

// Create Task Controller
const createTask = async (req, res) => {
    try {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({
                message: "Invalid request body"
            });
        }

        const { title, description, priority, dueDate, categoryId } = req.body;

        // Check title
        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        if (description !== undefined && typeof description !== "string") {
            return res.status(400).json({
                message: "Invalid description"
            });
        }

        if (priority !== undefined && !isValidPriority(priority)) {
            return res.status(400).json({
                message: "Invalid priority value"
            });
        }

        if (dueDate !== undefined && dueDate !== null && !isValidDueDate(dueDate)) {
            return res.status(400).json({
                message: "Invalid due date"
            });
        }

        if (categoryId !== undefined && categoryId !== null &&
            (typeof categoryId !== "string" || !categoryId.trim())) {
            return res.status(400).json({
                message: "Invalid category ID"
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

        if (search !== undefined && typeof search !== "string") {
            return res.status(400).json({
                message: "Invalid search value"
            });
        }

        // Validate status
        if (status && !isValidStatus(status)) {
            return res.status(400).json({
                message: "Invalid status value"
            });
        }

        // Validate priority
        if (priority && !isValidPriority(priority)) {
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

// Accept ISO dates and timestamps, checking the calendar date as well.
const isValidDueDate = (value) => {
    if (typeof value !== "string") return false;

    const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.exec(value);
    if (!match) return false;

    const [, year, month, day, hour, minute, second] = match.map(Number);
    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) return false;
    if (hour > 23 || minute > 59 || second > 59) return false;

    return !Number.isNaN(new Date(value).getTime());
};

// Update Task Controller
const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({
                message: "Invalid request body"
            });
        }

        const { title, description, status, priority, dueDate, categoryId } = req.body;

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

        if (title !== undefined && (typeof title !== "string" || !title.trim())) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        if (description !== undefined && description !== null && typeof description !== "string") {
            return res.status(400).json({
                message: "Invalid description"
            });
        }

        if (status !== undefined && !isValidStatus(status)) {
            return res.status(400).json({
                message: "Invalid status value"
            });
        }

        if (priority !== undefined && !isValidPriority(priority)) {
            return res.status(400).json({
                message: "Invalid priority value"
            });
        }

        if (dueDate !== undefined && dueDate !== null && !isValidDueDate(dueDate)) {
            return res.status(400).json({
                message: "Invalid due date"
            });
        }

        if (categoryId !== undefined && categoryId !== null) {
            if (typeof categoryId !== "string" || !categoryId.trim()) {
                return res.status(400).json({
                    message: "Invalid category ID"
                });
            }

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

        // Update task
        const updatedTask = await prisma.task.update({
            where: { id, userId: req.user.userId },
            data: {
                title: title === undefined ? undefined : title.trim(),
                description,
                status,
                priority,
                ...(dueDate !== undefined && {
                    dueDate: dueDate === null ? null : new Date(dueDate)
                }),
                ...(categoryId !== undefined && { categoryId })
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