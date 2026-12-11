import mongoose from "mongoose";

const bidSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    bidAmount: {
        type: Number,
        required: true,
    },
    maxBid: {
        type: Number,
        default: 0
    },
    auctionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auction",
        required: true
    },
    lotId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lot",
        required: true,
    },
}, { timeStamps: true })

export const Bid = mongoose.model("Bid", bidSchema);