"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Supply = void 0;
const mongoose_1 = require("mongoose");
const SupplySchema = new mongoose_1.Schema({
    itemName: {
        type: String,
        required: [true, 'Item name is required'],
        trim: true,
        index: true,
    },
    category: {
        type: String,
        required: [true, 'Supply category is required'],
        trim: true,
        index: true,
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [0, 'Quantity cannot be negative'],
        default: 0,
    },
    unit: {
        type: String,
        required: [true, 'Measurement unit is required'],
        trim: true,
        default: 'units',
    },
    warehouseLocation: {
        type: String,
        required: [true, 'Warehouse location is required'],
        trim: true,
        index: true,
    },
    status: {
        type: String,
        required: [true, 'Supply status is required'],
        trim: true,
        default: 'Available',
        index: true,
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
SupplySchema.index({ category: 1, warehouseLocation: 1 });
exports.Supply = (0, mongoose_1.model)('Supply', SupplySchema);
exports.default = exports.Supply;
