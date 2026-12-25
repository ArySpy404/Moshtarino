import mongoose from "mongoose";

const userSettingsSchema = new mongoose.Schema(
  {
    ownerName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 60,
    },
    businessName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 80,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      maxlength: 254,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 16,
    },
    notifyOnCustomer: {
      type: Boolean,
      default: true,
    },
    notifyOnInteraction: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false },
);

const UserSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 7,
      maxlength: 16,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    settings: {
      type: userSettingsSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("User", UserSchema);
