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

// Candidate pool of asset images to assign when missing
const candidateImages = [
  'food_1.png','food_2.png','food_3.png','food_4.png','food_5.png','food_6.png','food_7.png','food_8.png',
  'food_9.png','food_10.png','food_11.png','food_12.png','food_13.png','food_14.png','food_15.png','food_16.png',
  'food_17.png','food_18.png','food_19.png','food_20.png','food_21.png','food_22.png','food_23.png','food_24.png',
  'food_25.png','food_26.png','food_27.png','food_28.png','food_29.png','food_30.png','food_31.png','food_32.png'
];

function pickImageByCategory(category) {
  const cat = (category || '').toLowerCase();
  if (cat.includes('salad')) return 'food_1.png';
  if (cat.includes('roll')) return 'food_5.png';
  if (cat.includes('desert') || cat.includes('dessert') || cat.includes('ice')) return 'food_9.png';
  if (cat.includes('sandwich')) return 'food_13.png';
  if (cat.includes('cake')) return 'food_19.png';
  if (cat.includes('veg')) return 'food_21.png';
  if (cat.includes('pasta')) return 'food_25.png';
  if (cat.includes('noodle')) return 'food_30.png';
  return candidateImages[Math.floor(Math.random() * candidateImages.length)];
}

async function main(){
  const mongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodapp';
  await mongoose.connect(mongoUrl);
  console.log('Connected to DB for backfill');

  const foods = await foodModel.find({ $or: [ { image: { $exists: false } }, { image: '' }, { image: null } ] });
  if (!foods.length) {
    console.log('No foods missing images');
    await mongoose.disconnect();
    return;
  }

  let updated = 0;
  for (const food of foods) {
    const srcName = pickImageByCategory(food.category);
    const srcPath = path.join(frontendAssetsDir, srcName);
    if (!fs.existsSync(srcPath)) continue;
    const stampedName = `${Date.now()}_${srcName}`;
    const destPath = path.join(uploadsDir, stampedName);
    fs.copyFileSync(srcPath, destPath);
    food.image = stampedName;
    await food.save();
    updated += 1;
  }

  console.log(`Backfilled images for ${updated} foods`);
  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});


