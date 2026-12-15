"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Allocation = void 0;
const mongoose_1 = require("mongoose");
const AllocationSchema = new mongoose_1.Schema({
    supplyId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Supply',
        required: [true, 'Supply ID is required'],
        index: true,
    },
    itemName: {
        type: String,
        required: [true, 'Item name is required'],
        trim: true,
    },
    quantity: {
        type: Number,
        required: [true, 'Allocation quantity is required'],
        min: [1, 'Allocation quantity must be at least 1'],
    },
    allocatedTo: {
        type: String,
        required: [true, 'Allocation recipient/destination is required'],
        trim: true,
    },
    district: {
        type: String,
        required: [true, 'Target district is required'],
        trim: true,
        index: true,
    },
    incidentId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Incident',
        default: undefined,
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'in-transit', 'delivered', 'cancelled'],
            message: '{VALUE} is not a valid allocation status',
        },
        lowercase: true,
        default: 'in-transit',
        index: true,
    },
    allocatedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Allocated-by user reference is required'],
    },
    notes: {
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
            delete ret.__v;
            return ret;
        },
    },
});
exports.Allocation = (0, mongoose_1.model)('Allocation', AllocationSchema);
exports.default = exports.Allocation;
