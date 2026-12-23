const { Schema, model } = require('mongoose');
const req = (msg) => ({ type: String, required: [true, msg], trim: true });

const User = model('User', new Schema({
  name: req('Name is required'),
  email: { ...req('Email is required'), unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  password: { type: String, required: true }
}));

const Medicine = model('Medicine', new Schema({
  medicineName: req('Medicine name is required'),
  dosage: req('Dosage is required'),
  date: { type: Date, required: [true, 'Date is required'] },
  time: { ...req('Time is required'), match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:MM'] },
  notes: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['Pending', 'Taken'], default: 'Pending' },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true }));

module.exports = { User, Medicine };
