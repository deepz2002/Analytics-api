import mongoose from 'mongoose';

const { Schema } = mongoose;

const apiKeySchema = new Schema(
  {
    appId: { type: Schema.Types.ObjectId, ref: 'App', required: true, index: true },
    key: { type: String, required: true, unique: true },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    lastUsedAt: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

apiKeySchema.index({ key: 1 }, { unique: true });

export default mongoose.model('ApiKey', apiKeySchema);
