import mongoose from 'mongoose';
import bcrypt from 'bcrypt';


const userAppSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    appName: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    isAllowed: {
        type: Boolean,
        default: false,
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    roleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
        default: null,
    }
})
userAppSchema.index(
    { email: 1, appName: 1 },
    { unique: true }
)

const UserApp = mongoose.model("UserApp", userAppSchema);

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    appName: {
        type: [String],
        default: [],
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    emailVerificationToken: {
        type: String,
        default: null,
    },
    emailVerificationTokenExpiry: {
        type: Date,
        default: null,
    },
    isSuperAdmin: {
        type: Boolean,
        default: false,
    },
    status: {
        type: Boolean,
        default: false,
    }

}, { timestamps: true })




userSchema.pre('save', async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
})
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
}

const User = mongoose.model("User", userSchema);



export { User, UserApp };