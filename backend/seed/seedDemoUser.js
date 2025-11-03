import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import userModel from '../models/userModel.js';

async function main(){
  const mongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodapp';
  await mongoose.connect(mongoUrl);
  const email = 'demo@example.com';
  const name = 'Demo User';
  const password = 'password123';
  const existing = await userModel.findOne({ email });
  if(existing){
    console.log('Demo user already exists');
  } else {
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    await userModel.create({ name, email, password: hashed });
    console.log('Created demo user: demo@example.com / password123');
  }
  await mongoose.disconnect();
}

main().catch(err=>{console.error(err); process.exit(1);});


