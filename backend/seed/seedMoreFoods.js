import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import foodModel from '../models/foodModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '..');
const uploadsDir = path.join(projectRoot, 'uploads');
const frontendAssetsDir = path.resolve(projectRoot, '..', 'frontend', 'src', 'assets');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const dishesToSeed = [
  { src: 'food_2.png', name: 'Veg Salad', price: 18, category: 'Salad', description: 'Fresh greens with seasonal veggies.' },
  { src: 'food_4.png', name: 'Chicken Salad', price: 24, category: 'Salad', description: 'Protein-packed salad with grilled chicken.' },
  { src: 'food_6.png', name: 'Peri Peri Rolls', price: 12, category: 'Rolls', description: 'Spicy peri peri flavored rolls.' },
  { src: 'food_8.png', name: 'Veg Rolls', price: 15, category: 'Rolls', description: 'Crispy vegetable spring rolls.' },
  { src: 'food_10.png', name: 'Fruit Ice Cream', price: 22, category: 'Deserts', description: 'Creamy ice cream with fruity swirls.' },
  { src: 'food_12.png', name: 'Vanilla Ice Cream', price: 12, category: 'Deserts', description: 'Classic vanilla bean ice cream.' },
  { src: 'food_14.png', name: 'Vegan Sandwich', price: 18, category: 'Sandwich', description: 'Plant-based sandwich with fresh veggies.' },
  { src: 'food_16.png', name: 'Bread Sandwich', price: 24, category: 'Sandwich', description: 'Toasted bread with classic fillings.' },
  { src: 'food_18.png', name: 'Vegan Cake', price: 12, category: 'Cake', description: 'Moist dairy-free cake.' },
  { src: 'food_20.png', name: 'Sliced Cake', price: 15, category: 'Cake', description: 'Assorted cake slices.' },
  { src: 'food_22.png', name: 'Fried Cauliflower', price: 22, category: 'Pure Veg', description: 'Crispy battered cauliflower.' },
  { src: 'food_24.png', name: 'Rice Zucchini', price: 12, category: 'Pure Veg', description: 'Zucchini with herbed rice.' },
  { src: 'food_26.png', name: 'Tomato Pasta', price: 18, category: 'Pasta', description: 'Pasta in tangy tomato sauce.' },
  { src: 'food_28.png', name: 'Chicken Pasta', price: 24, category: 'Pasta', description: 'Creamy pasta with chicken.' },
  { src: 'food_29.png', name: 'Butter Noodles', price: 14, category: 'Noodles', description: 'Buttery noodles with herbs.' },
  { src: 'food_31.png', name: 'Somen Noodles', price: 20, category: 'Noodles', description: 'Light Japanese-style noodles.' },
  { src: 'food_32.png', name: 'Cooked Noodles', price: 15, category: 'Noodles', description: 'Classic cooked noodles.' },
];

async function main(){
  const mongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodapp';
  await mongoose.connect(mongoUrl);
  console.log('Connected to DB for extra seeding');

  const docs = [];
  for (const dish of dishesToSeed) {
    const srcPath = path.join(frontendAssetsDir, dish.src);
    if (!fs.existsSync(srcPath)) {
      console.warn(`Missing asset ${dish.src}, skipping`);
      continue;
    }
    const stampedName = `${Date.now()}_${dish.src}`;
    fs.copyFileSync(srcPath, path.join(uploadsDir, stampedName));
    docs.push({ ...dish, image: stampedName });
  }

  if (docs.length) {
    await foodModel.insertMany(docs);
    console.log(`Seeded ${docs.length} additional dishes`);
  } else {
    console.log('No dishes added');
  }

  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });


