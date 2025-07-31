const mongoose = require("mongoose");
const ingredientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  quantity: {
    type: String,
    required: true,
  },
  unit: {
    type: String,
    required: true,
  },
});
const stepSchema = new mongoose.Schema({
  stepNumber: {
    type: Number,
    required: true,
  },
  instruction: {
    type: String,
    required: true,
  },
  duration: Number, //in minutes
});

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    ingredients: [ingredientSchema],
    steps: [stepSchema],
    images: [
      {
        fileName: String,
        originName: String,
        path: String,
        isPrimary: {
          type: Boolean,
          default: false,
        },
      },
    ],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    tags: [
      {
        type: String,
        enum: [
          "traditional",
          "sweet",
          "spicy",
          "vegan",
          "vegetarian",
          "gluten-free",
          "dairy-free",
          "quick",
          "healthy",
        ],
      },
    ],
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    cookingTime: {
      type: Number,
      required: true, //in minutes
    },
    servings: {
      type: Number,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "easy",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    adminReview: {
      reviewBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      reviewDate: {
        type: Date,
        default: Date.now,
      },
      comments: String,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);


//Index for searching
recipeSchema.index({ title: 'text', description: 'text', tags:'text'});

module.exports = mongoose.model("Recipe", recipeSchema);