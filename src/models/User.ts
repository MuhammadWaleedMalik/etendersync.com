import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  fullName: string;
  description: string;
  experience: string;
  age: number;
  role: 'user' | 'admin';
  package: 'none' | 'basic' | 'standard' | 'premium';
  packageStatus: 'active' | 'seized';
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    fullName: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    experience: {
      type: String,
      default: '',
    },
    age: {
      type: Number,
      default: 0,
      min: [0, 'Age cannot be negative'],
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    package: {
      type: String,
      enum: ['none', 'basic', 'standard', 'premium'],
      default: 'none',
    },
    packageStatus: {
      type: String,
      enum: ['active', 'seized'],
      default: 'active',
    },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
