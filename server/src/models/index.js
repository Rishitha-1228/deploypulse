import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const service = { type: Schema.Types.ObjectId, ref: 'Service', required: true };

export const User = model('User', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'viewer'], default: 'viewer' },
}));

export const Service = model('Service', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60, minlength: 1 },
  url: { type: String, required: true, match: [/^https?:\/\//i, 'Enter a valid http(s) URL'] },
  status: { type: String, enum: ['unknown', 'up', 'down'], default: 'unknown' },
  failCount: { type: Number, default: 0 },
  firstFailAt: Date,
}));

// checks delete themselves after 7 days
export const Check = model('Check', new Schema({
  service,
  ok: Boolean,
  ms: Number,
  at: { type: Date, default: Date.now, expires: 604800 },
}).index({ service: 1, at: -1 }));

export const Incident = model('Incident', new Schema({
  service,
  startedAt: Date,
  resolvedAt: Date,
  note: { type: String, maxlength: 300 },
}));

export const Deployment = model('Deployment', new Schema({
  service,
  version: { type: String, required: true, maxlength: 40 },
  by: String,
  at: { type: Date, default: Date.now },
}));
