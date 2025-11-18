import mongoose from 'mongoose';

const { Schema } = mongoose;

const eventSchema = new Schema(
  {
    appId: { type: Schema.Types.ObjectId, ref: 'App', required: true, index: true },
    apiKeyId: { type: Schema.Types.ObjectId, ref: 'ApiKey', required: true },
    event: { type: String, required: true, trim: true },
    url: { type: String },
    referrer: { type: String },
    device: { type: String },
    ipAddress: { type: String },
    timestamp: { type: Date, required: true },
    userId: { type: String },
    metadata: { type: Schema.Types.Mixed },
    createdAt: { type: Date, default: Date.now },
  },
  {
    minimize: false,
  }
);

eventSchema.index({ appId: 1, event: 1, timestamp: -1 });

export default mongoose.model('Event', eventSchema);
