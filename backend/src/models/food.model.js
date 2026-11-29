const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    video: { type: String, required: true },
    // Storage provider id, used to delete the file when the item is removed.
    fileId: { type: String, select: false },
    price: { type: Number, min: 0 },
    category: { type: String, trim: true, maxlength: 30 },
    foodPartner: { type: mongoose.Schema.Types.ObjectId, ref: "foodpartner", required: true, index: true },
    likeCount: { type: Number, default: 0, min: 0 },
    savesCount: { type: Number, default: 0, min: 0 },
    commentCount: { type: Number, default: 0, min: 0 },
    viewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

foodSchema.index({ likeCount: -1, _id: -1 });
foodSchema.index({ category: 1 });

module.exports = mongoose.model("food", foodSchema);
