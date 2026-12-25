import mongoose from "mongoose";

const InteractionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["call", "meeting", "message", "email"],
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: "",
      maxlength: 600,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

InteractionSchema.index({ userId: 1, date: -1 });
InteractionSchema.index({ userId: 1, customerId: 1, date: -1 });
InteractionSchema.index({ userId: 1, type: 1 });

export default mongoose.model("Interaction", InteractionSchema);
