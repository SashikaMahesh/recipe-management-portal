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
// Get ratings for a recipe
router.get('/recipe/:recipeId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const ratings = await Rating.find({ recipe: req.params.recipeId })
      .populate('user', 'username profile')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Rating.countDocuments({ recipe: req.params.recipeId });

    res.json({
      ratings,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalRatings: total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's rating for a specific recipe
router.get('/recipe/:recipeId/user', auth, async (req, res) => {
  try {
    const rating = await Rating.findOne({
      recipe: req.params.recipeId,
      user: req.user._id
    });

    res.json(rating);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete rating
router.delete('/:id', auth, async (req, res) => {
  try {
    const rating = await Rating.findById(req.params.id);
    
    if (!rating) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    if (rating.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const recipeId = rating.recipe;
    await Rating.findByIdAndDelete(req.params.id);
    
    // Update recipe average rating
    await updateRecipeRating(recipeId);

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to update recipe rating
async function updateRecipeRating(recipeId) {
  try {
    const ratings = await Rating.find({ recipe: recipeId });
    
    if (ratings.length === 0) {
      await Recipe.findByIdAndUpdate(recipeId, {
        averageRating: 0,
        totalRatings: 0
      });
    } else {
      const totalRating = ratings.reduce((sum, rating) => sum + rating.rating, 0);
      const averageRating = totalRating / ratings.length;
      
      await Recipe.findByIdAndUpdate(recipeId, {
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings: ratings.length
      });
    }
  } catch (error) {
    console.error('Error updating recipe rating:', error);
  }
}

module.exports = router;