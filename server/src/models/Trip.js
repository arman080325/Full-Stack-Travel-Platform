import mongoose from "mongoose";

const tripSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    destination: { type: String, required: true, trim: true, maxlength: 120 },
    country: { type: String, trim: true, maxlength: 120, default: "" },
    notes: { type: String, trim: true, maxlength: 1000, default: "" },
    imageUrl: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

tripSchema.methods.toJSONSafe = function () {
  return {
    id: this._id, destination: this.destination, country: this.country,
    notes: this.notes, imageUrl: this.imageUrl, createdAt: this.createdAt,
  };
};

export const Trip = mongoose.model("Trip", tripSchema);
