import { Request, Response, NextFunction } from 'express';

export const corsMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const origin = req.get('Origin');
  if (origin) {
    res.set('Access-Control-Allow-Origin', origin);
  }
  res.set('Access-Control-Allow-Headers', 'Cookie, Content-Type');
  res.set('Access-Control-Allow-Methods', 'POST, GET, PUT, DELETE');
  res.set('Access-Control-Allow-Credentials', 'true');
  next();
};
