import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISiteSettings extends Document {
  contactEmail: string;
  contactPhone: string;
  address: string;
  companyName: string;
  supportEmail: string;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    contactEmail: { type: String, default: 'contact@etendersync.com' },
    contactPhone: { type: String, default: '+1 (800) 000-0000' },
    address: { type: String, default: '123 Business Ave, Suite 100, New York, NY 10001' },
    companyName: { type: String, default: 'eTenderSync' },
    supportEmail: { type: String, default: 'support@etendersync.com' },
  },
  { timestamps: true }
);

const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);

export default SiteSettings;
