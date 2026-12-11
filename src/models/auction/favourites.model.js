import mongoose from 'mongoose';

const favouriteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    lotId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lot",
        required: true,
    },
}, { timeStamps: true })

const Favourite = mongoose.model("Favourite", favouriteSchema);

export default Favourite;