import mongoose from "mongoose";

export const connectDB = async () =>{
    const mongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodapp';
    await mongoose.connect(mongoUrl).then(()=>{
       console.log('DB connected');
    })
}