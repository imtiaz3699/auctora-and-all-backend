import { Lot } from "../models/lot.model.js";
import { Auction } from "../models/auction.model.js";

import { uploadToCloudinary, deleteFromCloudinary } from "../services/services.cloudinary.js";
import mongoose from "mongoose";
export const createLot = async (req, res) => {
    let uploadedImages = [];
    if (!req.body) {
        return res.status(409).json({
            success: false,
            message: "Lot body is required."
        })
    }
    try {
        const { title, description, lotNumber, brand, model, startingPrice, minimumBidIncrement, categoryId } = req.body;

        const error = {};
        if (!categoryId) {
            error.categoryId = "Category is required."
        }
        if (!lotNumber) error.lotNumber = "Lot number is required."
        if (!minimumBidIncrement || isNaN(Number(minimumBidIncrement)) || Number(minimumBidIncrement) < 0) {
            error.minimumBidIncrement = "Minimum bid increment is required and must be a non-negative number."
        }
        if (!title) error.title = "Title is required."
        if (!description) error.description = "Descriptiono is required"
        if (!brand) error.brand = "Brand is required."
        if (!model) error.model = "Model is required."
        if (startingPrice === undefined || startingPrice === "") {
            error.startingPrice = "Starting price is required."
        } else if (!Number.isFinite(Number(startingPrice)) || Number(startingPrice) < 0) {
            error.startingPrice = "Starting price must be a valid non-negative number."
        }
        if (Object.keys(error).length > 0) {
            return res.status(200).json({
                success: false,
                error: error
            })
        }
        const lotExists = await Lot.findOne({
            $or: [
                { lotNumber },
                { title }
            ]
        })
        if (lotExists) {
            res.status(409).json({
                success: false,
                message: "Lot already exists."
            })
        }

        if (req.files?.length) {
            const results = await Promise.allSettled(
                req.files.map(file =>
                    uploadToCloudinary(file.buffer, "auction-lots")
                )
            );
            uploadedImages = results.filter(result => result.status === 'fulfilled').map(result => result.value);
            const failedUpload = results.find(result => result.status === "rejected")
            if (failedUpload) {
                await Promise.allSettled(
                    uploadedImages.map(image => deleteFromCloudinary(image.public_id))
                )
                uploadedImages = [];
                throw failedUpload.reason;
            }
        }
        const lot = await Lot.create({
            // auctionId,
            lotNumber,
            title: title.trim(),
            description,
            brand,
            model,
            startingPrice: Number(startingPrice),
            images: uploadedImages,
            minimumBidIncrement: Number(minimumBidIncrement),
            categoryId,
        })
        return res.status(200).json({
            success: true,
            message: "Lot has been created.",
            lot: lot,
        })
    } catch (e) {
        await Promise.allSettled(
            uploadedImages.map((image) =>
                deleteFromCloudinary(image.public_id)
            )
        );
        return res.status(500).json({
            success: false,
            message: `Server error ${e}`
        })
    }
}

export const updateLot = async (req, res) => {
    const id = req.params.id;
    let uploadedImages = [];

    try {
        if (req.files?.length) {
            const results = await Promise.allSettled(
                req.files.map(file =>
                    uploadToCloudinary(file.buffer, "auction-lots")
                )
            );
            uploadedImages = results.filter(result => result.status === 'fulfilled').map(result => result.value);
            const failedUpload = results.find(result => result.status === "rejected")
            if (failedUpload) {
                await Promise.allSettled(
                    uploadedImages.map(image => deleteFromCloudinary(image.public_id))
                )
                uploadedImages = [];
                throw failedUpload.reason;
            }
        }
        const lotExists = await Lot.findByIdAndUpdate(
            id,
            { ...req.body, images: uploadedImages },
            { new: true, runValidators: true }
        );

        if (!lotExists) {
            return res.status(409).json({
                success: false,
                message: "Lot does not exists."
            })
        }

        return res.status(200).json({
            success: true,
            message: "Lot updated successfully.",
            lot: lotExists,
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            messsage: "Lot has been updated."
        })
    }
}

export const getAllLots = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const filters = {};
    const { title, lotNumber } = req.query;

    if (title) {
        filters.title = { $regex: title, $options: "i" };
    }
    if (lotNumber) {
        filters.lotNumber = { $regex: lotNumber, $options: "i" }
    }
    try {
        const allLots = await Lot.aggregate([
            {
                $match: filters
            },
            {
                $lookup: {
                    from: "auctions",
                    let: { lotId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $in: [
                                        "$$lotId",
                                        { $ifNull: ["$lots", []] }
                                    ]
                                }
                            }
                        },
                        {
                            $project: {
                                _id: 1,
                                title: 1,
                                auctionNumber: 1,
                                endDate: 1,
                            }
                        }
                    ],
                    as: "auction"
                }
            },
            {
                $addFields: {
                    auction: {
                        $arrayElemAt: ["$auction", 0]
                    }
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $skip: skip
            },
            {
                $limit: limit
            }
        ]);
        const totalLots = await Lot.countDocuments(filters);
        return res.status(200).json({
            success: false,
            message: "Lot fetched successfully.",
            data: allLots,
            pagination: {
                totalLots,
                currentPage: page,
                totalPages: Math.ceil(totalLots / limit),
                limit,
            }
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: `server erorr ${e}`
        })
    }
}

export const getSingleLot = async (req, res) => {
    const id = req.params.id;
    try {
        const singleLot = await Lot.findById(id);
        return res.status(200).json({
            success: true,
            message: "Lot fetched successfully.",
            lot: singleLot
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error",
        })
    }
}

export const getLotsByAuctionId = async (req, res) => {
    const id = req.params.auctionId;
    const page = 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    try {
        const allLots = await Lot.find({ auctionId: id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalLots = await Lot.countDocuments({ auctionId: id });
        return res.status(200).json({
            success: true,
            data: allLots,
            pagination: {
                totalLots,
                currentPage: page,
                totalPages: Math.ceil(totalLots / limit),
                limit,
            }
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            message: "Server error.",
            success: false,
        })
    }
}

export const deleteLot = async (req, res) => {
    const id = req.params.id;
    try {
        const deleteLot = await Lot.findByIdAndDelete(id);
        if (!deleteLot) {
            return res.status(409).json({
                success: false,
                message: "Lot does not exists."
            })
        }
        return res.status(200).json({
            success: true,
            message: "Lot deleted successfully."
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }
}

export const toggleFeaturedLot = async (req, res) => {
    const id = req.params.id;
    const time = req.params.time;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid lot ID."
        });
    }
    try {
        const lot = await Lot.findById(id);

        if (!lot) {
            return res.status(400).json({
                success: false,
                message: "Lot does not exists."
            })
        }
        const isLotAssigned = await Auction.exists({
            lots: lot._id
        })
        if (!isLotAssigned) {
            return res.status(400).json({
                success: false,
                message: "This lot is not assigned to any auction. Please assigned it to an auction first"
            })
        }

        if (lot.featured === true) {
            lot.featured = false,
                lot.featuredAt = null,
                await lot.save();
            return res.status(200).json({
                success: true,
                message: "Lot removed from featured lots successfully."
            })
        }
        const featuredLots = await Lot.find({ featured: true }).sort({ featuredAt: 1 });
        if (featuredLots?.length >= 10) {
            const oldestLot = featuredLots[0];
            oldestLot.featured = false,
                oldestLot.featuredAt = null,
                await oldestLot.save();
            return res.status(200).json({
                success: true,
                message: "Lot featured successfully.",
                data: oldestLot
            })
        } else {
            lot.featured = true;
            lot.featuredAt = time;
            await lot.save();
            return res.status(200).json({
                success: true,
                message: "Lot featured successfully.",
                data: lot,
            })
        }

    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "Server error."
        })
    }
}



//public routes 

export const getAllLotsPublic = async (req, res) => {
    const { title, lotNumber, auction } = req.query;
    const page = parseInt(req.query.page || 1);
    const limit = parseInt(req.query.limit || 10);
    const skip = parseInt(page - 1) * limit;
    const filters = {};
    if (title) {
        filters.title = { $regex: title, $options: "i" }
    }
    if (lotNumber) {
        filters.lotNumber = { $regex: lotNumber, $options: "i" }
    }
    if (auction) {
        filters.auction = { $regex: auction, $options: "i" }
    }

    try {
        const getAllLots = await Lot.find(filters)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();
        const total = await Lot.countDocuments(filters)
        return res.status(200).json({
            success: true,
            message: "Lots fetched successfully",
            data: getAllLots,
            pagination: {
                total: total,
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                limit,
            }
        })
    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 500).json({
            success: false,
            message: ""
        })
    }
}


export const getAllFeaturedLots = async (req, res) => {
    try {
        const lots = await Lot.aggregate([
            {
                $match: {
                    featured: true
                }
            },
            {
                $lookup: {
                    from: "auctions",
                    let: { lotId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $in: [
                                        "$$lotId",
                                        { $ifNull: ["$lots", []] }
                                    ]
                                }
                            }
                        },
                        {
                            $project: {
                                endDate: 1,
                            }
                        }
                    ],
                    as: 'auction'
                }
            },
            {
                $addFields: {
                    auction: {
                        $arrayElemAt: ["$auction", 0]
                    }
                }
            }
        ])
        return res.status(200).json({
            success: true,
            message: "Lots fetched successfully",
            data: lots,
        })
    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 400).json({
            success: false,
            message: "Lots fetched successfully."
        })
    }
}

export const getSingleLotPublic = async (req, res) => {
    const id = req.params.id;
    try {
        const singleLot = await Lot.findById(id).lean();
        if (!singleLot) {
            return res.status(400).json({
                success: false,
                message: "Lot does not exists"
            })
        }
        const auction = await Auction.findOne({
            lots: singleLot._id
        }).lean()
        if (!auction) {
            return res.status(400).json({
                success: false,
                message: "Auction does not exists."
            })
        }
        const data = {
            ...singleLot, auction: { ...auction }
        }
        return res.status(200).json({
            success: true,
            message: "Lot fetched successfully.",
            lot: data
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error",
        })
    }
}