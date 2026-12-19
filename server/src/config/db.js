import mongoose from 'mongoose';
import env from './env.js';

export async function connectDatabase() {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(env.mongodbUri);
    console.log(`[Vettora] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('[Vettora] MongoDB connection error:', error.message);
    process.exit(1);
  }
}
