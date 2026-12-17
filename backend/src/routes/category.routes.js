const express = require("express");
const router = express.Router();

const {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory
} = require("../controllers/category.controller");
const { protect } = require("../middlewares/auth.middleware");

// Routes
router.post("/", protect, createCategory);
router.get("/", protect, getCategories);
router.patch("/:id", protect, updateCategory);
router.delete("/:id", protect, deleteCategory);

module.exports = router;