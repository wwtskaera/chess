import Mongoose, { Document, Schema } from 'mongoose';

export interface IRoom extends Document {
  rid: string;
  user1: string;
  user2: string;
  time: string;
  side: string;
  createdAt: Date;
}

const roomSchema = new Schema<IRoom>({
  rid: {
    type: String,
    required: true,
  },
  user1: {
    type: String,
    default: '',
  },
  user2: {
    type: String,
    default: '',
  },
  time: {
    type: String,
    required: true,
  },
  side: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    expires: 60 * 60,
    default: Date.now,
  },
});

const RoomModel = Mongoose.model<IRoom>('room', roomSchema);

export default RoomModel;
