import { Auction } from "../models/auction.model.js";

export const createAuction = async (req, res) => {
    if (!req.body) {
        return res.status(409).json({
            success: false,
            message: "Request body is undefined"
        })
    }
    try {
        const { title, description, auctionNumber, startDate, endDate, createdBy } = req.body;
        const error = {};
        if (!title) {
            error.title = "Title is required."
        }
        if (!description) {
            error.description = "Desccription is required."
        }
        if (!auctionNumber) {
            error.auctionNumber = "Auction number is required."
        }
        if (!startDate || isNaN(Date.parse(startDate))) {
            error.startDate = "Start Date is required."
        }
        if (!endDate || isNaN(Date.parse(endDate))) {
            error.endDate = "End date is required."
        }
        if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
            error.endDate = "End date must be after start date."
        }
        if (Object.keys(error).length > 0) {
            return res.status(400).json({
                success: false,
                error
            })
        }
        const auctionExists = await Auction.findOne({
            $or: [
                { title },
                { auctionNumber }
            ]
        })
        if (auctionExists) {
            res.status(409).json({
                success: false,
                message: "Auction already exists."
            })
        }
        const auction = await Auction.create({
            title,
            description,
            auctionNumber,
            startDate,
            endDate,
            createdBy: req.user.id
        })
        return res.status(200).json({
            success: true,
            message: "Auction created successfully.",
            auction,
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }
}


export const updateAuction = async (req, res) => {
    const id = req.params.id
    try {
        const updatedAuction = await Auction.findByIdAndUpdate(
            id,
            { ...req.body },
            { new: true, runValidators: true }
        );
        if (!updatedAuction) {
            return res.status(409).json({
                success: false,
                message: "Auction does not exists."
            })
        }
        return res.status(200).json({
            success: true,
            message: 'Auction updated successfully.'
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }

}


export const getAllAuctions = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    try {
        const allAuctions = await Auction.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
        const totalAuctions = await Auction.countDocuments();
        return res.status(200).json({
            success: true,
            data: allAuctions,
            pagination: {
                totalAuctions,
                currentPage: page,
                totalPages: Math.ceil(totalAuctions / limit),
                limit,
            }
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Auction data fetched successfully."
        })
    }
}

export const getSingleAuction = async (req, res) => {
    const id = req.params.id;
    try {
        const singleAuction = await Auction.findById(id);
        return res.status(200).json({
            success: true,
            message: "Auction feched successfully",
            auction: singleAuction
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }
}

export const deleteAuction = async (req, res) => {
    const id = req.params.id;
    try {
        const deleteAuction = await Auction.findByIdAndDelete(id);
        if (!deleteAuction) {
            return res.status(409).json({
                success: false,
                message: "Auction does not exists."
            })
        }
        return res.status(200).json({
            success: false,
            message: "Auction has been deleted successfully"
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }
}