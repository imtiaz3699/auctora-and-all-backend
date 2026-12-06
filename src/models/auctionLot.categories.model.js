import mongoose from 'mongoose';
const categoriesSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
}, { timestamps: true })

const AuctionLotCategories = mongoose.model("AuctionLotCategories", categoriesSchema)
export default AuctionLotCategories;