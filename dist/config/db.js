"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
/**
 * Connect to MongoDB instance using MONGO_URI environment variable
 */
const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/reliefgrid';
        mongoose_1.default.connection.on('connected', () => {
            console.log(`[Database] MongoDB connected successfully to ${mongoose_1.default.connection.host}/${mongoose_1.default.connection.name}`);
        });
        mongoose_1.default.connection.on('error', (err) => {
            console.error(`[Database Error] MongoDB connection error:`, err);
        });
        mongoose_1.default.connection.on('disconnected', () => {
            console.warn(`[Database Warning] MongoDB disconnected. Attempting reconnection...`);
        });
        await mongoose_1.default.connect(mongoUri, {
            serverSelectionTimeoutMS: 5000,
        });
    }
    catch (error) {
        console.error(`[Database Error] Could not connect to MongoDB: ${error.message}`);
        console.warn(`[Database Warning] Server will continue running, but database operations will fail until MongoDB is available.`);
    }
};
exports.connectDB = connectDB;
exports.default = exports.connectDB;
