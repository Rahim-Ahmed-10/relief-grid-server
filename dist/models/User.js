"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = exports.USER_ROLES = void 0;
const mongoose_1 = require("mongoose");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
exports.USER_ROLES = [
    'ADMIN',
    'COORDINATOR',
    'ORGANIZATION',
    'VOLUNTEER',
    'SHELTER_MANAGER',
];
const UserSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, 'User name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
        index: true,
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters long'],
        select: false, // Never return hashed password by default in queries
    },
    role: {
        type: String,
        enum: {
            values: exports.USER_ROLES,
            message: `{VALUE} is not a valid role (${exports.USER_ROLES.join(', ')})`,
        },
        default: 'VOLUNTEER',
        uppercase: true,
        trim: true,
        index: true,
    },
    organizationId: {
        type: String,
        trim: true,
        default: undefined,
    },
    district: {
        type: String,
        trim: true,
        default: 'National HQ',
    },
    phone: {
        type: String,
        trim: true,
        default: '',
    },
}, {
    timestamps: true,
    toJSON: {
        virtuals: true,
        transform: (_, ret) => {
            ret.id = ret._id.toString();
            delete ret.password;
            delete ret.__v;
            return ret;
        },
    },
});
// Pre-save hook to hash user password using bcryptjs
UserSchema.pre('save', async function () {
    if (!this.isModified('password') || !this.password) {
        return;
    }
    const salt = await bcryptjs_1.default.genSalt(10);
    this.password = await bcryptjs_1.default.hash(this.password, salt);
});
// Instance method to compare input password with hashed database password
UserSchema.methods.comparePassword = async function (candidatePassword) {
    if (!this.password)
        return false;
    return bcryptjs_1.default.compare(candidatePassword, this.password);
};
exports.User = (0, mongoose_1.model)('User', UserSchema);
exports.default = exports.User;
