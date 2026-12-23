require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Medicine } = require('./models');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

const fail = (res, code, message) => res.status(code).json({ message });
const session = (u) => ({
  token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  name: u.name
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof password !== 'string' || password.length < 6) return fail(res, 400, 'Password needs at least 6 characters');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || '').trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password || ''), user.password))) return fail(res, 401, 'Wrong email or password');
  res.json(session(user));
});

const auth = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch { fail(res, 401, 'Please log in again'); }
};

const pick = (body = {}) => Object.fromEntries(
  ['medicineName', 'dosage', 'date', 'time', 'notes', 'status']
    .filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const own = (req) => ({ _id: req.params.id, user: req.userId });
const send = (res, doc) => doc ? res.json(doc) : fail(res, 404, 'Medicine not found');

app.get('/api/medicines', auth, async (req, res) =>
  res.json(await Medicine.find({ user: req.userId }).sort({ date: 1, time: 1 })));
app.post('/api/medicines', auth, async (req, res) =>
  res.status(201).json(await Medicine.create({ ...pick(req.body), user: req.userId })));
app.get('/api/medicines/:id', auth, async (req, res) => send(res, await Medicine.findOne(own(req))));
app.put('/api/medicines/:id', auth, async (req, res) =>
  send(res, await Medicine.findOneAndUpdate(own(req), pick(req.body), { new: true, runValidators: true })));
app.delete('/api/medicines/:id', auth, async (req, res) => send(res, await Medicine.findOneAndDelete(own(req))));

app.use((err, req, res, next) => {
  if (err.code === 11000) return fail(res, 409, 'Email is already registered');
  if (['ValidationError', 'CastError'].includes(err.name) || err.status === 400) return fail(res, 400, err.message);
  console.error(err);
  fail(res, 500, 'Server error');
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Server running')))
  .catch((e) => { console.error(e.message); process.exit(1); });
