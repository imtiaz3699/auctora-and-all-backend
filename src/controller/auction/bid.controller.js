import { Bid } from "../../models/auction/bid.management.model.js";
import { Auction } from "../../models/auction.model.js";
import { Lot } from "../../models/lot.model.js"
import { User } from '../../models/user.model.js'
import mongoose from "mongoose";
export const createBid = async (req, res) => {
    const { userId, bidAmount, maxBid, auctionId, lotId } = req.body;
    try {
        const errors = {};
        if (!userId) {
            errors.userId = "User id is required."
        }
        if (userId && !mongoose.Types.ObjectId.isValid(roleId)) {
            errors.userId = "User Id is not correct."
        }

        if (!bidAmount) {
            errors.bidAmount = "Bid amount is required."
        }
        if (!maxBid) {
            errors.maxBid = "Max bid is required."
        }
        if (!auctionId) {
            errors.auctionId = "Auction Id is required."
        }
        if (auctionId && !mongoose.Types.ObjectId.isValid(auctionId)) {
            errors.auctionId = "Auction id is not correct"
        }
        if (!lotId) {
            errors.lotId = "Lot id is required."
        }
        if (lotId && !mongoose.Types.ObjectId.isValid(lotId)) {
            errors.lotId = "Please select a correct lotId."
        }
        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                success: false,
                errors: errors,
            })
        }
        const [user, auction, lot] = await Promise.all([
            User.findById(userId),
            Auction.findById(auctionId),
            Lot.findById(lotId)
        ])
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User does not exists."
            })
        }
        if (!auction) {
            return res.status(400).json({
                success: false,
                message: "Auction does not exists."
            })
        }
        if (!lot) {
            return res.status(400).json({
                success: false,
                message: "Lot does not exists."
            })
        }
        if (lot.currentBid < bidAmount) {
            return res.status(400).json({
                success: false,
                message: "Bid amount cannot be lower then the current bid."
            })
        }
        if (lot.currentBid === bidAmount) {
            return res.status(400).json({
                success: false,
                message: "You cannot bid the same amount."
            })
        }
        const minimumAcceptableBid = lot.currentBid + lot.minimumBidIncrement;
        if (bidAmount < minimumAcceptableBid) {
            return res.status(400).json({
                success: false,
                message: `Minimum bid increment is ${lot.minimumBidIncrement} please raise your bid.`
            })
        }
        const createBid = await Bid.create({
            userId, bidAmount, maxBid, auctionId, lotId
        })
        return res.status(200).json({
            success: true,
            message: "Bid successfully placed.",
            bid: createBid,
        })
    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "Server error."
        })
    }
}


export const getAllBids = async (req, res) => {
    const page = parseInt(req.query.page || 1);
    const limit = parseInt(req.query.limit || 10);
    const skip = (page - 1) * limit;
    try {
        
    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.response.message || "Something went wrong."
        })
    }
}