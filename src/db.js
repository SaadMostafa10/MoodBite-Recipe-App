const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '../data/recipes.db');

// Ensure the data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Connect to SQLite Database
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

// Run commands sequentially
db.serialize(() => {
  // Create Users Table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone_number TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Recipes Table
  db.run(`
    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      mood TEXT NOT NULL,
      ingredients TEXT NOT NULL, -- JSON string representation of an array
      instructions TEXT NOT NULL, -- JSON string representation of an array
      prep_time TEXT NOT NULL,
      image_url TEXT
    )
  `, () => {
    // Seed database if empty
    seedRecipes();
  });

  // Create User Seen Recipes Table
  db.run(`
    CREATE TABLE IF NOT EXISTS user_seen_recipes (
      user_id INTEGER,
      recipe_id INTEGER,
      seen_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, recipe_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
    )
  `);
});

// Seed Initial Recipes
function seedRecipes() {
  db.get("SELECT COUNT(*) AS count FROM recipes", (err, row) => {
    if (err) {
      console.error("Error checking recipes count:", err);
      return;
    }

    if (row.count > 0) {
      console.log("Database already seeded with recipes.");
      return;
    }

    const initialRecipes = [
      // HAPPY Recipes
      {
        name: "Sun-Kissed Lemon Herb Chicken",
        description: "A bright, zesty, and refreshing chicken dish that brings immediate warmth and joy to your plate.",
        mood: "Happy",
        ingredients: JSON.stringify([
          "2 large chicken breasts",
          "1 lemon (zested and juiced)",
          "2 cloves garlic (minced)",
          "1 tbsp olive oil",
          "1 tsp dried oregano",
          "Fresh parsley for garnish",
          "Salt and black pepper to taste"
        ]),
        instructions: JSON.stringify([
          "In a bowl, whisk lemon zest, lemon juice, minced garlic, olive oil, oregano, salt, and pepper.",
          "Place chicken breasts in a zip-lock bag, pour in the marinade, and let sit for 15 minutes.",
          "Heat a grill pan or skillet over medium-high heat. Cook the chicken for 6-8 minutes on each side until golden and cooked through (165°F).",
          "Let the chicken rest for 5 minutes, then slice, garnish with fresh parsley, and serve with extra lemon wedges."
        ]),
        prep_time: "25 mins",
        image_url: "lemon_chicken"
      },
      {
        name: "Tropical Mango Coconut Bowl",
        description: "A sweet, vibrant, and exotic rice bowl that feels like a mini-vacation in every bite.",
        mood: "Happy",
        ingredients: JSON.stringify([
          "1 cup jasmine rice",
          "1/2 cup coconut milk",
          "1/2 cup water",
          "1 ripe mango (diced)",
          "1 ripe avocado (sliced)",
          "1/2 cup black beans (rinsed)",
          "Fresh cilantro & lime wedges"
        ]),
        instructions: JSON.stringify([
          "Rinse jasmine rice. In a small pot, combine rice, coconut milk, water, and a pinch of salt. Bring to a boil, then cover, reduce heat to low, and cook for 15 minutes.",
          "Fluff the rice and let it cool slightly.",
          "Assemble the bowls: spoon coconut rice into bowls, top with diced mango, sliced avocado, black beans, and fresh cilantro.",
          "Drizzle with fresh lime juice and serve immediately."
        ]),
        prep_time: "20 mins",
        image_url: "mango_bowl"
      },
      {
        name: "Bright Summer Berry Pavlova",
        description: "An airy, sweet, and crisp meringue topped with rich whipped cream and fresh, tangy summer berries.",
        mood: "Happy",
        ingredients: JSON.stringify([
          "4 egg whites (room temp)",
          "1 cup superfine sugar",
          "1 tsp white vinegar",
          "1 tsp cornstarch",
          "1 cup heavy whipping cream",
          "1/2 cup fresh strawberries & blueberries"
        ]),
        instructions: JSON.stringify([
          "Preheat oven to 300°F (150°C) and line a baking sheet with parchment paper.",
          "Whip egg whites until soft peaks form, then add sugar gradually (one tablespoon at a time) while whipping at high speed until stiff, glossy peaks form.",
          "Gently fold in vinegar and cornstarch.",
          "Spoon the meringue onto the parchment, shaping it into a 8-inch mound with a slight indentation in the center. Lower heat to 250°F (120°C) and bake for 1 hour.",
          "Turn off oven and let it cool completely inside. Whip the heavy cream and spoon onto the meringue, then top with berries."
        ]),
        prep_time: "1 hr 30 mins",
        image_url: "berry_pavlova"
      },
      {
        name: "Confetti Celebration Pancakes",
        description: "Fluffy, light buttermilk pancakes filled with colorful rainbow sprinkles, finished with a generous drizzle of maple syrup.",
        mood: "Happy",
        ingredients: JSON.stringify([
          "1 cup all-purpose flour",
          "1 tbsp sugar",
          "1 tsp baking powder",
          "1/2 tsp baking soda",
          "1 cup buttermilk",
          "1 large egg",
          "2 tbsp melted butter",
          "3 tbsp rainbow sprinkles"
        ]),
        instructions: JSON.stringify([
          "In a large bowl, whisk flour, sugar, baking powder, baking soda, and a pinch of salt.",
          "In a separate bowl, whisk buttermilk, egg, and melted butter. Pour wet ingredients into dry ingredients and mix until just combined.",
          "Gently fold in the rainbow sprinkles.",
          "Heat a non-stick skillet over medium heat. Pour 1/4 cup of batter per pancake. Cook until bubbles form, flip, and cook until golden brown.",
          "Serve warm piled high with butter and maple syrup."
        ]),
        prep_time: "15 mins",
        image_url: "confetti_pancakes"
      },

      // SAD Recipes
      {
        name: "Creamy Double-Cheese Macaroni",
        description: "A rich, gooey, and ultra-comforting classic macaroni and cheese that hugs your soul when you need it most.",
        mood: "Sad",
        ingredients: JSON.stringify([
          "8 oz macaroni pasta",
          "2 tbsp butter",
          "2 tbsp all-purpose flour",
          "1.5 cups whole milk",
          "1 cup sharp cheddar (shredded)",
          "1/2 cup mozzarella (shredded)",
          "Salt and smoked paprika to taste"
        ]),
        instructions: JSON.stringify([
          "Cook macaroni pasta according to package instructions; drain and set aside.",
          "In a saucepan, melt butter over medium heat. Whisk in flour and cook for 1 minute.",
          "Slowly pour in milk while whisking constantly. Cook until the mixture thickens (about 3-4 minutes).",
          "Remove from heat and stir in the cheddar and mozzarella cheeses until completely melted and smooth. Season with salt and paprika.",
          "Stir in the cooked macaroni until fully coated. Serve warm."
        ]),
        prep_time: "20 mins",
        image_url: "mac_cheese"
      },
      {
        name: "Slow-Simmered Chicken Noodle Soup",
        description: "A soothing, aromatic, and deeply restorative soup made with tender chicken, soft noodles, and savory broth.",
        mood: "Sad",
        ingredients: JSON.stringify([
          "1 tbsp olive oil",
          "1/2 onion (diced)",
          "1 carrot (sliced)",
          "1 celery stalk (sliced)",
          "4 cups chicken broth",
          "1 cup cooked chicken (shredded)",
          "1 cup egg noodles",
          "1/2 tsp dried thyme"
        ]),
        instructions: JSON.stringify([
          "Heat olive oil in a large pot over medium heat. Add onion, carrot, and celery. Cook for 5 minutes until soft.",
          "Pour in the chicken broth and thyme. Bring to a boil, then reduce heat and simmer for 10 minutes.",
          "Add the egg noodles and shredded chicken. Cook for an additional 7-8 minutes until noodles are tender.",
          "Season with salt and black pepper. Pour into a bowl and enjoy warm."
        ]),
        prep_time: "25 mins",
        image_url: "chicken_soup"
      },
      {
        name: "Fudgy Chocolate Lava Mug Cake",
        description: "A warm, decadent, and intensely chocolatey cake with a molten center, prepared in under five minutes.",
        mood: "Sad",
        ingredients: JSON.stringify([
          "4 tbsp all-purpose flour",
          "3 tbsp sugar",
          "2 tbsp cocoa powder",
          "1/2 tsp baking powder",
          "3 tbsp whole milk",
          "1 tbsp melted butter or oil",
          "1 tbsp chocolate chips",
          "1 tbsp water"
        ]),
        instructions: JSON.stringify([
          "In a microwave-safe mug, whisk together flour, sugar, cocoa powder, baking powder, and a pinch of salt.",
          "Add milk and melted butter, and whisk until a smooth batter forms.",
          "Drop the chocolate chips right into the center of the batter.",
          "Drizzle the tablespoon of water on top of the batter (do not stir).",
          "Microwave on high for 60 to 70 seconds. Let cool for 2 minutes before eating."
        ]),
        prep_time: "5 mins",
        image_url: "lava_mug_cake"
      },
      {
        name: "Golden Garlic Grilled Cheese & Tomato Soup",
        description: "Perfectly buttered sourdough bread crusted with parmesan, sandwiching melted cheddar, paired with a warm cup of tomato soup.",
        mood: "Sad",
        ingredients: JSON.stringify([
          "2 slices sourdough bread",
          "2 tbsp butter (softened)",
          "1/2 tsp garlic powder",
          "3 slices sharp cheddar cheese",
          "1 cup pre-made creamy tomato soup"
        ]),
        instructions: JSON.stringify([
          "In a small cup, mix softened butter and garlic powder.",
          "Spread the garlic butter on one side of each bread slice.",
          "Place one slice buttered-side down in a skillet over medium-low heat. Top with cheddar slices, then place the other bread slice buttered-side up on top.",
          "Cook for 3-4 minutes per side, pressing gently, until bread is golden brown and cheese is completely melted.",
          "Warm the tomato soup in a bowl and serve alongside the sandwich for dipping."
        ]),
        prep_time: "15 mins",
        image_url: "grilled_cheese"
      },

      // LAZY Recipes
      {
        name: "One-Pot Garlic Butter Tomato Pasta",
        description: "An incredibly easy, delicious pasta dish that requires minimal chopping, minimal cleanup, and maximum comfort.",
        mood: "Lazy",
        ingredients: JSON.stringify([
          "6 oz spaghetti pasta",
          "1 cup cherry tomatoes (halved)",
          "3 cloves garlic (sliced thin)",
          "1 tbsp butter",
          "1.5 cups water or vegetable broth",
          "Salt and red pepper flakes"
        ]),
        instructions: JSON.stringify([
          "In a large skillet or pot, combine spaghetti, cherry tomatoes, garlic, butter, and a pinch of salt and red pepper flakes.",
          "Pour in the water/broth. Bring to a boil over high heat.",
          "Cook, stirring frequently to prevent sticking, for about 9-11 minutes until the pasta is al dente and the liquid has reduced to a thick sauce.",
          "Remove from heat, drizzle with olive oil, and serve directly from the pot."
        ]),
        prep_time: "15 mins",
        image_url: "lazy_pasta"
      },
      {
        name: "Crispy 5-Minute Cheese Quesadilla",
        description: "A super-fast, crispy, and cheesy tortilla pan-fried to golden perfection, requiring almost zero preparation.",
        mood: "Lazy",
        ingredients: JSON.stringify([
          "1 flour tortilla",
          "1/2 cup shredded Mexican blend cheese",
          "1 tsp butter",
          "Salsa or sour cream for serving"
        ]),
        instructions: JSON.stringify([
          "Melt butter in a skillet over medium heat.",
          "Place the tortilla flat in the skillet. Sprinkle cheese evenly over one half of the tortilla.",
          "Fold the tortilla in half over the cheese.",
          "Cook for 2 minutes, then flip and cook for another 2 minutes until the outside is golden brown and crispy, and the cheese is fully melted.",
          "Cut into wedges and serve with salsa."
        ]),
        prep_time: "5 mins",
        image_url: "quesadilla"
      },
      {
        name: "Microwave English Muffin Pizza",
        description: "Craving pizza but don't want to wait? Toast an English muffin, add sauce, cheese, and microwave for a fast snack.",
        mood: "Lazy",
        ingredients: JSON.stringify([
          "1 English muffin (split in half)",
          "2 tbsp marinara sauce",
          "4 tbsp shredded mozzarella",
          "Dried oregano or basil"
        ]),
        instructions: JSON.stringify([
          "Lightly toast the English muffin halves in a toaster until warm.",
          "Spread 1 tablespoon of marinara sauce onto each half.",
          "Top each half with shredded mozzarella and a pinch of dried oregano.",
          "Place on a microwave-safe plate and microwave on high for 40-50 seconds until the cheese is melted and bubbling.",
          "Let cool for 1 minute, then eat."
        ]),
        prep_time: "5 mins",
        image_url: "muffin_pizza"
      },
      {
        name: "Easy Honey-Soy Sesame Noodles",
        description: "A quick, satisfying noodle bowl made using instant ramen and a simple sweet-and-savory pantry sauce.",
        mood: "Lazy",
        ingredients: JSON.stringify([
          "1 packet instant ramen noodles (discard flavor pack)",
          "1 tbsp soy sauce",
          "1 tsp honey",
          "1 tsp sesame oil",
          "1/2 tsp sesame seeds"
        ]),
        instructions: JSON.stringify([
          "Boil ramen noodles according to package instructions (about 3 minutes). Drain and transfer to a bowl.",
          "In a small cup, stir together soy sauce, honey, and sesame oil.",
          "Pour the sauce over the warm noodles and toss until fully coated.",
          "Top with sesame seeds and serve warm or cold."
        ]),
        prep_time: "6 mins",
        image_url: "sesame_noodles"
      },

      // ENERGETIC Recipes
      {
        name: "Spicy Quinoa Crunch Bowl",
        description: "A protein-packed, high-energy bowl loaded with crunchy vegetables, savory black beans, and a spicy kick.",
        mood: "Energetic",
        ingredients: JSON.stringify([
          "1/2 cup dry quinoa (cooked)",
          "1/2 cup black beans (rinsed)",
          "1/2 cup sweet corn",
          "1/4 cup diced bell pepper",
          "1 jalapeño (sliced)",
          "1 tbsp olive oil & lime juice",
          "1/2 tsp chili powder"
        ]),
        instructions: JSON.stringify([
          "Cook quinoa according to package directions and let cool slightly.",
          "In a salad bowl, toss cooked quinoa, black beans, sweet corn, bell pepper, and sliced jalapeño.",
          "Drizzle with olive oil and fresh lime juice.",
          "Sprinkle chili powder, salt, and pepper. Toss to combine and enjoy this energetic meal."
        ]),
        prep_time: "20 mins",
        image_url: "quinoa_bowl"
      },
      {
        name: "Green Power Spinach Smoothie Bowl",
        description: "A refreshing, nutrient-dense green smoothie base topped with fresh fruit and seeds to fuel your active day.",
        mood: "Energetic",
        ingredients: JSON.stringify([
          "1 cup fresh spinach",
          "1 frozen banana",
          "1/2 cup almond milk",
          "1 scoop protein powder (optional)",
          "1 tbsp chia seeds & granola (for topping)"
        ]),
        instructions: JSON.stringify([
          "In a high-powered blender, combine spinach, frozen banana, almond milk, and protein powder.",
          "Blend on high until completely smooth and thick.",
          "Pour the smoothie into a bowl.",
          "Arrange granola, fresh berries, chia seeds, and sliced banana artistically on top. Eat with a spoon immediately."
        ]),
        prep_time: "8 mins",
        image_url: "smoothie_bowl"
      },
      {
        name: "Zesty Ginger Sesame Salmon",
        description: "Oven-baked salmon glazed with a sweet and spicy ginger-soy marinade, served with crisp steamed broccoli.",
        mood: "Energetic",
        ingredients: JSON.stringify([
          "1 salmon fillet",
          "1 tbsp soy sauce",
          "1 tsp grated fresh ginger",
          "1 clove garlic (minced)",
          "1 tsp honey",
          "1 cup broccoli florets"
        ]),
        instructions: JSON.stringify([
          "Preheat oven to 400°F (200°C).",
          "In a small bowl, whisk together soy sauce, grated ginger, minced garlic, and honey.",
          "Place salmon fillet on a foil-lined baking sheet. Brush the soy-ginger glaze generously over the salmon.",
          "Arrange broccoli florets around the salmon, drizzling them with a tiny bit of olive oil.",
          "Bake for 12-15 minutes until the salmon flakes easily with a fork. Serve hot."
        ]),
        prep_time: "20 mins",
        image_url: "ginger_salmon"
      },
      {
        name: "Avocado Toast with Poached Egg & Chili",
        description: "Creamy mashed avocado seasoned with lime and chili, spread on thick-cut toasted whole grain bread, topped with a soft-poached egg.",
        mood: "Energetic",
        ingredients: JSON.stringify([
          "1 thick slice whole-grain bread",
          "1/2 ripe avocado",
          "1 large egg",
          "1 tsp lime juice",
          "1/2 tsp red pepper flakes",
          "Salt and pepper"
        ]),
        instructions: JSON.stringify([
          "Toast the slice of bread until golden and crisp.",
          "In a small bowl, mash the avocado with lime juice, salt, and pepper.",
          "Poach the egg: Bring a small pot of water with a dash of vinegar to a gentle simmer. Swirl the water, crack the egg into the center, and cook for 3 minutes. Remove with a slotted spoon.",
          "Spread the mashed avocado onto the toasted bread. Top with the poached egg.",
          "Sprinkle with red pepper flakes and extra salt/pepper. Serve immediately."
        ]),
        prep_time: "10 mins",
        image_url: "avocado_toast"
      },

      // DEVASTATED Recipes
      {
        name: "The Ultimate Loaded Nacho Platter",
        description: "A mountain of warm tortilla chips baked with a thick layer of melted cheeses, spicy black beans, and cool sour cream toppings.",
        mood: "Devastated",
        ingredients: JSON.stringify([
          "1 bag tortilla chips",
          "1 cup cheddar cheese (shredded)",
          "1/2 cup Monterey Jack (shredded)",
          "1/2 cup black beans (drained)",
          "1/4 cup pickled jalapeños",
          "Sour cream & guacamole for topping"
        ]),
        instructions: JSON.stringify([
          "Preheat oven to 400°F (200°C).",
          "Arrange half of the tortilla chips on a baking sheet. Sprinkle with half of the cheeses and black beans.",
          "Layer the remaining chips, cheese, black beans, and pickled jalapeños on top.",
          "Bake in the oven for 8-10 minutes until the cheese is melted and bubbling.",
          "Serve hot, topped with generous dollops of sour cream, guacamole, and fresh salsa."
        ]),
        prep_time: "15 mins",
        image_url: "nacho_platter"
      },
      {
        name: "Oversized Chocolate Chip Skillet Cookie",
        description: "A giant, warm, soft-baked chocolate chip cookie with a gooey center, baked in a cast-iron skillet and served with ice cream.",
        mood: "Devastated",
        ingredients: JSON.stringify([
          "4 tbsp butter (melted)",
          "1/4 cup brown sugar",
          "2 tbsp white sugar",
          "1 egg yolk",
          "1/2 cup all-purpose flour",
          "1/4 tsp baking soda",
          "1/3 cup chocolate chips",
          "Vanilla ice cream"
        ]),
        instructions: JSON.stringify([
          "Preheat oven to 350°F (175°C). Lightly grease a small oven-safe skillet or dish.",
          "In a bowl, mix melted butter, brown sugar, and white sugar until smooth.",
          "Stir in the egg yolk. Add flour and baking soda, mixing until a soft cookie dough forms.",
          "Fold in the chocolate chips. Press the dough evenly into the prepared skillet.",
          "Bake for 12-15 minutes until edges are golden but center is still soft and gooey. Top with vanilla ice cream and eat immediately."
        ]),
        prep_time: "20 mins",
        image_url: "skillet_cookie"
      },
      {
        name: "Crispy Bacon and Sausage Breakfast Skillet",
        description: "A loaded, savory skillet of crispy hash browns, cooked bacon bits, sliced breakfast sausages, and a perfect fried egg on top.",
        mood: "Devastated",
        ingredients: JSON.stringify([
          "1 cup frozen hash browns (shredded)",
          "2 strips bacon (chopped)",
          "1 breakfast sausage link (sliced)",
          "1 large egg",
          "1 tbsp butter"
        ]),
        instructions: JSON.stringify([
          "In a skillet over medium heat, fry the bacon and sliced sausage until crispy. Remove and set aside, leaving grease in skillet.",
          "Add butter to the grease, then add hash browns in a flat layer. Cook undisturbed for 5 minutes until crispy on bottom, flip, and cook other side.",
          "Stir the bacon and sausage back into the hash browns. Make a small well in the center.",
          "Crack the egg into the well. Cover the skillet and cook for 3 minutes until egg white is set but yolk remains runny.",
          "Season with salt and pepper and serve warm."
        ]),
        prep_time: "20 mins",
        image_url: "breakfast_skillet"
      },
      {
        name: "Classic New York Style Pepperoni Pizza",
        description: "A thick layer of gooey, stringy mozzarella cheese over rich tomato sauce and spicy pepperoni slices on a toasted crust.",
        mood: "Devastated",
        ingredients: JSON.stringify([
          "1 pre-baked pizza crust (or flatbread)",
          "1/3 cup pizza sauce",
          "1 cup shredded mozzarella cheese",
          "12-15 slices pepperoni",
          "1/2 tsp dried oregano"
        ]),
        instructions: JSON.stringify([
          "Preheat oven to 425°F (220°C).",
          "Place the pizza crust on a baking sheet and spread pizza sauce evenly, leaving a small border.",
          "Sprinkle mozzarella cheese generously over the sauce.",
          "Arrange pepperoni slices on top of the cheese, then sprinkle with oregano.",
          "Bake for 8-10 minutes until the cheese is melted, bubbly, and slightly browned on top. Slice and serve."
        ]),
        prep_time: "15 mins",
        image_url: "pepperoni_pizza"
      }
    ];

    const stmt = db.prepare("INSERT INTO recipes (name, description, mood, ingredients, instructions, prep_time, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)");
    initialRecipes.forEach((recipe) => {
      stmt.run(
        recipe.name,
        recipe.description,
        recipe.mood,
        recipe.ingredients,
        recipe.instructions,
        recipe.prep_time,
        recipe.image_url
      );
    });
    stmt.finalize();
    console.log("Database seeded successfully with 20 recipes!");
  });
}

// Promise-based helpers for database operations
function queryAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Promise-based helper for queryGet
function queryGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// Promise-based helper for queryRun
function queryRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

module.exports = {
  db,
  queryAll,
  queryGet,
  queryRun
};
