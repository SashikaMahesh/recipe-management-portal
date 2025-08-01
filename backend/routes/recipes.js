const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const Recipe = require('../models/Recipe');
const User = require('../models/User');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

// Multer configuration for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/recipes/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Create recipe
router.post('/', [auth, upload.array('images', 5)], [
  body('title').notEmpty().trim(),
  body('description').notEmpty().trim(),
  body('ingredients').isArray({ min: 1 }),
  body('steps').isArray({ min: 1 }),
  body('category').isMongoId(),
  body('cookingTime').isInt({ min: 1 }),
  body('servings').isInt({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title, description, ingredients, steps, category,
      tags, cookingTime, servings, difficulty
    } = req.body;

    const images = req.files ? req.files.map((file, index) => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      isPrimary: index === 0
    })) : [];

    const recipe = new Recipe({
      title,
      description,
      ingredients: JSON.parse(ingredients),
      steps: JSON.parse(steps),
      images,
      category,
      tags: tags ? JSON.parse(tags) : [],
      author: req.user._id,
      cookingTime,
      servings,
      difficulty: difficulty || 'medium'
    });

    await recipe.save();
    await recipe.populate('author', 'username profile');
    await recipe.populate('category', 'name');

    res.status(201).json(recipe);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all approved recipes with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let filter = { status: 'approved' };
    
    // Category filter
    if (req.query.category) {
      filter.category = req.query.category;
    }
    
    // Tags filter
    if (req.query.tags) {
      filter.tags = { $in: req.query.tags.split(',') };
    }
    
    // Difficulty filter
    if (req.query.difficulty) {
      filter.difficulty = req.query.difficulty;
    }
    
    // Search filter
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    // Sorting
    let sort = {};
    switch (req.query.sort) {
      case 'rating':
        sort = { averageRating: -1 };
        break;
      case 'newest':
        sort = { createdAt: -1 };
        break;
      case 'popular':
        sort = { views: -1 };
        break;
      default:
        sort = { createdAt: -1 };
    }

    const recipes = await Recipe.find(filter)
      .populate('author', 'username profile')
      .populate('category', 'name')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Recipe.countDocuments(filter);

    res.json({
      recipes,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalRecipes: total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single recipe by ID
router.get('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('author', 'username profile')
      .populate('category', 'name');

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Increment view count
    recipe.views += 1;
    await recipe.save();

    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get recipes by current user
router.get('/user/my-recipes', auth, async (req, res) => {
  try {
    const recipes = await Recipe.find({ author: req.user._id })
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update recipe
router.put('/:id', [auth, upload.array('images', 5)], async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    if (recipe.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updateData = { ...req.body };
    
    // Parse JSON fields
    if (updateData.ingredients) {
      updateData.ingredients = JSON.parse(updateData.ingredients);
    }
    if (updateData.steps) {
      updateData.steps = JSON.parse(updateData.steps);
    }
    if (updateData.tags) {
      updateData.tags = JSON.parse(updateData.tags);
    }

    // Handle new images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file, index) => ({
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        isPrimary: recipe.images.length === 0 && index === 0
      }));
      updateData.images = [...recipe.images, ...newImages];
    }

    // Reset status to pending if content changed
    updateData.status = 'pending';

    const updatedRecipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('author', 'username profile').populate('category', 'name');

    res.json(updatedRecipe);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete recipe
router.delete('/:id', auth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    if (recipe.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Recipe.findByIdAndDelete(req.params.id);
    res.json({ message: 'Recipe deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin routes
// Get pending recipes
router.get('/admin/pending', [auth, admin], async (req, res) => {
  try {
    const recipes = await Recipe.find({ status: 'pending' })
      .populate('author', 'username profile')
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Review recipe (approve/reject)
router.patch('/:id/review', [auth, admin], [
  body('status').isIn(['approved', 'rejected']),
  body('comments').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, comments } = req.body;

    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminReview: {
          reviewedBy: req.user._id,
          reviewDate: new Date(),
          comments
        }
      },
      { new: true }
    ).populate('author', 'username profile').populate('category', 'name');

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
