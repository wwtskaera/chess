import request from 'supertest';
import { buildApp } from './helpers/app';
import userModel from '../models/user';

// ---------------------------------------------------------------------------
// Mock Mongoose so tests never need a real MongoDB connection
// ---------------------------------------------------------------------------
jest.mock('../models/user');

const mockedUserModel = userModel as jest.Mocked<typeof userModel>;

const app = buildApp();

// ---------------------------------------------------------------------------
// POST /api/auth/make-user
// ---------------------------------------------------------------------------
describe('POST /api/auth/make-user', () => {
  afterEach(() => jest.clearAllMocks());

  it('creates a user and sets a cookie on success', async () => {
    // save() is called on a new model instance — mock the constructor
    (userModel as any).mockImplementation(() => ({
      save: jest.fn().mockResolvedValue(undefined),
    }));

    const res = await request(app)
      .post('/api/auth/make-user')
      .send({ username: 'alice' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ op: true });
    // Cookie should be set
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toMatch(/uid=alice/);
  });

  it('returns 500 when saving the user throws', async () => {
    (userModel as any).mockImplementation(() => ({
      save: jest.fn().mockRejectedValue(new Error('DB error')),
    }));

    const res = await request(app)
      .post('/api/auth/make-user')
      .send({ username: 'alice' });

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty('err');
  });
});

// ---------------------------------------------------------------------------
// POST /api/auth/is-valid
// ---------------------------------------------------------------------------
describe('POST /api/auth/is-valid', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns { found: true } when the username exists', async () => {
    mockedUserModel.findOne = jest.fn().mockResolvedValue({ username: 'alice' }) as any;

    const res = await request(app)
      .post('/api/auth/is-valid')
      .send({ username: 'alice' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ found: true });
  });

  it('returns { found: false } when the username does not exist', async () => {
    mockedUserModel.findOne = jest.fn().mockResolvedValue(null) as any;

    const res = await request(app)
      .post('/api/auth/is-valid')
      .send({ username: 'ghost' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ found: false });
  });

  it('returns 400 when no username is provided', async () => {
    const res = await request(app)
      .post('/api/auth/is-valid')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('err');
  });

  it('returns 500 when the DB throws', async () => {
    mockedUserModel.findOne = jest.fn().mockRejectedValue(new Error('DB error')) as any;

    const res = await request(app)
      .post('/api/auth/is-valid')
      .send({ username: 'alice' });

    expect(res.status).toBe(500);
  });
});

// ---------------------------------------------------------------------------
// GET /api/auth/get-user
// ---------------------------------------------------------------------------
describe('GET /api/auth/get-user', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns the user document when the uid cookie is present', async () => {
    const fakeUser = { username: 'alice' };
    mockedUserModel.findOne = jest.fn().mockResolvedValue(fakeUser) as any;

    const res = await request(app)
      .get('/api/auth/get-user')
      .set('Cookie', 'uid=alice');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ resp: fakeUser });
  });

  it('returns 400 when no uid cookie is present', async () => {
    const res = await request(app).get('/api/auth/get-user');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('err');
  });

  it('returns 500 when the DB throws', async () => {
    mockedUserModel.findOne = jest.fn().mockRejectedValue(new Error('DB error')) as any;

    const res = await request(app)
      .get('/api/auth/get-user')
      .set('Cookie', 'uid=alice');

    expect(res.status).toBe(500);
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/auth/delete-user
// ---------------------------------------------------------------------------
describe('DELETE /api/auth/delete-user', () => {
  afterEach(() => jest.clearAllMocks());

  it('deletes the user and clears the cookie on success', async () => {
    mockedUserModel.findOneAndDelete = jest.fn().mockResolvedValue({ username: 'alice' }) as any;

    const res = await request(app)
      .delete('/api/auth/delete-user')
      .set('Cookie', 'uid=alice');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ done: true });
    // Cookie should be expired / cleared
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toMatch(/uid=/);
  });

  it('returns 400 when no uid cookie is present', async () => {
    const res = await request(app).delete('/api/auth/delete-user');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('err');
  });

  it('returns 500 when the DB throws', async () => {
    mockedUserModel.findOneAndDelete = jest.fn().mockRejectedValue(new Error('DB error')) as any;

    const res = await request(app)
      .delete('/api/auth/delete-user')
      .set('Cookie', 'uid=alice');

    expect(res.status).toBe(500);
  });
});
