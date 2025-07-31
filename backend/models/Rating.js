const mongoose = require("mongoose");
const RatingSchema = new mongoose.Schema(
  {
    recipe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recipe",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      maxLength: 500,
    },
  },
  { timeStamps: true }
);

RatingSchema.index({ recipe: 1, user: 1 }, { unique: true });

module.exports=mongoose.model("Rating", RatingSchema);
