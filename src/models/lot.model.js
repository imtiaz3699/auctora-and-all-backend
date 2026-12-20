import mongoose from 'mongoose'
const lotSchema = new mongoose.Schema({
    // auctionId: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "Auction",
    //     default: null,
    // },

    lotNumber: {
        type: String,
        required: true,
        trim: true,
    },

    title: {
        type: String,
        required: true,
        trim: true,
    },

    description: {
        type: String,
        required: true,
    },

    brand: {
        type: String,
        required: true,
    },

    model: {
        type: String,
        required: true,
    },

    startingPrice: {
        type: Number,
        required: true,
        min: 0,
    },

    currentBid: {
        type: Number,
        default: 0,
    },
    minimumBidIncrement: {
        type: Number,
        default: 0,
        required: true
    },

    images: [
        {
            url: {
                type: String,
                required: true,
            },
            public_id: {
                type: String,
                required: true,
            },
        },
    ],

    status: {
        type: String,
        enum: ["DRAFT", "LIVE", "SOLD", "UNSOLD", "WITHDRAWN"],
        default: "DRAFT",
    },
    featured: {
        type: Boolean,
        default: false,
    },
    featuredAt: {
        type: Date,
        default: null,
    }
}, { timestamps: true });

export const Lot = mongoose.model("Lot", lotSchema);