import { Lot } from "../models/lot.model.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../services/services.cloudinary.js";
import { Auction } from '../models/auction.model.js'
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
        const { auctionId, lotNumber, title, description, brand, model, startingPrice, currentBid, minimumBidIncrement } = req.body;
        const error = {};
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
        if (!mongoose.Types.ObjectId.isValid(auctionId)) {
            return res.status(400), json({
                success: false,
                message: "Invalid auction ID."
            })
        }
        if (auctionId) {
            const auctionExists = await Auction.findById(auctionId);
            if (!auctionExists) {
                return res.status(400).json({
                    success: false,
                    message: "Auction does not exists."
                })
            }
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
            auctionId,
            lotNumber,
            title: title.trim(),
            description,
            brand,
            model,
            startingPrice: Number(startingPrice),
            currentBid: Number(currentBid),
            images: uploadedImages,
            minimumBidIncrement: Number(minimumBidIncrement)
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
    try {
        const allLots = await Lot.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
        const totalLots = await Lot.countDocuments();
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