import mongoose from 'mongoose'
// const lotSchema = new mongoose.Schema({

//     lotNumber: {
//         type: String,
//         required: true,
//         trim: true,
//     },

//     title: {
//         type: String,
//         required: true,
//         trim: true,
//     },

//     description: {
//         type: String,
//         required: true,
//     },

//     brand: {
//         type: String,
//         required: true,
//     },

//     model: {
//         type: String,
//         required: true,
//     },

//     startingPrice: {
//         type: Number,
//         required: true,
//         min: 0,
//     },

//     currentBid: {
//         type: Number,
//         default: 0,
//     },
//     minimumBidIncrement: {
//         type: Number,
//         default: 0,
//         required: true
//     },
//     categoryId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "Category",
//         default: null,
//     },
//     images: [
//         {
//             url: {
//                 type: String,
//                 required: true,
//             },
//             public_id: {
//                 type: String,
//                 required: true,
//             },
//         },
//     ],


//     featured: {
//         type: Boolean,
//         default: false,
//     },
//     featuredAt: {
//         type: Date,
//         default: null,
//     },
//     condition: {
//         overall: {
//             type: String,
//             enum: [
//                 "New",
//                 "Like New",
//                 "Excellent",
//                 "Very Good",
//                 "Good",
//                 "Fair",
//                 "Poor"
//             ],
//             default: "Good"
//         },
//         authenticity: {
//             type: Boolean,
//             default: false
//         },
//         defects: {
//             type: String,
//             default: ""
//         },
//         restoration: {
//             type: String,
//             default: ""
//         },
//         notes: {
//             type: String,
//             default: ""
//         },
//         countryOfOrigin:{
//             type:String,
//             default:''
//         },
//         status: {
//             type: String,
//             enum: ["DRAFT", "LIVE", "SOLD", "UNSOLD", "WITHDRAWN"],
//             default: "DRAFT",
//         },
//     }
// }, { timestamps: true });

const lotSchema = new mongoose.Schema({

    // Basic information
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

    // Product information
    productType: {
        type: String,
        enum: ["BAG", "WATCH", "JEWELRY"],
        default: null,
    },

    brand: {
        type: String,
        required: true,
    },

    model: {
        type: String,
        required: true,
    },

    gender: {
        type: String,
        enum: ["MEN", "WOMEN", "UNISEX"],
        default: "UNISEX",
    },

    yearOfManufacture: {
        type: Number,
        default: null,
    },

    // Pricing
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
        required: true,
    },

    // Existing relationship - unchanged
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        default: null,
    },

    // Product specifications
    specifications: {
        material: {
            type: String,
            default: "",
        },
        color: {
            type: String,
            default: "",
        },
        size: {
            type: String,
            default: "",
        },
        weight: {
            type: String,
            default: "",
        },
        dimensions: {
            type: String,
            default: "",
        },
        movement: {
            type: String,
            default: "",
        },
        gemstone: {
            type: String,
            default: "",
        },
        metalPurity: {
            type: String,
            default: "",
        },
        additionalDetails: {
            type: String,
            default: "",
        },
    },

    // Images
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

    // Condition information
    condition: {
        overall: {
            type: String,
            enum: [
                "New",
                "Like New",
                "Excellent",
                "Very Good",
                "Good",
                "Fair",
                "Poor",
            ],
            default: "Good",
        },

        authenticity: {
            type: Boolean,
            default: false,
        },

        defects: {
            type: String,
            default: "",
        },

        restoration: {
            type: String,
            default: "",
        },

        notes: {
            type: String,
            default: "",
        },

        countryOfOrigin: {
            type: String,
            default: "",
        },
    },

    // Included accessories
    includedAccessories: {
        type: [String],
        default: [],
    },

    // Auction status
    status: {
        type: String,
        enum: ["DRAFT", "LIVE", "SOLD", "UNSOLD", "WITHDRAWN"],
        default: "DRAFT",
    },

    // Featured lot
    featured: {
        type: Boolean,
        default: false,
    },

    featuredAt: {
        type: Date,
        default: null,
    },
    auctionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auction",
        default: null
    },

}, { timestamps: true });

export const Lot = mongoose.model("Lot", lotSchema);