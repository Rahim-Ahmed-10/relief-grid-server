import { Schema, model, Document } from 'mongoose';

export type RequestUrgency = 'critical' | 'high' | 'moderate' | 'low';
export type RequestStatus = 'pending' | 'in-progress' | 'fulfilled' | 'cancelled';

export interface IEmergencyRequest extends Document {
  requesterName: string;
  requesterPhone: string;
  district: string;
  location: string;
  category: string;
  details: string;
  urgency: RequestUrgency;
  status: RequestStatus;
  affectedPeopleCount: number;
  requestedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EmergencyRequestSchema = new Schema<IEmergencyRequest>(
  {
    requesterName: {
      type: String,
      required: [true, 'Requester name is required'],
      trim: true,
    },
    requesterPhone: {
      type: String,
      required: [true, 'Requester phone is required'],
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
      required: [true, 'Specific location is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Request category is required'],
      trim: true,
      default: 'General Relief',
    },
    details: {
      type: String,
      required: [true, 'Emergency details are required'],
      trim: true,
    },
    urgency: {
      type: String,
      required: [true, 'Urgency level is required'],
      enum: {
        values: ['critical', 'high', 'moderate', 'low'],
        message: '{VALUE} is not a valid urgency level (critical, high, moderate, low)',
      },
      lowercase: true,
      default: 'moderate',
      index: true,
    },
    status: {
      type: String,
      required: [true, 'Request status is required'],
      enum: {
        values: ['pending', 'in-progress', 'fulfilled', 'cancelled'],
        message: '{VALUE} is not a valid status (pending, in-progress, fulfilled, cancelled)',
      },
      lowercase: true,
      default: 'pending',
      index: true,
    },
    affectedPeopleCount: {
      type: Number,
      required: [true, 'Affected people count is required'],
      min: [1, 'At least 1 person must be affected'],
      default: 1,
    },
    requestedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret: Record<string, any>) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      },
    },
  }
);

EmergencyRequestSchema.index({ urgency: 1, status: 1 });

export const EmergencyRequest = model<IEmergencyRequest>('EmergencyRequest', EmergencyRequestSchema);
export default EmergencyRequest;
