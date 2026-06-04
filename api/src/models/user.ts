import Mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  createdAt: Date;
}

const userSchema = new Schema<IUser>({
  username: {
    type: String,
    unique: true,
    required: true,
  },
  createdAt: {
    type: Date,
    expires: 24 * 60 * 60,
    default: Date.now,
  },
});

const UserModel = Mongoose.model<IUser>('chessuser', userSchema);

export default UserModel;
