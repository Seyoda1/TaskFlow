const prisma = require("../config/database");

// Create Category Controller
const createCategory = async (req, res) => {
    try {
        const { name, color } = req.body;

        // Check category name
        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        // Create category
        const category = await prisma.category.create({
            data: {
                name: name.trim(),
                color: color || "#64748b",
                userId: req.user.userId
            }
        });

        res.status(201).json({
            message: "Category created successfully",
            category
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create category"
        });
    }
};

// Get All Categories Controller
const getCategories = async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            where: {
                userId: req.user.userId
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.status(200).json({
            message: "Categories retrieved successfully",
            categories
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve categories"
        });
    }
};

// Update Category Controller
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, color } = req.body;

        // Check if category exists and belongs to user
        const existingCategory = await prisma.category.findFirst({
            where: {
                id,
                userId: req.user.userId
            }
        });

        if (!existingCategory) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        // Update category
        const updatedCategory = await prisma.category.update({
            where: { id },
            data: {
                name,
                color
            }
        });

        res.status(200).json({
            message: "Category updated successfully",
            category: updatedCategory
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update category"
        });
    }
};

// Delete Category Controller
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if category exists and belongs to user
        const existingCategory = await prisma.category.findFirst({
            where: {
                id,
                userId: req.user.userId
            }
        });

        if (!existingCategory) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        // Delete category
        await prisma.category.delete({
            where: { id }
        });

        res.status(200).json({
            message: "Category deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete category"
        });
    }
};


module.exports = {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory
};
