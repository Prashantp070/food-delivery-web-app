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

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const categories = ['Salad','Rolls','Deserts','Sandwich','Cake','Pure Veg','Pasta','Noodles'];
const assetMap = {
  'Salad': ['food_1.png','food_2.png','food_3.png','food_4.png'],
  'Rolls': ['food_5.png','food_6.png','food_7.png','food_8.png'],
  'Deserts': ['food_9.png','food_10.png','food_11.png','food_12.png'],
  'Sandwich': ['food_13.png','food_14.png','food_15.png','food_16.png'],
  'Cake': ['food_17.png','food_18.png','food_19.png','food_20.png'],
  'Pure Veg': ['food_21.png','food_22.png','food_23.png','food_24.png'],
  'Pasta': ['food_25.png','food_26.png','food_27.png','food_28.png'],
  'Noodles': ['food_29.png','food_30.png','food_31.png','food_32.png']
};

function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr){ return arr[Math.floor(Math.random() * arr.length)]; }

function generateName(category){
  const adjectives = ['Tasty','Spicy','Classic','Deluxe','Fresh','Zesty','Creamy','Crispy'];
  const bases = {
    'Salad': ['Garden Salad','Greek Salad','Power Salad'],
    'Rolls': ['Veg Roll','Chicken Roll','Peri Peri Roll'],
    'Deserts': ['Ripple Ice Cream','Vanilla Scoop','Jar Ice Cream'],
    'Sandwich': ['Chicken Sandwich','Vegan Sandwich','Grilled Sandwich'],
    'Cake': ['Cup Cake','Vegan Cake','Butterscotch Cake'],
    'Pure Veg': ['Garlic Mushroom','Mix Veg Pulao','Fried Cauliflower'],
    'Pasta': ['Cheese Pasta','Tomato Pasta','Creamy Pasta'],
    'Noodles': ['Veg Noodles','Somen Noodles','Butter Noodles']
  };
  return `${pick(adjectives)} ${pick(bases[category])}`;
}

async function main(){
  const count = Number(process.env.COUNT || 20);
  const mongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodapp';
  await mongoose.connect(mongoUrl);
  console.log('Connected to DB for bulk seeding');

  const docs = [];
  for(let i=0;i<count;i++){
    const category = pick(categories);
    const asset = pick(assetMap[category]);
    const srcPath = path.join(frontendAssetsDir, asset);
    if(!fs.existsSync(srcPath)) continue;
    const stampedName = `${Date.now()}_${i}_${asset}`;
    fs.copyFileSync(srcPath, path.join(uploadsDir, stampedName));

    docs.push({
      name: generateName(category),
      description: 'Food provides essential nutrients for overall health and well-being',
      price: randomInt(10, 30),
      category,
      image: stampedName
    });
  }

  if(docs.length){
    await foodModel.insertMany(docs);
    console.log(`Seeded ${docs.length} dishes`);
  } else {
    console.log('No dishes added');
  }
  await mongoose.disconnect();
}

main().catch(err=>{console.error(err); process.exit(1);});


