const express = require('express');
const { body, validationResult } = require('express-validator');
const Rating = require('../models/Rating');
const Recipe = require('../models/Recipe');
const auth = require('../middleware/auth');

const router = express.Router();

// Create or update rating
router.post('/', auth, [
  body('recipe').isMongoId(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { recipe, rating, comment } = req.body;

    // Check if recipe exists
    const recipeExists = await Recipe.findById(recipe);
    if (!recipeExists) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Check if user already rated this recipe
    let existingRating = await Rating.findOne({
      recipe: recipe,
      user: req.user._id
    });

    if (existingRating) {
      // Update existing rating
      existingRating.rating = rating;
      existingRating.comment = comment;
      await existingRating.save();
    } else {
      // Create new rating
      existingRating = new Rating({
        recipe: recipe,
        user: req.user._id,
        rating,
        comment
      });
      await existingRating.save();
    }

    // Update recipe average rating
    await updateRecipeRating(recipe);

    await existingRating.populate('user', 'username profile');
    res.json(existingRating);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});