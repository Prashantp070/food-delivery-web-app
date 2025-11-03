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

const mapping = {
  'Salad': 'food_1.png',
  'Rolls': 'food_5.png',
  'Deserts': 'food_9.png',
  'Sandwich': 'food_13.png',
  'Cake': 'food_19.png',
  'Pure Veg': 'food_21.png',
  'Pasta': 'food_25.png',
  'Noodles': 'food_30.png'
};

function pick(category){
  return mapping[category] || 'food_1.png';
}

async function main(){
  const mongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodapp';
  await mongoose.connect(mongoUrl);
  console.log('Connected to DB for assign-all');

  const foods = await foodModel.find({});
  let updated = 0;
  for(const food of foods){
    const assetName = pick(food.category);
    const srcPath = path.join(frontendAssetsDir, assetName);
    if(!fs.existsSync(srcPath)) continue;
    const stampedName = `${Date.now()}_${assetName}`;
    fs.copyFileSync(srcPath, path.join(uploadsDir, stampedName));
    food.image = stampedName;
    await food.save();
    updated += 1;
  }
  console.log(`Assigned images for ${updated} dishes`);
  await mongoose.disconnect();
}

main().catch(err=>{console.error(err); process.exit(1);});


