import { Router, Request, Response, NextFunction } from 'express';
import UserModel from './models/user';

const authRouter: Router = Router();

authRouter.delete('/delete-user', async (req: Request, res: Response, _next: NextFunction) => {
  try {
    const username: string | undefined = req.cookies['uid'];
    if (!username) {
      res.status(400).json({ err: 'No token found' });
      return;
    }

    await UserModel.findOneAndDelete({ username });
    res.cookie('uid', '', {
      httpOnly: true,
      path: '/',
      expires: new Date(0),
    });
    res.status(200).json({ done: true });
  } catch (err) {
    console.error('delete-user error:', err);
    res.status(500).json({ err: 'An internal server error occurred.' });
  }
});

authRouter.get('/get-user', async (req: Request, res: Response, _next: NextFunction) => {
  try {
    const username: string | undefined = req.cookies['uid'];
    if (!username) {
      res.status(400).json({ err: 'No token found' });
      return;
    }

    const user = await UserModel.findOne({ username });
    res.status(200).json({ resp: user });
  } catch (err) {
    console.error('get-user error:', err);
    res.status(500).json({ err: 'An internal server error occurred.' });
  }
});

authRouter.post('/is-valid', async (req: Request, res: Response, _next: NextFunction) => {
  try {
    const { username } = req.body as { username?: string };
    if (!username) {
      res.status(400).json({ err: 'No username provided' });
      return;
    }

    const existing = await UserModel.findOne({ username });
    res.status(200).json({ found: !!existing });
  } catch (err) {
    console.error('is-valid error:', err);
    res.status(500).json({ err: 'An internal server error occurred.' });
  }
});

authRouter.post('/make-user', async (req: Request, res: Response, _next: NextFunction) => {
  try {
    const { username } = req.body as { username?: string };
    if (!username) {
      res.status(400).json({ err: 'No username provided' });
      return;
    }

    const newUser = new UserModel({ username });
    await newUser.save();

    res.cookie('uid', username, {
      httpOnly: true,
      path: '/',
      maxAge: 24 * 60 * 60 * 1000,
    });
    res.status(200).json({ op: true });
  } catch (err) {
    console.error('make-user error:', err);
    res.status(500).json({ err: 'An internal server error occurred. Please try again later.' });
  }
});

export default authRouter;
