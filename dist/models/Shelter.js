"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Shelter = void 0;
const mongoose_1 = require("mongoose");
const ShelterSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, 'Shelter name is required'],
        trim: true,
        index: true,
    },
    district: {
        type: String,
        required: [true, 'District is required'],
        trim: true,
        index: true,
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true,
    },
    capacity: {
        type: Number,
        required: [true, 'Shelter capacity is required'],
        min: [1, 'Capacity must be at least 1'],
    },
    currentOccupancy: {
        type: Number,
        required: true,
        min: [0, 'Occupancy cannot be negative'],
        default: 0,
    },
    status: {
        type: String,
        enum: {
            values: ['open', 'full', 'closed'],
            message: '{VALUE} is not a valid shelter status (open, full, closed)',
        },
        lowercase: true,
        default: 'open',
        index: true,
    },
    managerName: {
        type: String,
        trim: true,
        default: '',
    },
    contactPhone: {
        type: String,
        trim: true,
        default: '',
    },
    facilities: {
        type: [String],
        default: [],
    },
}, {
    timestamps: true,
    toJSON: {
        virtuals: true,
        transform: (_, ret) => {
            ret.id = ret._id.toString();
            delete ret.__v;
            return ret;
        },
    },
});
ShelterSchema.index({ district: 1, status: 1 });
exports.Shelter = (0, mongoose_1.model)('Shelter', ShelterSchema);
exports.default = exports.Shelter;
