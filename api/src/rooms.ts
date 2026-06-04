import WebSocket from 'ws';
import { v4 as uuid } from 'uuid';
import RoomModel from './models/room';
import { WsMessage, AuthenticatedSocket } from './types';

const ROOM_ID_MIN = 1000;
const ROOM_ID_RANGE = 8999;

const generateRoomId = (): number => ROOM_ID_MIN + Math.floor(Math.random() * ROOM_ID_RANGE);

const sendTo = (wss: WebSocket.Server, uid: string, message: WsMessage): void => {
  wss.clients.forEach(client => {
    if ((client as AuthenticatedSocket).uid === uid) {
      client.send(JSON.stringify(message));
    }
  });
};

const handleCreate = async (socket: AuthenticatedSocket, payload: WsMessage): Promise<void> => {
  const rid = generateRoomId();
  const room = new RoomModel({
    rid,
    time: payload.time,
    user1: socket.uid,
    side: payload.message,
  });
  await room.save();

  const response: WsMessage = { type: 'Create', message: rid.toString() };
  socket.send(JSON.stringify(response));
};

const handleJoin = async (
  socket: AuthenticatedSocket,
  payload: WsMessage,
  wss: WebSocket.Server
): Promise<void> => {
  const rooms = await RoomModel.find({ rid: payload.code });
  if (!rooms.length) {
    const response: WsMessage = { type: 'Error', message: 'Invalid Code' };
    socket.send(JSON.stringify(response));
    return;
  }

  const [room] = rooms;
  if (room.user2.length > 0) {
    const response: WsMessage = { type: 'Error', message: 'Room Full' };
    socket.send(JSON.stringify(response));
    return;
  }

  room.user2 = socket.uid;
  await room.save();

  const user1Message: WsMessage = {
    type: 'Play',
    message: JSON.stringify({ time: room.time, side: room.side }),
  };
  const user2Message: WsMessage = {
    type: 'Play',
    message: JSON.stringify({
      time: room.time,
      side: room.side === 'Black' ? 'White' : 'Black',
    }),
  };

  wss.clients.forEach(client => {
    const uid = (client as AuthenticatedSocket).uid;
    if (uid === room.user1) client.send(JSON.stringify(user1Message));
    else if (uid === room.user2) client.send(JSON.stringify(user2Message));
  });
};

const handleMove = async (
  socket: AuthenticatedSocket,
  payload: WsMessage,
  wss: WebSocket.Server
): Promise<void> => {
  if (!payload.message) throw new Error('No message received');

  const moveData = JSON.parse(payload.message) as { roomCode: string };
  const [room] = await RoomModel.find({ rid: moveData.roomCode });

  const targetUid = room.user1 === socket.uid ? room.user2 : room.user1;
  const response: WsMessage = { type: 'Move', message: payload.message };
  sendTo(wss, targetUid, response);
};

const handleDisconnect = async (
  socket: AuthenticatedSocket,
  wss: WebSocket.Server
): Promise<void> => {
  const [user1Rooms, user2Rooms] = await Promise.all([
    RoomModel.find({ user1: socket.uid }),
    RoomModel.find({ user2: socket.uid }),
  ]);

  let targetUid: string | null = null;
  let roomId: string | null = null;

  if (user1Rooms[0]) {
    targetUid = user1Rooms[0].user2;
    roomId = user1Rooms[0].rid;
  } else if (user2Rooms[0]) {
    targetUid = user2Rooms[0].user1;
    roomId = user2Rooms[0].rid;
  }

  if (!targetUid || !roomId) return;

  await RoomModel.findOneAndDelete({ rid: roomId });

  const response: WsMessage = { type: 'Error', message: 'Opponent disconnected' };
  sendTo(wss, targetUid, response);
};

export const createWebSocketServer = (port: number): WebSocket.Server => {
  const wss = new WebSocket.Server({ host: 'localhost', port });

  wss.on('connection', (rawSocket: WebSocket) => {
    const socket = rawSocket as AuthenticatedSocket;
    socket.uid = uuid();
    console.log(`Client connected: ${socket.uid}`);

    socket.on('close', async () => {
      console.log(`Client disconnected: ${socket.uid}`);
      try {
        await handleDisconnect(socket, wss);
      } catch (err) {
        console.error('Disconnect handler error:', err);
      }
    });

    socket.on('message', async (raw: WebSocket.Data) => {
      try {
        const payload: WsMessage = JSON.parse(raw as string);

        switch (payload.type) {
          case 'Create':
            await handleCreate(socket, payload);
            break;
          case 'Join':
            await handleJoin(socket, payload, wss);
            break;
          case 'Move':
            await handleMove(socket, payload, wss);
            break;
          default:
            break;
        }
      } catch (err) {
        console.error('Message handler error:', err);
        const response: WsMessage = { type: 'Error', message: 'An error occurred' };
        socket.send(JSON.stringify(response));
      }
    });
  });

  return wss;
};
