import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import foodModel from '../models/foodModel.js';

// Resolve __dirname in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const projectRoot = path.resolve(__dirname, '..');
const backendRoot = path.resolve(projectRoot);
const uploadsDir = path.join(backendRoot, 'uploads');
const frontendAssetsDir = path.resolve(projectRoot, '..', 'frontend', 'src', 'assets');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Map of source asset files to seed dish data
const dishesToSeed = [
  { src: 'food_1.png', name: 'Greek Salad', price: 12, category: 'Salad', description: 'Crisp veggies, feta, olives, and zesty dressing.' },
  { src: 'food_13.png', name: 'Chicken Sandwich', price: 12, category: 'Sandwich', description: 'Grilled chicken, lettuce, tomato, and mayo.' },
  { src: 'food_25.png', name: 'Cheese Pasta', price: 12, category: 'Pasta', description: 'Creamy cheese sauce with al dente pasta.' },
  { src: 'food_30.png', name: 'Veg Noodles', price: 12, category: 'Noodles', description: 'Stir-fried noodles with mixed vegetables.' },
  { src: 'food_19.png', name: 'Butterscotch Cake', price: 20, category: 'Cake', description: 'Rich butterscotch frosting and moist cake layers.' },
];

async function main() {
  // Use same connection as app (falls back to env or hardcoded if present in config)
  const mongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodapp';
  await mongoose.connect(mongoUrl);
  console.log('Connected to DB for seeding');

  const docs = [];

  for (const dish of dishesToSeed) {
    const srcPath = path.join(frontendAssetsDir, dish.src);
    if (!fs.existsSync(srcPath)) {
      console.warn(`Source image not found: ${srcPath}, skipping`);
      continue;
    }
    const stampedName = `${Date.now()}_${dish.src}`;
    const destPath = path.join(uploadsDir, stampedName);
    fs.copyFileSync(srcPath, destPath);

    docs.push({
      name: dish.name,
      description: dish.description,
      price: dish.price,
      category: dish.category,
      image: stampedName,
    });
  }

  if (docs.length) {
    await foodModel.insertMany(docs);
    console.log(`Seeded ${docs.length} dishes`);
  } else {
    console.log('No dishes were seeded');
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


