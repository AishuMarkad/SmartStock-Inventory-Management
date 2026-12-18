
const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

function isMissingNumericValue(value) {
  return value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim() === "") ||
    (typeof value !== "number" && typeof value !== "string");
}

// GET: Fetch all products and support search
router.get("/", async (req, res) => {
  try {
    const { search, category, status } = req.query;
    const filter = {};

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { sku: { $regex: safeSearch, $options: "i" } },
        { category: { $regex: safeSearch, $options: "i" } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (status === "out") {
      filter.quantity = 0;
    } else if (status === "low") {
      filter.$expr = {
        $and: [
          { $gt: ["$quantity", 0] },
          { $lte: ["$quantity", { $ifNull: ["$lowStockThreshold", 10] }] },
        ],
      };
    } else if (status === "in") {
      filter.$expr = {
        $gt: ["$quantity", { $ifNull: ["$lowStockThreshold", 10] }],
      };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch products." });
  }
});

// GET: Dashboard statistics
router.get("/stats", async (req, res) => {
  try {
    const products = await Product.find();

    const stats = products.reduce(
      (result, product) => {
        const quantity = Number(product.quantity) || 0;
        const price = Number(product.price) || 0;
        const threshold = Number(product.lowStockThreshold ?? 10);

        result.totalProducts += 1;
        result.totalUnits += quantity;
        result.inventoryValue += quantity * price;

        if (quantity === 0) {
          result.outOfStock += 1;
        } else if (quantity <= threshold) {
          result.lowStock += 1;
        } else {
          result.inStock += 1;
        }

        return result;
      },
      {
        totalProducts: 0,
        totalUnits: 0,
        inventoryValue: 0,
        lowStock: 0,
        outOfStock: 0,
        inStock: 0,
      }
    );

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: "Failed to load dashboard statistics." });
  }
});

// POST: Add a product
router.post("/", async (req, res) => {
  try {
    const { name, sku, category, quantity, price, lowStockThreshold } = req.body;

    if (
      !name?.trim() ||
      !sku?.trim() ||
      !category?.trim() ||
      isMissingNumericValue(quantity) ||
      isMissingNumericValue(price)
    ) {
      return res.status(400).json({
        message: "Name, SKU, category, quantity and price are required.",
      });
    }

    if (
      !Number.isFinite(Number(quantity)) ||
      !Number.isFinite(Number(price)) ||
      Number(quantity) < 0 ||
      Number(price) < 0 ||
      !Number.isInteger(Number(quantity))
    ) {
      return res.status(400).json({
        message: "Quantity must be a non-negative whole number and price must be non-negative.",
      });
    }

    if (
      lowStockThreshold !== undefined &&
      (isMissingNumericValue(lowStockThreshold) ||
        !Number.isInteger(Number(lowStockThreshold)) ||
        Number(lowStockThreshold) < 0)
    ) {
      return res.status(400).json({
        message: "Low-stock threshold must be a non-negative whole number.",
      });
    }

    const product = await Product.create({
      name: name.trim(),
      sku: sku.trim(),
      category: category.trim(),
      quantity: Number(quantity),
      price: Number(price),
      lowStockThreshold:
        lowStockThreshold === undefined ? 10 : Number(lowStockThreshold),
    });

    res.status(201).json(product);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This SKU already exists. Please use a unique SKU.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: "Failed to create product." });
  }
});

// PUT: Update a product
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const { name, sku, category, quantity, price, lowStockThreshold } = req.body;

    if (
      !name?.trim() ||
      !sku?.trim() ||
      !category?.trim() ||
      isMissingNumericValue(quantity) ||
      isMissingNumericValue(price)
    ) {
      return res.status(400).json({
        message: "Name, SKU, category, quantity and price are required.",
      });
    }

    if (
      !Number.isFinite(Number(quantity)) ||
      !Number.isFinite(Number(price)) ||
      Number(quantity) < 0 ||
      Number(price) < 0 ||
      !Number.isInteger(Number(quantity))
    ) {
      return res.status(400).json({
        message: "Enter a valid quantity and price.",
      });
    }

    const hasLowStockThreshold =
      Object.prototype.hasOwnProperty.call(req.body, "lowStockThreshold");

    if (
      hasLowStockThreshold &&
      (isMissingNumericValue(lowStockThreshold) ||
        !Number.isInteger(Number(lowStockThreshold)) ||
        Number(lowStockThreshold) < 0)
    ) {
      return res.status(400).json({
        message: "Low-stock threshold must be a non-negative whole number.",
      });
    }

    const update = {
      name: name.trim(),
      sku: sku.trim(),
      category: category.trim(),
      quantity: Number(quantity),
      price: Number(price),
    };

    if (hasLowStockThreshold) {
      update.lowStockThreshold = Number(lowStockThreshold);
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    res.json(product);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This SKU already belongs to another product.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: "Failed to update product." });
  }
});

// DELETE: Remove a product
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    res.json({ message: "Product deleted successfully.", id: product._id });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete product." });
  }
});

module.exports = router;
