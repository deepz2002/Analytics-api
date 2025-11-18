import mongoose from 'mongoose';

const { Schema } = mongoose;

const appSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    origin: { type: String, trim: true },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('App', appSchema);
