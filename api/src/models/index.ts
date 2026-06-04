import Mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI environment variable is not set');
    return;
  }

  try {
    await Mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    } as Mongoose.ConnectOptions);
    console.log('Successfully connected to database');
  } catch (err) {
    console.error('Database connection error:', err);
  }
};

export default connectDB;
