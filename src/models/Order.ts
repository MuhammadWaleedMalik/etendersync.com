import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  userEmail: string;
  package: 'basic' | 'standard' | 'premium';
  cardHolder: string;
  cardLastFour: string;
  status: 'active' | 'cancelled';
  createdAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    package: {
      type: String,
      enum: ['basic', 'standard', 'premium'],
      required: true,
    },
    cardHolder: {
      type: String,
      required: true,
    },
    cardLastFour: {
      type: String,
      required: true,
      length: 4,
    },
    status: {
      type: String,
      enum: ['active', 'cancelled'],
      default: 'active',
    },
  },
  { timestamps: true }
);

const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

export default Order;
