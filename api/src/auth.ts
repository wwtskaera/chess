import express, { Request, Router, Response, NextFunction } from 'express';

//router
const authRouter: Router = express.Router();

//db
import userModel from './models/user';

authRouter.delete('/delete-user', async (req: Request, res: Response, next: NextFunction) => {
	try {
		let user = req.cookies['uid'];
		console.log(user, 'deleting');
		if (!user) {
			return res.status(400).json({ err: 'No token found' });
		}
		let resp = await userModel.findOneAndDelete({ username: user });
		if (!resp) {
			return res.status(404).json({ err: 'User not found' });
		}
		console.log(resp);
		res.cookie('uid', '', {
			httpOnly: true,
			path: '/',
			expires: new Date(1970, 0, 1, 0, 0),
		});
		return res.status(200).json({ done: true });
	} catch (err) {
		console.error('Error in /delete-user:', err);
		return res.status(500).json({ err: 'An internal server error occurred. Please try again later.' });
	}
});

authRouter.get('/get-user', async (req: Request, res: Response, next: NextFunction) => {
	try {
		let user = req.cookies['uid'];
		console.log(user);
		if (!user) {
			return res.status(400).json({ err: 'No token found' });
		}
		let resp = await userModel.findOne({ username: user });
		if (!resp) {
			return res.status(404).json({ err: 'User not found' });
		}
		console.log(resp);
		return res.status(200).json({ resp });
	} catch (err) {
		console.error('Error in /get-user:', err);
		return res.status(500).json({ err: 'An internal server error occurred. Please try again later.' });
	}
});

authRouter.post('/is-valid', async (req: Request, res: Response, next: NextFunction) => {
	try {
		console.log(req.body);
		let user = req.body.username;
		console.log(user);
		if (!user) {
			return res.status(400).json({ err: 'No username found' });
		}
		if (typeof user !== 'string' || user.trim().length === 0) {
			return res.status(400).json({ err: 'Invalid username' });
		}
		let resp = await userModel.findOne({ username: user });
		return res.status(200).json({ found: !!resp });
	} catch (err) {
		console.error('Error in /is-valid:', err);
		return res.status(500).json({ err: 'An internal server error occurred. Please try again later.' });
	}
});

authRouter.post('/make-user', async (req: Request, res: Response, next: NextFunction) => {
	try {
		let username: string = req.body.username;
		if (!username || typeof username !== 'string' || username.trim().length === 0) {
			return res.status(400).json({ err: 'A valid username is required.' });
		}
		if (username.length < 3 || username.length > 15) {
			return res.status(400).json({ err: 'Username must be between 3 and 15 characters.' });
		}
		const existing = await userModel.findOne({ username });
		if (existing) {
			return res.status(409).json({ err: 'Username is already taken.' });
		}
		let tempUser = new userModel({ username });
		await tempUser.save();
		res.cookie('uid', username, {
			httpOnly: true,
			path: '/',
			maxAge: 24 * 60 * 60 * 1000,
		});
		return res.status(200).json({ op: true });
	} catch (err) {
		console.error('Error in /make-user:', err);
		return res.status(500).json({ err: 'An internal server error occurred. Please try again later.' });
	}
});

export default authRouter;
