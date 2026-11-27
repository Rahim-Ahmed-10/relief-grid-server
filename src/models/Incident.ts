import { Schema, model, Document } from 'mongoose';

export type IncidentSeverity = 'critical' | 'high' | 'moderate';
export type IncidentStatus = 'active' | 'resolved';

export interface IIncident extends Document {
  title: string;
  description: string;
  district: string;
  location?: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  affectedPeople: number;
  reportedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const IncidentSchema = new Schema<IIncident>(
  {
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

// Composite indexes for fast query performance
IncidentSchema.index({ status: 1, severity: 1 });
IncidentSchema.index({ district: 1, status: 1 });

export const Incident = model<IIncident>('Incident', IncidentSchema);
export default Incident;
