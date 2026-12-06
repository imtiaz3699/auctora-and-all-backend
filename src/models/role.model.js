
import mongoose from "mongoose";

const roleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },

    appName: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },

    permissions: [{
        type: String,
    }],

}, { timestamps: true });

roleSchema.index(
    { name: 1, appName: 1 },
    { unique: true }
);

const Role = mongoose.model("Role", roleSchema);

export default Role;
