import mongoose from "mongoose";

const auctionSchema = new mongoose.Schema({
    thumbnail: {
        type: mongoose.Schema.Types.ObjectId,
        default: null,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    auctionNumber: {
        type: String,
        required: true,
        trim: true,
    },
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AuctionLotCategories",
        default: null,
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ["DRAFT", "CURRENT", "UPCOMING", "LIVE", "COMPLETED", "CANCELLED"],
        default: "DRAFT"
    },
    currency: {
        type: String,
        default: "USD"
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    featuredAuctions: {
        type: Boolean,
        default: false,
    },
    featuredAt: {
        type: Date,
        default: null,
    },
    lots: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lot",
    }]

}, { timestamps: true })

export const Auction = mongoose.model("Auction", auctionSchema)
