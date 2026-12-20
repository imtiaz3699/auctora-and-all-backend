import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema({
    title: {
        type: String,
        default: null
    },
    description: {
        type: String,
        default: null
    }
})
const Brand = mongoose.model("Brand",brandSchema)
export default Brand