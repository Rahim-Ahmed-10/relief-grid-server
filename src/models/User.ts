import { Schema, model, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLES = [
  'ADMIN',
  'COORDINATOR',
  'ORGANIZATION',
  'VOLUNTEER',
  'SHELTER_MANAGER',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  organizationId?: string;
  district?: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'User name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false, // Never return hashed password by default in queries
    },
    role: {
      type: String,
      enum: {
        values: USER_ROLES,
        message: `{VALUE} is not a valid role (${USER_ROLES.join(', ')})`,
      },
      default: 'VOLUNTEER',
      uppercase: true,
      trim: true,
      index: true,
    },
    organizationId: {
      type: String,
      trim: true,
      default: undefined,
    },
    district: {
      type: String,
      trim: true,
      default: 'National HQ',
    },
    phone: {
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
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Pre-save hook to hash user password using bcryptjs
UserSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Instance method to compare input password with hashed database password
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = model<IUser>('User', UserSchema);
export default User;
