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
    }
}, { timestamps: true })

userSchema.pre('save', async function (next) {
    if (this.isNew) {
        const existingUserApp = await UserApp.findOne({
            email:this.email,
            appName:this.appName,
        });
        if(existingUserApp) {
            throw new Error("This email is already registered for this application.")
        }
    }
    next();
})


userSchema.pre('save', async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
})
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
}

const User = mongoose.model("User", userSchema);



export {User,UserApp};