"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Incident = void 0;
const mongoose_1 = require("mongoose");
const IncidentSchema = new mongoose_1.Schema({
    title: {
        type: String,
        required: [true, 'Incident title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
        type: String,
        required: [true, 'Incident description is required'],
        trim: true,
    },
    district: {
        type: String,
        required: [true, 'District is required'],
        trim: true,
        index: true,
    },
    location: {
        type: String,
        trim: true,
        default: '',
    },
    severity: {
        type: String,
        required: [true, 'Severity level is required'],
        enum: {
            values: ['critical', 'high', 'moderate'],
            message: '{VALUE} is not a valid severity level (critical, high, moderate)',
        },
        lowercase: true,
        default: 'moderate',
        index: true,
    },
    status: {
        type: String,
        required: [true, 'Status is required'],
        enum: {
            values: ['active', 'resolved'],
            message: '{VALUE} is not a valid incident status (active, resolved)',
        },
        lowercase: true,
        default: 'active',
        index: true,
    },
    affectedPeople: {
        type: Number,
        required: [true, 'Affected people count is required'],
        min: [0, 'Affected people cannot be negative'],
        default: 0,
    },
    reportedAt: {
        type: Date,
        default: Date.now,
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
// Composite indexes for fast query performance
IncidentSchema.index({ status: 1, severity: 1 });
IncidentSchema.index({ district: 1, status: 1 });
exports.Incident = (0, mongoose_1.model)('Incident', IncidentSchema);
exports.default = exports.Incident;
