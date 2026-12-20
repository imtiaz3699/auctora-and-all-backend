import AuctionLotCategories from "../models/auctionLot.categories.model.js";

export const createAuctionLotCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        const errors = {};

        if (!name?.trim()) errors.name = "Category name is required.";

        if (Object.keys(errors).length) {
            return res.status(400).json({
                success: false,
                errors,
            });
        }

        const existingCategory = await AuctionLotCategories.findOne({
            name: name?.trim()
        });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists."
            });
        }

        const category = await AuctionLotCategories.create({
            name: name.trim(),
            description: description?.trim() || "",
        });

        return res.status(201).json({
            success: true,
            message: "Category created successfully.",
            data: category,
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            message: `Server error. ${e.message}`
        });
    }
};

export const getAuctionLotCategories = async (req, res) => {
    try {
        const { page = 1, limit = 10, name = "" } = req.query;

        const filter = {};

        if (name.trim()) {
            filter.name = { $regex: name.trim(), $options: "i" };
        }

        const skip = (Number(page) - 1) * Number(limit);

        const [categories, total] = await Promise.all([
            AuctionLotCategories.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),

            AuctionLotCategories.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            data: categories,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(total / Number(limit)),
            },
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            message: `Server error. ${e.message}`
        });
    }
};

export const getAllCategories = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const [categories, total] = await Promise.all([
            AuctionLotCategories.find()
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),
            AuctionLotCategories.countDocuments()
        ])
        return res.status(200).json({
            success: true,
            data: categories,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(total / Number(limit))
            }
        })
    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "Server error."
        })
    }
}



export const getAuctionLotCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await AuctionLotCategories.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: category,
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            message: `Server error. ${e.message}`
        });
    }
};



export const updateAuctionLotCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        if (!name?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const category = await AuctionLotCategories.findByIdAndUpdate(id, { name, description });
        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }
        return res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            data: category,
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            message: `Server error. ${e.message}`
        });
    }
};

export const deleteAuctionLotCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await AuctionLotCategories.findByIdAndDelete(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully.",
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            message: `Server error. ${e.message}`
        });
    }
};