import { Schema, model, Document, Types } from 'mongoose';

export type AllocationStatus = 'pending' | 'in-transit' | 'delivered' | 'cancelled';

export interface IAllocation extends Document {
  supplyId: Types.ObjectId;
  itemName: string;
  quantity: number;
  allocatedTo: string;
  district: string;
  incidentId?: Types.ObjectId;
  status: AllocationStatus;
  allocatedBy: Types.ObjectId;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AllocationSchema = new Schema<IAllocation>(
  {
    supplyId: {
      type: Schema.Types.ObjectId,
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
      type: Schema.Types.ObjectId,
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
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Allocated-by user reference is required'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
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

export const Allocation = model<IAllocation>('Allocation', AllocationSchema);
export default Allocation;
