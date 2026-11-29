const mongoose = require("mongoose");

const foodPartnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    contactName: { type: String, required: true, trim: true, maxlength: 60 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    address: { type: String, required: true, trim: true, maxlength: 200 },
    bio: { type: String, trim: true, maxlength: 300, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

foodPartnerSchema.methods.toPublic = function toPublic({ includePrivate = false } = {}) {
  const base = {
    _id: this._id,
    name: this.name,
    address: this.address,
    bio: this.bio,
    contactName: this.contactName,
    createdAt: this.createdAt,
  };
  return includePrivate ? { ...base, email: this.email, phone: this.phone } : base;
};

module.exports = mongoose.model("foodpartner", foodPartnerSchema);
