import { Schema, model, Document } from 'mongoose';

export type ShelterStatus = 'open' | 'full' | 'closed';

export interface IShelter extends Document {
  name: string;
  district: string;
  location: string;
  capacity: number;
  currentOccupancy: number;
  status: ShelterStatus;
  managerName?: string;
  contactPhone?: string;
  facilities: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ShelterSchema = new Schema<IShelter>(
  {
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

ShelterSchema.index({ district: 1, status: 1 });

export const Shelter = model<IShelter>('Shelter', ShelterSchema);
export default Shelter;
