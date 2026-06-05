import express, { Request, Response, Application, NextFunction } from 'express';
const app: Application = express();
const PORT = process.env.PORT || 5000;

//env
require('dotenv').config();

//uuid
import { v4 as uuid } from 'uuid';

//db init
import './models';
import roomModel from './models/room';

//sockets
interface query {
	type: 'Create' | 'Join' | 'Play' | 'Error' | 'Move';
	time?: string;
	code?: string;
	message?: string;
	username?: string;
}

import WebSocket from 'ws';

import http from 'http';
const server = http.createServer(app);

const wss = new WebSocket.Server({ host: 'localhost', port: 8080 });

const sendError = (socket: WebSocket, message: string) => {
	if (socket.readyState === WebSocket.OPEN) {
		const resp: query = { type: 'Error', message };
		socket.send(JSON.stringify(resp));
	}
};

wss.on('connection', function (socket: WebSocket & { uid: string }, request) {
	console.log('connected...');

	socket.uid = uuid();

	socket.on('error', function (err) {
		console.error(`WebSocket error for client ${socket.uid}:`, err);
	});

	socket.on('close', async function () {
		console.log('disconnected...', socket.uid);
		try {
			let room = await Promise.all([roomModel.find({ user1: socket.uid }), roomModel.find({ user2: socket.uid })]);
			console.log(room);
			let targetID: string | null = null,
				roomID: string | null = null;
			if (room[0][0]) {
				//user1 disconnected send message to user2
				targetID = room[0][0].user2;
				roomID = room[0][0].rid;
			} else if (room[1][0]) {
				//user2 disconnected send message to user1
				targetID = room[1][0].user1;
				roomID = room[1][0].rid;
			}

			if (targetID === null || targetID === '' || roomID === '' || roomID === null) return;
			//room actually exists so tell client and delete room here

			await roomModel.findOneAndDelete({ rid: roomID });

			wss.clients.forEach(client => {
				if ((client as any).uid === targetID) {
					sendError(client, 'Opponent disconnected');
				}
			});
		} catch (err) {
			console.error(`Error handling disconnect for client ${socket.uid}:`, err);
		}
	});

	socket.on('message', async function (message) {
		console.log('message recieved');
		try {
			let query: query;
			try {
				query = JSON.parse(message as string);
			} catch {
				return sendError(socket, 'Invalid message format');
			}

			if (!query.type) {
				return sendError(socket, 'Message type is required');
			}

			if (query.type === 'Create') {
				if (!query.time) {
					return sendError(socket, 'Time is required to create a room');
				}
				let rid = 1000 + Math.floor(Math.random() * 8999);
				let tempRoom = new roomModel({ rid, time: query.time, user1: socket.uid, side: query.message });
				await tempRoom.save();
				let resp: query = {
					type: 'Create',
					message: rid.toString(),
				};
				socket.send(JSON.stringify(resp));
			} else if (query.type === 'Join') {
				if (!query.code) {
					return sendError(socket, 'A room code is required to join');
				}
				const rooms = await roomModel.find({ rid: query.code });
				if (!rooms || rooms.length === 0) {
					return sendError(socket, 'Invalid Code');
				}
				console.log(rooms);
				let [room] = rooms;
				if (room.user2 && room.user2.length > 0) {
					return sendError(socket, 'Room Full');
				}
				room.user2 = socket.uid;
				await room.save();
				console.log(wss.clients);
				wss.clients.forEach(val => {
					if ((val as any).uid !== room.user1 && (val as any).uid !== room.user2) return;
					console.log((val as any).uid);
					let start: query = {
						type: 'Play',
						message: 'Begin',
					};
					if ((val as any).uid === room.user1) start.message = JSON.stringify({ time: room.time, side: room.side });
					else start.message = JSON.stringify({ time: room.time, side: room.side === 'Black' ? 'White' : 'Black' });
					if ((val as WebSocket).readyState === WebSocket.OPEN) {
						val.send(JSON.stringify(start));
					}
				});
			} else if (query.type === 'Move') {
				if (!query.message) {
					return sendError(socket, 'Move data is required');
				}
				let moveData: { roomCode: string };
				try {
					moveData = JSON.parse(query.message);
				} catch {
					return sendError(socket, 'Invalid move data format');
				}
				if (!moveData.roomCode) {
					return sendError(socket, 'Room code is missing from move data');
				}
				const rooms = await roomModel.find({ rid: moveData.roomCode });
				if (!rooms || rooms.length === 0) {
					return sendError(socket, 'Room not found');
				}
				let [room] = rooms;
				if (socket.uid !== room.user1 && socket.uid !== room.user2) {
					return sendError(socket, 'You are not a participant in this room');
				}
				let sendTo = room.user1 === socket.uid ? room.user2 : room.user1;
				console.log('sending to:', sendTo);

				let start: query = {
					type: 'Move',
					message: query.message,
				};

				wss.clients.forEach(client => {
					if ((client as any).uid === sendTo && (client as WebSocket).readyState === WebSocket.OPEN) {
						client.send(JSON.stringify(start));
					}
				});
			} else {
				return sendError(socket, 'Unknown message type');
			}
		} catch (err) {
			console.error(`Error handling message for client ${socket.uid}:`, err);
			sendError(socket, 'An unexpected error occurred');
		}
	});
});

//middleware
import cookieParser from 'cookie-parser';
import { CORS } from './middleware';

//routers
import authRouter from './auth';

app.use(CORS);
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRouter);

// 404 handler for unmatched routes
app.use((req: Request, res: Response) => {
	res.status(404).json({ err: 'Route not found' });
});

// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
	console.error('Unhandled error:', err);
	res.status(500).json({ err: 'An internal server error occurred. Please try again later.' });
});

app.listen(PORT, () => {
	console.log(`server running @ ${PORT}`);
});
