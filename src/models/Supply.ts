import { Schema, model, Document } from 'mongoose';

export interface ISupply extends Document {
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  warehouseLocation: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const SupplySchema = new Schema<ISupply>(
  {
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

SupplySchema.index({ category: 1, warehouseLocation: 1 });

export const Supply = model<ISupply>('Supply', SupplySchema);
export default Supply;
