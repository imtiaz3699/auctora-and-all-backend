import { Lot } from "../models/lot.model.js";

export const createLot = async (req, res) => {
    if (!req.body) {
        return res.status(409).json({
            success: false,
            message: "Lot body is required."
        })
    }
    try {
        const { auctionId, lotNumber, title, description, brand, model, startingPrice, currentBid, images, } = req.body;
        const error = {};
        if (!lotNumber) {
            error.lotNumber = "Lot number is required."
        }
        if (!title) {
            error.title = "Title is required."
        }
        if (!description) {
            error.description = "Descriptiono is required"
        }
        if (!brand) {
            error.brand = "Brand is required."
        }
        if (!model) {
            error.model = "Model is required."
        }
        if (!startingPrice) {
            error.model = "Starting Price is required."
        }
        if (!currentBid) {
            error.model = "Current bid is required."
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
        const lot = await Lot.create({
            auctionId,
            lotNumber,
            title,
            description,
            brand,
            model,
            startingPrice,
            currentBid,
            images
        })
        return res.status(200).json({
            success: true,
            message: "Lot has been created.",
            lot: lot,
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: `Server error ${e}`
        })
    }
}

export const updateLot = async (req, res) => {
    const id = req.params.id;
    try {
        const lotExists = await Lot.findByIdAndUpdate(
            id,
            { ...req.body },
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
            message: "Lot updated successfully."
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
    const id = req.params.id;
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