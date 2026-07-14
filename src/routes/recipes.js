const express = require('express');
const jwt = require('jsonwebtoken');
const { queryAll, queryGet, queryRun } = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'recipe-recommendation-secret-key-1234';

const VALID_MOODS = ['Happy', 'Sad', 'Lazy', 'Energetic', 'Devastated'];

// Middleware to authenticate requests
function authenticate(req, res, next) {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.clearCookie('token');
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
}

// Recommend Recipe based on Mood
router.get('/recommend', authenticate, async (req, res) => {
  let { mood } = req.query;

  if (!mood) {
    return res.status(400).json({ error: 'Mood is required.' });
  }

  // Normalize mood (capitalize first letter, lowercase the rest)
  mood = mood.trim();
  mood = mood.charAt(0).toUpperCase() + mood.slice(1).toLowerCase();

  if (!VALID_MOODS.includes(mood)) {
    return res.status(400).json({ error: `Invalid mood. Must be one of: ${VALID_MOODS.join(', ')}` });
  }

  try {
    // 1. Get all recipes for this mood
    const allRecipes = await queryAll('SELECT id FROM recipes WHERE mood = ?', [mood]);
    if (allRecipes.length === 0) {
      return res.status(404).json({ error: `No recipes found for the mood '${mood}'.` });
    }
    const allRecipeIds = allRecipes.map(r => r.id);

    // 2. Get seen recipes for this user and mood
    const seenRecipes = await queryAll(
      `SELECT recipe_id FROM user_seen_recipes 
       WHERE user_id = ? 
       AND recipe_id IN (SELECT id FROM recipes WHERE mood = ?)`,
      [req.userId, mood]
    );
    const seenRecipeIds = seenRecipes.map(r => r.recipe_id);

    // 3. Find unseen recipes
    let unseenRecipeIds = allRecipeIds.filter(id => !seenRecipeIds.includes(id));

    // 4. If all recipes have been seen, reset the seen history for this mood and start fresh
    let historyReset = false;
    if (unseenRecipeIds.length === 0) {
      await queryRun(
        `DELETE FROM user_seen_recipes 
         WHERE user_id = ? 
         AND recipe_id IN (SELECT id FROM recipes WHERE mood = ?)`,
        [req.userId, mood]
      );
      unseenRecipeIds = allRecipeIds;
      historyReset = true;
    }

    // 5. Randomly pick an unseen recipe ID
    const randomIndex = Math.floor(Math.random() * unseenRecipeIds.length);
    const selectedRecipeId = unseenRecipeIds[randomIndex];

    // 6. Record this recipe as seen
    await queryRun(
      'INSERT OR IGNORE INTO user_seen_recipes (user_id, recipe_id) VALUES (?, ?)',
      [req.userId, selectedRecipeId]
    );

    // 7. Get full recipe details
    const recipe = await queryGet('SELECT * FROM recipes WHERE id = ?', [selectedRecipeId]);

    // Parse JSON string fields for ingredients and instructions
    recipe.ingredients = JSON.parse(recipe.ingredients);
    recipe.instructions = JSON.parse(recipe.instructions);

    return res.status(200).json({
      recipe,
      historyReset,
      remainingCount: unseenRecipeIds.length - 1
    });

  } catch (error) {
    console.error('Recipe recommendation error:', error);
    return res.status(500).json({ error: 'An internal server error occurred while fetching recommendations.' });
  }
});

module.exports = router;
